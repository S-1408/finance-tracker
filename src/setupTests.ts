import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { resetData } from '@/mocks/data';
import { server } from '@/mocks/server';

// MSW answers API requests in tests too. A request with no handler fails the test.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

afterEach(() => {
  cleanup();
  // Drop handlers a test added with server.use(), and restore the sample data.
  server.resetHandlers();
  resetData();
});

afterAll(() => server.close());

// jsdom has no showModal() or close(). This stand-in only opens and closes the
// dialog and, like a browser, fires the close event asynchronously. It does not
// cover Esc, focus trapping or returning focus: check those in a real browser.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};

HTMLDialogElement.prototype.close = function () {
  if (!this.open) return;
  this.open = false;
  setTimeout(() => this.dispatchEvent(new Event('close')));
};
