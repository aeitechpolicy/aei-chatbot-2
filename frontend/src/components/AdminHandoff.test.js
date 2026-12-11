import { fireEvent, render, screen } from '@testing-library/react';
import AdminHandoff, { onboardingText } from './AdminHandoff';
import FeedbackInbox from './FeedbackInbox';
import { apiFetch } from '../utils/api';

jest.mock('../utils/api', () => ({ API_BASE_URL: '', apiFetch: jest.fn() }));

afterEach(() => jest.clearAllMocks());

test('Admin guide opens maintenance sections and displays incomplete refresh checks honestly', async () => {
  apiFetch.mockResolvedValue({ ok: true, json: async () => ({ title: 'AEI Chatbot Admin Guide', updatedAt: 'December 10, 2026', summary: 'Maintenance reference.', sections: [{ id: 'start', title: 'Start here', blocks: [{ heading: 'First session', text: 'Verify access.' }] }, { id: 'library', title: 'Scholar Library', blocks: [] }], changes: [], configuration: { adminPasswordConfigured: true }, libraryCheck: { checkedAt: '2026-12-07', complete: false, failures: [{ stage: 'Harvest', reason: 'Required scholars missing.' }] } }) });
  const inbox = jest.fn();
  render(<AdminHandoff onOpenFeedback={inbox} />);
  expect(await screen.findByText('Verify access.')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Scholar Library' }));
  expect(screen.getByText(/This run does not establish a current library/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Open feedback inbox' }));
  expect(inbox).toHaveBeenCalledTimes(1);
});

test('feedback review saves notes, hides resolved reports by default and can show them again', async () => {
  apiFetch.mockImplementation(async (url, options = {}) => {
    if (options.method === 'PUT') return { ok: true, json: async () => ({ review: { ...JSON.parse(options.body), updatedAt: '2026-12-10' } }) };
    return { ok: true, json: async () => ({ reports: [{ id: 'report-one', category: 'Incorrect information', detail: 'A synthetic report.', createdAt: '2026-12-10T15:00:00Z', reporterLabel: 'Demo User 1', answer: 'Reported sample text.', review: { status: 'new', note: '' } }] }) };
  });
  const read = jest.fn(); render(<FeedbackInbox onRead={read} />);
  await screen.findByText('A synthetic report.');
  fireEvent.change(screen.getByLabelText('Review status'), { target: { value: 'resolved' } });
  fireEvent.change(screen.getByLabelText('Admin review note'), { target: { value: 'Corrected source; verified search.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save review' }));
  expect(await screen.findByText('No reports match this filter.')).toBeVisible();
  expect(read).toHaveBeenCalled();
  expect(apiFetch).toHaveBeenCalledWith('/api/feedback/report-one/review', expect.objectContaining({ method: 'PUT', body: JSON.stringify({ status: 'resolved', note: 'Corrected source; verified search.' }) }));
  fireEvent.change(screen.getByLabelText('Show reports'), { target: { value: 'all' } });
  expect(screen.getByLabelText('Admin review note')).toHaveValue('Corrected source; verified search.');
});


test('AI onboarding export includes the teaching prompt and technical reference without configuration values', () => {
  const text = onboardingText({ title: 'Admin guide', updatedAt: 'December 11, 2026', summary: 'Maintainer context.',
    sections: [], changes: [], assistantStarter: 'Teach one small task at a time.', technicalReference: 'backend/server.js owns API setup.',
    configuration: { secretMustNotExport: 'synthetic-private-setting' } });
  expect(text).toContain('Teach one small task at a time.');
  expect(text).toContain('backend/server.js owns API setup.');
  expect(text).toContain('Attach the relevant current source files separately.');
  expect(text).not.toContain('synthetic-private-setting');
});


test('the Admin guide launches isolated interactive practice and closing returns to the guide', async () => {
  apiFetch.mockResolvedValue({ ok: true, json: async () => ({ title: 'Admin guide', updatedAt: 'December 11, 2026', summary: 'Maintainer context.', sections: [{ id: 'start', title: 'Start here', blocks: [] }, { id: 'sample-walkthrough', title: 'Sample walkthrough', blocks: [] }], changes: [] }) });
  render(<AdminHandoff onOpenFeedback={jest.fn()} />);
  await screen.findByRole('button', { name: 'Start Admin walkthrough' });
  fireEvent.click(screen.getByRole('button', { name: 'Start Admin walkthrough' }));
  expect(screen.getByRole('dialog', { name: 'Practice the Admin workflow' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Close Admin walkthrough' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Sample walkthrough', exact: true }));
  fireEvent.click(screen.getByRole('button', { name: 'Start guided practice' }));
  expect(screen.getByRole('heading', { name: 'Open a report', exact: true })).toBeVisible();
  expect(apiFetch).toHaveBeenCalledTimes(1);
});
