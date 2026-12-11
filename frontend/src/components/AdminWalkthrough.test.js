import { fireEvent, render, screen } from '@testing-library/react';
import AdminWalkthrough from './AdminWalkthrough';
import { apiFetch } from '../utils/api';

jest.mock('../utils/api', () => ({ apiFetch: jest.fn() }));
afterEach(() => jest.clearAllMocks());
const next = () => fireEvent.click(screen.getByRole('button', { name: 'Next', exact: true }));

test('Next demonstrates each step, pauses for review, and the entire practice makes no API requests', () => {
  const inbox = jest.fn(), close = jest.fn();
  const storageWrite = jest.spyOn(Storage.prototype, 'setItem');
  render(<AdminWalkthrough onClose={close} onOpenFeedback={inbox} />);
  const titles = ['Open a report', 'Record the investigation', 'Check the source', 'Prepare the correction', 'Review and test', 'Verify the release', 'Resolve the report'];
  titles.forEach((title, index) => {
    expect(screen.getByRole('heading', { name: title, exact: true })).toBeVisible();
    next();
    expect(screen.getByRole('heading', { name: title, exact: true })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('This step stays open');
    if (index === titles.length - 1) fireEvent.click(screen.getByRole('button', { name: 'Finish practice' }));
    else next();
  });
  expect(screen.getByRole('heading', { name: 'Practice complete' })).toBeVisible();
  expect(apiFetch).not.toHaveBeenCalled();
  expect(inbox).not.toHaveBeenCalled();
  expect(storageWrite).not.toHaveBeenCalled();
  storageWrite.mockRestore();
  fireEvent.click(screen.getByRole('button', { name: 'Open real Feedback inbox' }));
  expect(close).toHaveBeenCalledTimes(1); expect(inbox).toHaveBeenCalledTimes(1);
});

test('manual practice validates notes and source dates; Back and Restart remain available', () => {
  render(<AdminWalkthrough onClose={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: /Open sample report/ })); next();
  fireEvent.click(screen.getByRole('button', { name: 'Save practice review' }));
  expect(screen.getByRole('status')).toHaveTextContent('Add a short practice review note');
  fireEvent.change(screen.getByLabelText('Practice review status'), { target: { value: 'in_progress' } });
  fireEvent.change(screen.getByLabelText('Practice Admin review note'), { target: { value: 'Check the fictional header.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save practice review' })); next();
  fireEvent.click(screen.getByRole('button', { name: 'Open sample publication header' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm the publication date' })); next();
  fireEvent.click(screen.getByRole('button', { name: 'Preview practice correction' }));
  expect(screen.getByRole('status')).toHaveTextContent('enter May 14');
  fireEvent.change(screen.getByLabelText('Practice publication date'), { target: { value: '2026-05-14' } });
  fireEvent.click(screen.getByRole('button', { name: 'Preview practice correction' }));
  expect(screen.getByRole('region', { name: 'Practice metadata change' })).toHaveTextContent('2026-05-14');
  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByRole('heading', { name: 'Check the source', exact: true })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Restart' }));
  expect(screen.getByRole('heading', { name: 'Open a report', exact: true })).toBeVisible();
  expect(screen.getByText('0 of 7 complete')).toBeVisible();
  expect(screen.queryByText('Submitted source')).not.toBeInTheDocument();
  expect(apiFetch).not.toHaveBeenCalled();
});
