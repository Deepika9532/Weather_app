import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { clearApiCache } from '../services/weatherApi';

beforeEach(() => {
  vi.stubEnv('VITE_OPENWEATHER_API_KEY', 'test-key');
  vi.stubEnv('VITE_OPENWEATHER_USE_ONECALL', 'false');
  window.localStorage.clear();
  clearApiCache();
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
