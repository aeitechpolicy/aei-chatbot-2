const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const express = require('express');
const { createPilot } = require('../utils/pilot');
const { createApp } = require('../server');

const ADMIN = 'test-only-new-admin-password';
const OLD = 'test-only-previous-intern-password';
const ONE = 'test-only-existing-demo-one';
const TWO = 'test-only-existing-demo-two';

async function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aei-admin-test-'));
  const env = { CHATBOT_ADMIN_PASSWORD: ADMIN, CHATBOT_INTERN_PASSWORD: OLD, CHATBOT_RA_PASSWORD: 'test-only-ra-password', CHATBOT_DEMO_1_PASSWORD: ONE, CHATBOT_DEMO_2_PASSWORD: TWO };
  const pilot = createPilot({ env, dataDir: dir });
  const app = createApp({ env, pilot, fileRoutes: express.Router() });
  const server = await new Promise(resolve => { const server = app.listen(0, '127.0.0.1', () => resolve(server)); });
  async function request(route, { token, body, method = 'GET' } = {}) {
    return fetch(`http://127.0.0.1:${server.address().port}${route}`, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  }
  async function login(account, password) {
    const result = await request('/api/auth/login', { method: 'POST', body: { account, password } });
    assert.equal(result.status, 200); return result.json();
  }
  t.after(async () => { await new Promise(resolve => server.close(resolve)); await pilot.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  return { pilot, request, login };
}

test('Admin transition retains owner identity and demo passwords, retires old accounts and protects the guide', async t => {
  const f = await fixture(t);
  const owner = await f.login('owner', ADMIN), one = await f.login('demo1', ONE), two = await f.login('demo2', TWO);
  assert.deepEqual(owner.user, { id: 'owner', label: 'Admin' });
  assert.equal(one.user.label, 'Demo User 1'); assert.equal(two.user.label, 'Demo User 2');
  for (const [account, password] of [['owner', OLD], ['supervisor', 'test-only-ra-password'], ['demo', 'test-only-old-demo-password'], ['tester', 'test-only-tester-password']]) {
    assert.throws(() => f.pilot.login(account, password, 'retired-' + account), error => error.code === 'invalid_login');
  }
  const guide = await (await f.request('/api/admin/handoff', { token: owner.token })).json();
  assert.equal(guide.configuration.adminPasswordConfigured, true);
  assert.ok(guide.sections.length >= 6);
  for (const secret of [ADMIN, OLD, ONE, TWO]) assert.ok(!JSON.stringify(guide).includes(secret));
  for (const token of [one.token, two.token]) {
    for (const route of ['/api/admin/handoff', '/api/chat/archive?version=1', '/api/chat/history?version=1']) assert.equal((await f.request(route, { token })).status, 403);
  }
  assert.equal((await f.request('/api/admin/handoff')).status, 401);
});

test('Admin password collisions fail closed and previous owner records survive the account rename', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aei-admin-transition-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const first = createPilot({ env: { CHATBOT_INTERN_PASSWORD: OLD }, dataDir: dir });
  await first.savePrivateItem('owner', 'feedback-review', 'prior-report', { status: 'in_progress', note: 'Earlier review retained.' });
  await first.close();
  const admin = createPilot({ env: { CHATBOT_ADMIN_PASSWORD: ADMIN }, dataDir: dir });
  assert.equal(admin.login('owner', ADMIN, 'test').user.id, 'owner');
  assert.equal((await admin.privateItems('owner', 'feedback-review'))[0].note, 'Earlier review retained.');
  await admin.close();
  const collision = createPilot({ env: { CHATBOT_ADMIN_PASSWORD: ADMIN, CHATBOT_DEMO_1_PASSWORD: ADMIN }, dataDir: dir });
  assert.throws(() => collision.login('owner', ADMIN, 'test'), error => error.code === 'login_setup');
  await collision.close();
});

test('Admin reviews persist independently of the reported source and cannot be edited by a demo account', async t => {
  const f = await fixture(t), owner = await f.login('owner', ADMIN), demo = await f.login('demo1', ONE);
  await f.pilot.saveFeedback({ id: 'test-review-report', chatId: 'private-chat', messageIndex: 1, createdAt: new Date().toISOString(), reporterLabel: 'Demo User 1', category: 'Incorrect information', detail: 'Synthetic maintenance test.', answer: 'Only the reported answer.' });
  const report = (await f.pilot.feedbackReports())[0];
  const route = `/api/feedback/${report.id}/review`;
  const body = { status: 'in_progress', note: '  Check primary publication, then retest.  ' };
  assert.equal((await f.request(route, { token: demo.token, method: 'PUT', body })).status, 403);
  for (const invalid of [{ ...body, status: 'invalid' }, { ...body, note: 'x'.repeat(2001) }]) assert.equal((await f.request(route, { token: owner.token, method: 'PUT', body: invalid })).status, 400);
  assert.equal((await f.request('/api/feedback/absent/review', { token: owner.token, method: 'PUT', body })).status, 404);
  assert.equal((await f.request(route, { token: owner.token, method: 'PUT', body })).status, 200);
  const { reports } = await (await f.request('/api/feedback', { token: owner.token })).json();
  assert.equal(reports[0].review.note, body.note.trim()); assert.equal(reports[0].read, true);
  assert.equal((await f.request(route, { token: owner.token, method: 'PUT', body: { status: 'resolved', note: 'Verified and retested.' } })).status, 200);
  assert.equal((await f.pilot.privateItems('owner', 'feedback-review'))[0].status, 'resolved');
});
