import { describe, expect, it } from 'vitest';
import { celsiusToFahrenheit, convertTemperature, fahrenheitToCelsius, formatTemperature } from '../utils/temperature';

describe('temperature conversion', () => {
  it.each([
    [0, 32],
    [100, 212],
    [-40, -40],
    [37, 98.6],
  ])('converts %s°C to %s°F', (c, f) => {
    expect(celsiusToFahrenheit(c)).toBeCloseTo(f);
    expect(fahrenheitToCelsius(f)).toBeCloseTo(c);
  });

  it('rounds converted values to whole degrees', () => {
    expect(convertTemperature(21.6, 'C')).toBe(22);
    expect(convertTemperature(21.6, 'F')).toBe(71);
  });

  it('formats with a degree symbol and optional unit letter', () => {
    expect(formatTemperature(20, 'C')).toBe('20°');
    expect(formatTemperature(20, 'F', true)).toBe('68°F');
    expect(formatTemperature(-0.4, 'C')).toBe('0°');
  });
});
