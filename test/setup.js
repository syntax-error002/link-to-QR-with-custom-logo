import '@testing-library/jest-dom/vitest';

// jsdom has no canvas backend. Return no context so the download canvas simply skips drawing in tests.
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = () => null;
}
