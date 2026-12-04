import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());
import '@testing-library/jest-dom/vitest';

// jsdom has no ResizeObserver; the table's overflow check and Recharts both observe size.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
