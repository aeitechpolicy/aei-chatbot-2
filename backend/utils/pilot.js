const DEMO_IDS = new Set(['demo', 'demo1', 'demo2']);
const isDemoAccount = id => DEMO_IDS.has(id);
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { PostgresStorage } = require('../storage/postgres');

const { MUSE_TEST_MODEL, TEST_OUTPUT_TOKENS, INTERN_OUTPUT_TOKENS } = require('./modelTesting');
const DEFAULT_MODEL = MUSE_TEST_MODEL;
const MODEL = DEFAULT_MODEL.id;
const MODEL_PARAMETERS = Object.freeze({ ...DEFAULT_MODEL.parameters });
const MAX_OUTPUT_TOKENS = 4096;
const MAX_INPUT_BYTES = 120000;
const MAX_QUESTION_CHARS = 6000;

function positiveNumber(value, fallback) {
  const n = value === undefined || value === '' ? fallback : Number(value);
  if (!Number.isFinite(n) || n <= 0) throw new Error('Pilot limits and prices must be positive numbers.');
  return n;
}

function failure(message, status = 429, code = 'usage_limit') {
  return Object.assign(new Error(message), { status, code });
}

function createPilot({ env = process.env, now = Date.now, dataDir, storage } = {}) {
  const root = path.resolve(dataDir || env.CHATBOT_DATA_DIR || path.join(__dirname, '../.private-data'));
  fs.mkdirSync(root, { recursive: true, mode: 0o700 });
  const remote = storage || (env.DATABASE_URL ? new PostgresStorage({ connectionString: env.DATABASE_URL, now }) : null);
  const storageConfigured = !env.RENDER || Boolean(remote || env.CHATBOT_DATA_DIR);
  const db = remote ? null : new DatabaseSync(path.join(root, 'usage.sqlite'));
  if (db) {
  db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
  db.exec(`CREATE TABLE IF NOT EXISTS usage (
    id TEXT PRIMARY KEY, started_at TEXT NOT NULL, user_id TEXT NOT NULL,
    model TEXT NOT NULL, status TEXT NOT NULL, reserved_usd REAL NOT NULL,
    estimated_usd REAL, input_tokens INTEGER, output_tokens INTEGER,
    input_rate REAL NOT NULL, output_rate REAL NOT NULL, price_source TEXT NOT NULL,
    error_code TEXT
  ); CREATE INDEX IF NOT EXISTS usage_started ON usage(started_at);
  CREATE TABLE IF NOT EXISTS feedback (
    id TEXT PRIMARY KEY, chat_id TEXT NOT NULL, message_index INTEGER NOT NULL,
    created_at TEXT NOT NULL, reporter_label TEXT NOT NULL, category TEXT NOT NULL,
    detail TEXT NOT NULL, answer TEXT NOT NULL, UNIQUE (chat_id, message_index)
  ); CREATE TABLE IF NOT EXISTS source_feedback (
    id TEXT PRIMARY KEY, created_at TEXT NOT NULL, reporter_label TEXT NOT NULL,
    category TEXT NOT NULL, detail TEXT NOT NULL, source TEXT NOT NULL
  ); CREATE TABLE IF NOT EXISTS private_items (
    user_id TEXT NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, payload TEXT NOT NULL,
    PRIMARY KEY(user_id,kind,id)
  );`);
  }

  // The ordinary-chat model shares the checked pricing used by Model Tester.
  // Estimates remain separate from the provider's final bill.
  const inputRate = DEFAULT_MODEL.inputRate;
  const outputRate = DEFAULT_MODEL.outputRate;
  const dailyBudget = positiveNumber(env.CHATBOT_DAILY_ESTIMATE_USD, 0.50);
  const dailyQuestions = Math.floor(positiveNumber(env.CHATBOT_DAILY_QUESTIONS, 100));
  const personQuestions = Math.floor(positiveNumber(env.CHATBOT_PERSON_DAILY_QUESTIONS, 100));
  const priceSource = DEFAULT_MODEL.priceSource;
  const accounts = new Map();
  let setupError = null;
  // Keep the existing owner ID so Admin retains the former Intern history,
  // usage ledger and allowances. Legacy variables are a transition fallback;
  // setting the new Admin password retires all other legacy staff logins.
  const adminMode = Boolean(env.CHATBOT_ADMIN_PASSWORD);
  const configuredAccounts = adminMode ? [
    ['owner', 'Admin', env.CHATBOT_ADMIN_PASSWORD],
    ['demo1', 'Demo User 1', env.CHATBOT_DEMO_1_PASSWORD],
    ['demo2', 'Demo User 2', env.CHATBOT_DEMO_2_PASSWORD]
  ] : [
    ['owner', 'Chatbot Intern', env.CHATBOT_INTERN_PASSWORD],
    ['supervisor', 'Chatbot RA', env.CHATBOT_RA_PASSWORD],
    ['demo', 'Demo User', env.CHATBOT_DEMO_PASSWORD],
    ['demo1', 'Demo User 1', env.CHATBOT_DEMO_1_PASSWORD],
    ['demo2', 'Demo User 2', env.CHATBOT_DEMO_2_PASSWORD],
    ['tester', 'Model Tester', env.CHATBOT_TESTER_PASSWORD]
  ];
  for (const [id, label, password] of configuredAccounts) {
    if (!password) continue;
    const invalidLength = password.length < 16 || password.length > 256;
    if ((isDemoAccount(id) || id === 'tester') && (invalidLength ||
        configuredAccounts.some(([otherId, , otherPassword]) => otherId !== id && otherPassword === password))) {
      console.warn(`${label} login disabled. Set a unique password of 16 to 256 characters.`);
      continue;
    }
    if (invalidLength) {
      setupError = 'Each configured login password must contain 16 to 256 characters.';
      continue;
    }
    const salt = crypto.randomBytes(16);
    accounts.set(id, { id, label, salt, hash: crypto.scryptSync(password, salt, 32) });
  }
  if (!accounts.has('owner')) setupError = setupError || (adminMode ? 'The Admin login has not been configured.' : 'The Chatbot Intern login has not been configured.');
  if (adminMode && configuredAccounts.some(([id, , password]) => id !== 'owner' && password === env.CHATBOT_ADMIN_PASSWORD)) {
    setupError = 'The Admin password must differ from both Demo User passwords.';
  }
  if (!adminMode && env.CHATBOT_INTERN_PASSWORD && env.CHATBOT_INTERN_PASSWORD === env.CHATBOT_RA_PASSWORD) {
    setupError = 'The two accounts need different passwords.';
  }
  const sessionSecret = crypto.randomBytes(32);
  const revokedSessions = new Map();
  const loginAttempts = [];
  const requestsByUser = new Map();
  const active = new Map();

  function authenticate(token) {
    if (setupError || typeof token !== 'string' || token.length > 2048) return null;
    const [body, signature, extra] = token.split('.');
    if (!body || !signature || extra) return null;
    const expected = crypto.createHmac('sha256', sessionSecret).update(body).digest();
    let supplied;
    try { supplied = Buffer.from(signature, 'base64url'); } catch { return null; }
    if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) return null;
    let claim;
    try { claim = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); } catch { return null; }
    if (!Number.isFinite(claim.exp) || claim.exp <= now() || !accounts.has(claim.id) || revokedSessions.has(claim.nonce)) return null;
    return { id: claim.id, label: accounts.get(claim.id).label, exp: claim.exp, nonce: claim.nonce };
  }

  function login(accountId, password, ip) {
    if (setupError) throw failure('The private logins need to be configured before use.', 503, 'login_setup');
    const cutoff = now() - 15 * 60 * 1000;
    while (loginAttempts.length && loginAttempts[0].at < cutoff) loginAttempts.shift();
    for (const [nonce, expires] of revokedSessions) if (expires <= now()) revokedSessions.delete(nonce);
    if (loginAttempts.length >= 30 || loginAttempts.filter(a => a.ip === ip).length >= 5) {
      throw failure('Too many sign-in attempts. Please wait 15 minutes.', 429, 'login_limit');
    }
    loginAttempts.push({ at: now(), ip });
    const account = accounts.get(accountId);
    const candidate = typeof password === 'string' && password.length <= 256 ? password : '';
    // Perform the expensive comparison even for an unknown account.
    const hash = crypto.scryptSync(candidate, account ? account.salt : Buffer.alloc(16), 32);
    if (!account || !crypto.timingSafeEqual(hash, account.hash)) {
      throw failure('The account or password was not recognized.', 401, 'invalid_login');
    }
    const claim = { id: account.id, exp: now() + 8 * 60 * 60 * 1000, nonce: crypto.randomUUID() };
    const body = Buffer.from(JSON.stringify(claim)).toString('base64url');
    const signature = crypto.createHmac('sha256', sessionSecret).update(body).digest('base64url');
    return { token: `${body}.${signature}`, user: { id: account.id, label: account.label }, expiresAt: claim.exp };
  }

  function requireAuth(req, res, next) {
    res.set('Cache-Control', 'no-store');
    const header = req.get('authorization') || '';
    const user = header.startsWith('Bearer ') ? authenticate(header.slice(7)) : null;
    if (!user) return res.status(setupError ? 503 : 401).json({ error: setupError ? 'Private logins have not been configured.' : 'Please sign in to use the chatbot.', code: setupError ? 'login_setup' : 'sign_in_required' });
    const recent = (requestsByUser.get(user.id) || []).filter(at => at > now() - 60000);
    if (recent.length >= 120) return res.status(429).json({ error: 'Please wait a minute before making more requests.', code: 'usage_limit' });
    recent.push(now()); requestsByUser.set(user.id, recent);
    req.auth = user;
    next();
  }

  async function begin(userId, messages) {
    const [id] = await beginBatch(userId, messages, [{ id: MODEL, inputRate, outputRate, priceSource, maxOutputTokens: userId === 'owner' ? INTERN_OUTPUT_TOKENS : MAX_OUTPUT_TOKENS }]);
    return id;
  }

  async function beginBatch(userId, messages, models) {
    if (!storageConfigured) throw failure('The free database must be connected before AI answers can be enabled.', 503, 'storage_setup');
    if (active.size) throw failure('An answer is already being prepared. Please wait a moment.', 429, 'busy');
    const inputBytes = Buffer.byteLength(JSON.stringify(messages), 'utf8');
    if (inputBytes > MAX_INPUT_BYTES) throw failure('This conversation and its sources are too long for the pilot limit. Try a shorter question in a new chat.', 413, 'input_limit');
    if (!Array.isArray(models) || models.length < 1 || models.length > 3 || models.some(model =>
      typeof model.id !== 'string' || !Number.isFinite(model.inputRate) || model.inputRate <= 0 || !Number.isFinite(model.outputRate) || model.outputRate <= 0 ||
      (model.maxOutputTokens !== undefined && (!Number.isSafeInteger(model.maxOutputTokens) || model.maxOutputTokens < 1 || model.maxOutputTokens > (userId === 'owner' ? INTERN_OUTPUT_TOKENS : 4096))) ||
      (model.maxEstimatedUsd !== undefined && (!Number.isFinite(model.maxEstimatedUsd) || model.maxEstimatedUsd <= 0)))) {
      throw failure('The comparison models need to be configured.', 503, 'model_setup');
    }
    const at = new Date(now()).toISOString();
    const day = at.slice(0, 10);
    const nextDay = new Date(Date.parse(`${day}T00:00:00Z`) + 86400000).toISOString();
    const reservations = models.map(model => ({
      id: crypto.randomUUID(), startedAt: at, userId, model: model.id,
      reserve: ((inputBytes + 1024) * model.inputRate + (model.maxOutputTokens || (userId === 'tester' ? TEST_OUTPUT_TOKENS : MAX_OUTPUT_TOKENS)) * model.outputRate) / 1e6,
      inputRate: model.inputRate, outputRate: model.outputRate, priceSource: model.priceSource,
      dailyBudget, dailyQuestions, personQuestions
    }));
    if (userId !== 'owner' && reservations.some((row, index) => models[index].maxEstimatedUsd !== undefined && row.reserve > models[index].maxEstimatedUsd)) {
      throw failure('This test exceeds the $0.05 estimated limit. Try a shorter question or a narrower scholar selection.');
    }
    for (const row of reservations) active.set(row.id, row);
    try {
      if (remote) {
        if (reservations.length === 1) await remote.reserve(reservations[0]);
        else await remote.reserveBatch(reservations);
      } else {
        db.exec('BEGIN IMMEDIATE');
        try {
          for (const row of reservations) {
            if (userId !== 'owner') {
              const totals = db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(COALESCE(estimated_usd,reserved_usd)),0) AS cost FROM usage WHERE user_id!='owner' AND started_at>=? AND started_at<?").get(day, nextDay);
              const person = db.prepare('SELECT COUNT(*) AS n FROM usage WHERE user_id=? AND started_at>=? AND started_at<?').get(userId, day, nextDay);
              const minute = db.prepare('SELECT COUNT(*) AS n FROM usage WHERE user_id=? AND started_at>=?').get(userId, new Date(now() - 60000).toISOString());
              if (totals.n >= dailyQuestions || person.n >= personQuestions) throw failure('The daily question allowance has been reached. Please try again tomorrow. Allowances reset at midnight UTC.');
              if (minute.n >= 5) throw failure('Please wait a minute before asking another question.');
              if (totals.cost + row.reserve > dailyBudget) throw failure('The daily estimated cost allowance has been reached. Please try again tomorrow.');
            }
            db.prepare('INSERT INTO usage (id,started_at,user_id,model,status,reserved_usd,input_rate,output_rate,price_source) VALUES (?,?,?,?,?,?,?,?,?)').run(row.id, at, userId, row.model, 'pending', row.reserve, row.inputRate, row.outputRate, row.priceSource);
          }
          db.exec('COMMIT');
        } catch (error) { db.exec('ROLLBACK'); throw error; }
      }
    } catch (error) {
      for (const row of reservations) active.delete(row.id);
      throw error;
    }
    return reservations.map(row => row.id);
  }

  async function finish(id, { response, errorCode, attempted = true } = {}) {
    const reserved = active.get(id);
    if (!reserved) throw new Error('This usage reservation is not active.');
    const usage = response && response.usage;
    const valid = usage && Number.isSafeInteger(usage.prompt_tokens) && usage.prompt_tokens >= 0 && Number.isSafeInteger(usage.completion_tokens) && usage.completion_tokens >= 0;
    const cost = valid ? (usage.prompt_tokens * reserved.inputRate + usage.completion_tokens * reserved.outputRate) / 1e6 : (attempted ? null : 0);
    const row = {
      status: errorCode ? (valid ? 'failed' : (attempted ? 'unknown_cost' : 'not_sent')) : (valid ? 'complete' : 'unknown_cost'),
      cost, inputTokens: valid ? usage.prompt_tokens : null, outputTokens: valid ? usage.completion_tokens : null,
      model: response && response.model || reserved.model, errorCode: errorCode || null
    };
    try {
      if (remote) { await remote.finish(id, row); return; }
      db.prepare('UPDATE usage SET status=?, estimated_usd=?, input_tokens=?, output_tokens=?, model=?, error_code=? WHERE id=?').run(
        row.status, row.cost, row.inputTokens, row.outputTokens, row.model, row.errorCode, id
      );
    } finally { active.delete(id); }
  }

  async function rows(userId) {
    let result;
    if (remote) result = await remote.rows(userId);
    else {
      const query = userId === 'owner' ? 'SELECT * FROM usage ORDER BY started_at DESC LIMIT 5000' : 'SELECT * FROM usage WHERE user_id=? ORDER BY started_at DESC LIMIT 5000';
      result = userId === 'owner' ? db.prepare(query).all() : db.prepare(query).all(userId);
    }
    const labels = { owner: adminMode ? 'Admin' : 'Chatbot Intern', supervisor: adminMode ? 'Chatbot RA (retired)' : 'Chatbot RA', demo: 'Demo User', demo1: 'Demo User 1', demo2: 'Demo User 2', tester: 'Model Tester' };
    return result.map(row => ({ ...row, account_label: labels[row.user_id] || row.user_id }));
  }

  async function saveFeedback({ chatId, messageIndex, reporterLabel, category, detail, answer }) {
    const report = { id: crypto.randomUUID(), createdAt: new Date(now()).toISOString(), chatId, messageIndex, reporterLabel, category, detail, answer };
    if (remote) return remote.saveFeedback(report);
    db.prepare(`INSERT INTO feedback (id,chat_id,message_index,created_at,reporter_label,category,detail,answer)
      VALUES (?,?,?,?,?,?,?,?) ON CONFLICT (chat_id,message_index) DO NOTHING`)
      .run(report.id, chatId, messageIndex, report.createdAt, reporterLabel, category, detail, answer);
  }

  async function saveSourceFeedback({ reporter, target, category, detail, source }) {
    // A retry of the same report shares an ID. A new explanation can be submitted separately.
    const id = crypto.createHash('sha256').update(JSON.stringify([reporter.id, target, category, detail])).digest('hex');
    const report = { id, createdAt: new Date(now()).toISOString(), reporterLabel: reporter.label, category, detail, source };
    if (remote) return remote.saveSourceFeedback(report);
    db.prepare(`INSERT INTO source_feedback (id,created_at,reporter_label,category,detail,source)
      VALUES (?,?,?,?,?,?) ON CONFLICT (id) DO NOTHING`)
      .run(id, report.createdAt, report.reporterLabel, category, detail, JSON.stringify(source));
  }

  async function feedbackReports() {
    if (remote) return remote.feedbackReports();
    return db.prepare(`SELECT id, created_at AS "createdAt", reporter_label AS "reporterLabel", category, detail, answer, NULL AS source FROM feedback
      UNION ALL
      SELECT id, created_at, reporter_label, category, detail, NULL, source FROM source_feedback
      ORDER BY "createdAt" DESC, id DESC`).all().map(row => ({ ...row, source: row.source ? JSON.parse(row.source) : null }));
  }

  async function csv(userId) {
    const columns = ['started_at','account_label','user_id','model','status','input_tokens','output_tokens','estimated_usd','reserved_usd','input_rate','output_rate','price_source','error_code'];
    const cell = value => {
      let text = String(value ?? '');
      if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`;
      return `"${text.replace(/"/g, '""')}"`;
    };
    return [columns.map(cell).join(','), ...(await rows(userId)).map(row => columns.map(key => cell(row[key])).join(','))].join('\r\n');
  }

  async function privateItems(userId, kind) {
    if (remote) return remote.privateItems(userId,kind);
    return db.prepare('SELECT id,payload FROM private_items WHERE user_id=? AND kind=? ORDER BY id').all(userId,kind).map(row=>({id:row.id,...JSON.parse(row.payload)}));
  }
  async function savePrivateItem(userId,kind,id,payload) {
    if (remote) return remote.savePrivateItem(userId,kind,id,payload);
    db.prepare('INSERT INTO private_items VALUES(?,?,?,?) ON CONFLICT(user_id,kind,id) DO UPDATE SET payload=excluded.payload').run(userId,kind,id,JSON.stringify(payload));
  }
  async function deletePrivateItem(userId,kind,id) {
    if (remote) return remote.deletePrivateItem(userId,kind,id);
    db.prepare('DELETE FROM private_items WHERE user_id=? AND kind=? AND id=?').run(userId,kind,id);
  }
  async function claimTopicCheck(userId,id,at,manual=false) {
    if (remote) return remote.claimTopicCheck(userId,id,at,manual);
    return Boolean(db.prepare(`UPDATE private_items SET payload=json_set(payload,'$.lastAttemptAt',?,'$.checkStartedAt',?)
      WHERE user_id=? AND kind='follow' AND id=?
      AND (json_extract(payload,'$.checkStartedAt') IS NULL OR json_extract(payload,'$.checkStartedAt')<=?)
      AND (? OR json_extract(payload,'$.lastAttemptAt') IS NULL OR json_extract(payload,'$.lastAttemptAt')<=?)`)
      .run(at,at,userId,id,new Date(Date.parse(at)-120000).toISOString(),manual?1:0,new Date(Date.parse(at)-86400000).toISOString()).changes);
  }
  async function finishTopicCheck(userId,id,at,payload) {
    if(remote) return remote.finishTopicCheck(userId,id,at,payload);
    db.prepare(`UPDATE private_items SET payload=json_patch(?,json_object('readAt',json_extract(payload,'$.readAt'),'checkStartedAt',NULL))
      WHERE user_id=? AND kind='follow' AND id=? AND json_extract(payload,'$.checkStartedAt')=?`).run(JSON.stringify(payload),userId,id,at);
  }
  async function patchPrivateItem(userId,kind,id,patch) {
    if(remote) return remote.patchPrivateItem(userId,kind,id,patch);
    db.prepare('UPDATE private_items SET payload=json_patch(payload,?) WHERE user_id=? AND kind=? AND id=?').run(JSON.stringify(patch),userId,kind,id);
  }

  return { login, authenticate, requireAuth, begin, beginBatch, finish, rows, csv, saveFeedback, saveSourceFeedback, feedbackReports,
    privateItems, savePrivateItem, deletePrivateItem, claimTopicCheck, finishTopicCheck, patchPrivateItem,
    logout: user => revokedSessions.set(user.nonce, user.exp),
    close: async () => { if (db) db.close(); if (remote) await remote.close(); },
    chatManager: remote && remote.chatManager,
    settings: { adminMode, internUsageCapsDisabled: true, internOutputTokens: INTERN_OUTPUT_TOKENS, model: MODEL, dailyBudget, dailyQuestions, personQuestions, priceSource, storageConfigured, storage: remote ? remote.kind : 'local' },
    dataDir: root };
}

module.exports = { isDemoAccount, createPilot, MODEL, MODEL_PARAMETERS, MAX_OUTPUT_TOKENS, MAX_QUESTION_CHARS };
