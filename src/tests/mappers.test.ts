import { describe, expect, it } from 'vitest';
import { mapCurrent, mapDailyFromForecast, mapDailyFromOneCall, mapHourlyFromForecast, mapHourlyFromOneCall } from '../services/mappers';
import { london, makeCurrent, makeForecast, makeOneCall, T0 } from './fixtures';

describe('API response mapping', () => {
  it('maps the current-weather payload into the app model', () => {
    const c = mapCurrent(makeCurrent());
    expect(c).toMatchObject({ temp: 20, feelsLike: 18.6, humidity: 72, windDeg: 90, city: { name: 'London', country: 'GB' } });
  });

  it('prefers the geocoded city (with state) when provided', () => {
    expect(mapCurrent(makeCurrent(), london).city.state).toBe('England');
  });

  it('falls back safely when optional fields are missing', () => {
    const c = mapCurrent(makeCurrent({ weather: [], visibility: undefined }));
    expect(c.condition.main).toBe('Clear');
    expect(c.visibility).toBe(10000);
  });

  it('takes the next 24h (8 × 3h) from the free forecast', () => {
    const h = mapHourlyFromForecast(makeForecast());
    expect(h).toHaveLength(8);
    expect(h[0]).toMatchObject({ dt: T0, temp: 10 });
  });

  it('groups 3-hourly slots into days with min/max/max-pop and a midday condition', () => {
    const d = mapDailyFromForecast(makeForecast());
    expect(d).toHaveLength(2);
    expect(d[0]).toMatchObject({ tempMin: 9, tempMax: 18, pop: 0.35 });
    expect(d[0].condition.main).toBe('Clear'); // slot at 12:00
  });

  it('maps One Call hourly (24) and daily (7) forecasts', () => {
    expect(mapHourlyFromOneCall(makeOneCall())).toHaveLength(24);
    const d = mapDailyFromOneCall(makeOneCall());
    expect(d).toHaveLength(7);
    expect(d[0]).toMatchObject({ tempMin: 8, tempMax: 18, pop: 0.2 });
  });
});
