import { describe, expect, it } from 'vitest';
import {
  capitalize, cityKey, cityLabel, formatDay, formatHour, formatPop, formatPressure,
  formatTime, formatVisibility, formatWindSpeed, uvLabel, windDirection,
} from '../utils/format';
import { T0 } from './fixtures';

describe('weather data formatting', () => {
  it('maps wind degrees to compass points, wrapping around 360°', () => {
    expect(windDirection(0)).toBe('N');
    expect(windDirection(90)).toBe('E');
    expect(windDirection(225)).toBe('SW');
    expect(windDirection(350)).toBe('N');
    expect(windDirection(-90)).toBe('W');
  });

  it('formats wind, visibility, pressure and rain probability', () => {
    expect(formatWindSpeed(5)).toBe('18.0 km/h');
    expect(formatVisibility(9000)).toBe('9.0 km');
    expect(formatVisibility(800)).toBe('800 m');
    expect(formatPressure(1012)).toBe('1012 hPa');
    expect(formatPop(0.456)).toBe('46%');
  });

  it("formats times in the city's own timezone", () => {
    expect(formatTime(T0 + 4 * 3600 + 5 * 60, 0)).toBe('04:05');
    expect(formatTime(T0, 5.5 * 3600)).toBe('05:30');
    expect(formatHour(T0, -3600)).toBe('23:00');
  });

  it('labels the first forecast day "Today" and others by weekday', () => {
    expect(formatDay(T0, 0, 0)).toBe('Today');
    expect(formatDay(T0, 0, 1)).toBe('Sat'); // 2024-06-01 is a Saturday
  });

  it('describes UV index levels', () => {
    expect(uvLabel(1)).toBe('Low');
    expect(uvLabel(4)).toBe('Moderate');
    expect(uvLabel(7)).toBe('High');
    expect(uvLabel(9)).toBe('Very high');
    expect(uvLabel(12)).toBe('Extreme');
  });

  it('builds city labels and stable keys', () => {
    expect(cityLabel({ name: 'Austin', state: 'Texas', country: 'US' })).toBe('Austin, Texas, US');
    expect(cityLabel({ name: 'Paris', country: 'FR' })).toBe('Paris, FR');
    expect(cityKey({ lat: 51.5073, lon: -0.1276 })).toBe('51.51,-0.13');
    expect(capitalize('broken clouds')).toBe('Broken Clouds');
  });
});
