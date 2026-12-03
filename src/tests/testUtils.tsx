import { render, type RenderOptions } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement, ReactNode } from 'react';
import { vi } from 'vitest';
import { SettingsProvider } from '../hooks/useSettings';
import type { TemperatureUnit } from '../types/weather';
import { geoLondon, geoParis, makeCurrent, makeForecast } from './fixtures';

/** Render inside the providers the app needs. */
export function renderWithProviders(ui: ReactElement, { unit = 'C', ...options }: { unit?: TemperatureUnit } & RenderOptions = {}) {
  return {
    user: userEvent.setup(),
    ...render(ui, {
      wrapper: ({ children }: { children: ReactNode }) => <SettingsProvider initialUnit={unit}>{children}</SettingsProvider>,
      ...options,
    }),
  };
}

type Handler = (url: URL) => { status?: number; body?: unknown } | 'network-error';

export const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** Install a fetch mock routed by a handler. No real network is ever used. */
export function mockFetch(handler: Handler) {
  const fn = vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input.toString());
    const r = handler(url);
    if (r === 'network-error') throw new TypeError('Failed to fetch');
    return jsonResponse(r.body ?? {}, r.status ?? 200);
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

/** A realistic default OWM backend: London / Paris known, everything else 404 / empty. */
export const defaultHandler: Handler = (url) => {
  const q = url.searchParams.get('q')?.toLowerCase() ?? '';
  if (url.pathname === '/geo/1.0/direct') {
    if (q.startsWith('lon')) return { body: geoLondon };
    if (q.startsWith('par')) return { body: geoParis };
    return { body: [] };
  }
  if (url.pathname === '/data/2.5/weather') {
    const lat = Number(url.searchParams.get('lat'));
    return { body: lat > 50 ? makeCurrent() : makeCurrent({ name: 'Paris', main: { ...makeCurrent().main, temp: 30 } }) };
  }
  if (url.pathname === '/data/2.5/forecast') return { body: makeForecast() };
  return { status: 404 };
};

export const fetchCallsTo = (fn: ReturnType<typeof mockFetch>, path: string) =>
  fn.mock.calls.filter(([u]) => new URL(String(u)).pathname === path).length;

/** Mock navigator.geolocation. */
export function mockGeolocation(result: { lat: number; lon: number } | { code: 1 | 2 | 3 }) {
  const getCurrentPosition = vi.fn((ok: PositionCallback, fail?: PositionErrorCallback | null) => {
    if ('lat' in result) ok({ coords: { latitude: result.lat, longitude: result.lon } } as GeolocationPosition);
    else fail?.({ code: result.code, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3, message: '' } as GeolocationPositionError);
  });
  Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true });
  return getCurrentPosition;
}
