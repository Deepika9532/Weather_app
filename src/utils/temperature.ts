import type { TemperatureUnit } from '../types/weather';

export const celsiusToFahrenheit = (c: number): number => (c * 9) / 5 + 32;
export const fahrenheitToCelsius = (f: number): number => ((f - 32) * 5) / 9;

/** Convert a Celsius value into the requested unit and round to an integer. */
export const convertTemperature = (celsius: number, unit: TemperatureUnit): number =>
  Math.round(unit === 'F' ? celsiusToFahrenheit(celsius) : celsius);

export const formatTemperature = (celsius: number, unit: TemperatureUnit, withUnit = false): string =>
  `${convertTemperature(celsius, unit)}°${withUnit ? unit : ''}`;
