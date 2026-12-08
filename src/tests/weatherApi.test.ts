import { describe, expect, it, vi } from 'vitest';
import { WeatherApiError } from '../services/errors';
import { CACHE_TTL_MS, getWeatherBundle, getWeatherByCityName, searchCities } from '../services/weatherApi';
import { london, makeCurrent, makeForecast, makeOneCall } from './fixtures';
import { defaultHandler, fetchCallsTo, mockFetch } from './testUtils';

describe('weather API service', () => {
  it('fetches current weather and forecast, sending key and metric units', async () => {
    const fetch = mockFetch(defaultHandler);
    const b = await getWeatherBundle(london, london);

    expect(b.current.temp).toBe(20);
    expect(b.hourly).toHaveLength(8);
    expect(b.daily.length).toBeGreaterThan(0);
    const url = new URL(String(fetch.mock.calls[0][0]));
    expect(url.searchParams.get('appid')).toBe('test-key');
    expect(url.searchParams.get('units')).toBe('metric');
  });

  it('caches identical requests to avoid unnecessary API calls', async () => {
    const fetch = mockFetch(defaultHandler);
    await getWeatherBundle(london);
    await getWeatherBundle(london);
    expect(fetchCallsTo(fetch, '/data/2.5/weather')).toBe(1);
    expect(fetchCallsTo(fetch, '/data/2.5/forecast')).toBe(1);
  });

  it('de-duplicates concurrent identical requests', async () => {
    const fetch = mockFetch(defaultHandler);
    await Promise.all([getWeatherBundle(london), getWeatherBundle(london)]);
    expect(fetchCallsTo(fetch, '/data/2.5/weather')).toBe(1);
  });

  it('refetches after the cache TTL expires', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const fetch = mockFetch(defaultHandler);
    await getWeatherBundle(london);
    vi.setSystemTime(Date.now() + CACHE_TTL_MS + 1);
    await getWeatherBundle(london);
    expect(fetchCallsTo(fetch, '/data/2.5/weather')).toBe(2);
  });

  it('searches cities via geocoding and ignores very short queries', async () => {
    const fetch = mockFetch(defaultHandler);
    expect(await searchCities('l')).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
    const r = await searchCities('London');
    expect(r[0]).toMatchObject({ name: 'London', country: 'GB', state: 'England' });
  });

  it('throws NOT_FOUND for an unknown city name', async () => {
    mockFetch(defaultHandler);
    await expect(getWeatherByCityName('Atlantisxyz')).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it.each([
    [401, 'UNAUTHORIZED'],
    [404, 'NOT_FOUND'],
    [429, 'RATE_LIMIT'],
    [500, 'UNKNOWN'],
  ])('maps HTTP %i to %s', async (status, code) => {
    mockFetch(() => ({ status }));
    await expect(getWeatherBundle(london)).rejects.toMatchObject({ code });
  });

  it('reports network failures with a friendly error', async () => {
    mockFetch(() => 'network-error');
    const err = await getWeatherBundle(london).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(WeatherApiError);
    expect((err as WeatherApiError).code).toBe('NETWORK');
    expect((err as WeatherApiError).message).toMatch(/network/i);
  });

  it('refuses to call the API without a configured key', async () => {
    vi.stubEnv('VITE_OPENWEATHER_API_KEY', '');
    const fetch = mockFetch(defaultHandler);
    await expect(getWeatherBundle(london)).rejects.toMatchObject({ code: 'MISSING_KEY' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('does not cache failed responses', async () => {
    let fail = true;
    mockFetch((url) => (fail ? { status: 500 } : defaultHandler(url)));
    await expect(getWeatherBundle(london)).rejects.toBeInstanceOf(WeatherApiError);
    fail = false;
    await expect(getWeatherBundle(london)).resolves.toBeDefined();
  });

  describe('with One Call enabled', () => {
    it('uses One Call for 24h/7-day forecasts and UV index', async () => {
      vi.stubEnv('VITE_OPENWEATHER_USE_ONECALL', 'true');
      mockFetch((url) =>
        url.pathname === '/data/3.0/onecall' ? { body: makeOneCall() } : { body: url.pathname.includes('weather') ? makeCurrent() : makeForecast() },
      );
      const b = await getWeatherBundle(london);
      expect(b.current.uvIndex).toBe(6.4);
      expect(b.hourly).toHaveLength(24);
      expect(b.daily).toHaveLength(7);
    });

    it('falls back to the free forecast when One Call is not authorised', async () => {
      vi.stubEnv('VITE_OPENWEATHER_USE_ONECALL', 'true');
      const fetch = mockFetch((url) => (url.pathname === '/data/3.0/onecall' ? { status: 401 } : defaultHandler(url)));
      const b = await getWeatherBundle(london);
      expect(b.current.uvIndex).toBeUndefined();
      expect(fetchCallsTo(fetch, '/data/2.5/forecast')).toBe(1);
    });
  });
});
