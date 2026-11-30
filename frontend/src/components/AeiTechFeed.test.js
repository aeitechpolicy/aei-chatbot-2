import { act, fireEvent, render, screen } from '@testing-library/react';
import AeiTechFeed from './AeiTechFeed';
jest.mock('../utils/api', () => ({ API_BASE_URL: 'https://backend.example' }));
beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.runOnlyPendingTimers(); jest.useRealTimers(); });
test('the public feed is opt-in and its URL contains only the theme', () => {
  const { container } = render(<AeiTechFeed theme="dark" />);
  expect(container.querySelector('iframe')).toBeNull();
  expect(screen.getByRole('link', { name: /Open @AEItech on X/ })).toHaveAttribute('href', 'https://x.com/AEItech');
  fireEvent.click(screen.getByRole('button', { name: 'Load feed' }));
  const frame = screen.getByTitle('AEI tech public X timeline');
  expect(frame).toHaveAttribute('src', 'https://backend.example/integrations/aei-tech?theme=dark');
  expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer');
  expect(frame.getAttribute('src')).not.toMatch(/token|password|question|session|history/);
  expect(container.querySelector('script')).toBeNull();
});
test('a timeout gives a useful link instead of a blank feed', () => {
  render(<AeiTechFeed />); fireEvent.click(screen.getByRole('button', { name: 'Load feed' }));
  act(() => jest.advanceTimersByTime(12000));
  expect(screen.getByRole('status')).toHaveTextContent('The X feed is unavailable here.');
  expect(screen.getByTitle('AEI tech public X timeline')).not.toBeVisible();
  expect(screen.getByRole('button', { name: 'Try loading again' })).toBeEnabled();
});
test('only the known backend frame can mark the feed as loaded', () => {
  render(<AeiTechFeed />); fireEvent.click(screen.getByRole('button', { name: 'Load feed' }));
  const source = screen.getByTitle('AEI tech public X timeline').contentWindow;
  fireEvent(window, new MessageEvent('message', { origin:'https://unrelated.example',source,data:{type:'aei-tech-feed:ready'} }));
  expect(screen.getByRole('status')).toHaveTextContent('Loading public posts');
  fireEvent(window, new MessageEvent('message', { origin:'https://backend.example',source:window,data:{type:'aei-tech-feed:ready'} }));
  expect(screen.getByRole('status')).toHaveTextContent('Loading public posts');
  fireEvent(window, new MessageEvent('message', { origin:'https://backend.example',source,data:{type:'aei-tech-feed:ready'} }));
  expect(screen.getByRole('status')).toHaveTextContent('Public feed loaded from X.');
});
test('a same-origin setup keeps third-party code out of the workspace', () => {
  const { container } = render(<AeiTechFeed apiBaseUrl={window.location.origin} />);
  expect(screen.queryByRole('button', { name:'Load feed' })).not.toBeInTheDocument();
  expect(container.querySelector('iframe')).toBeNull();
  expect(screen.getByRole('link', { name:/Open @AEItech/ })).toBeVisible();
});
