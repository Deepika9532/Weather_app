import type {
  City,
  OwmCurrentResponse,
  OwmForecastResponse,
  OwmGeoItem,
  OwmOneCallResponse,
  WeatherBundle,
} from '../types/weather';

/** Base timestamp: 2024-06-01 00:00 UTC */
export const T0 = 1717200000;

export const london: City = { name: 'London', country: 'GB', state: 'England', lat: 51.51, lon: -0.13 };
export const paris: City = { name: 'Paris', country: 'FR', lat: 48.86, lon: 2.35 };

export const geoLondon: OwmGeoItem[] = [{ name: 'London', country: 'GB', state: 'England', lat: 51.5073, lon: -0.1276 }];
export const geoParis: OwmGeoItem[] = [{ name: 'Paris', country: 'FR', lat: 48.8566, lon: 2.3522 }];

export const makeCurrent = (overrides: Partial<OwmCurrentResponse> = {}): OwmCurrentResponse => ({
  coord: { lat: 51.51, lon: -0.13 },
  weather: [{ id: 500, main: 'Rain', description: 'light rain', icon: '10d' }],
  main: { temp: 20, feels_like: 18.6, temp_min: 15.2, temp_max: 24.8, pressure: 1012, humidity: 72 },
  visibility: 9000,
  wind: { speed: 5, deg: 90 },
  dt: T0 + 12 * 3600,
  sys: { country: 'GB', sunrise: T0 + 4 * 3600, sunset: T0 + 20 * 3600 },
  timezone: 3600,
  name: 'London',
  ...overrides,
});

/** 16 three-hour slots = 2 days, starting at T0. */
export const makeForecast = (): OwmForecastResponse => ({
  city: { timezone: 0 },
  list: Array.from({ length: 16 }, (_, i) => ({
    dt: T0 + i * 3 * 3600,
    main: { temp: 10 + i, temp_min: 9 + i, temp_max: 11 + i },
    weather: [i === 4 ? { id: 800, main: 'Clear', description: 'clear sky', icon: '01d' } : { id: 803, main: 'Clouds', description: 'broken clouds', icon: '04d' }],
    pop: i / 20,
  })),
});

export const makeOneCall = (): OwmOneCallResponse => ({
  current: { uvi: 6.4 },
  hourly: Array.from({ length: 48 }, (_, i) => ({ dt: T0 + i * 3600, temp: 12 + (i % 5), pop: 0.1, weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }] })),
  daily: Array.from({ length: 8 }, (_, i) => ({ dt: T0 + i * 86400, temp: { min: 8 + i, max: 18 + i }, pop: 0.2, weather: [{ id: 500, main: 'Rain', description: 'light rain', icon: '10d' }] })),
});

export const bundle: WeatherBundle = {
  current: {
    city: london,
    temp: 20,
    feelsLike: 18.6,
    tempMin: 15.2,
    tempMax: 24.8,
    humidity: 72,
    pressure: 1012,
    visibility: 9000,
    windSpeed: 5,
    windDeg: 90,
    sunrise: T0 + 4 * 3600,
    sunset: T0 + 20 * 3600,
    timezone: 0,
    condition: { id: 500, main: 'Rain', description: 'light rain', icon: '10d' },
    dt: T0 + 12 * 3600,
  },
  hourly: [
    { dt: T0, temp: 10, pop: 0.3, condition: { id: 800, main: 'Clear', description: 'clear sky', icon: '01n' } },
    { dt: T0 + 3 * 3600, temp: 12, pop: 0.55, condition: { id: 500, main: 'Rain', description: 'light rain', icon: '10d' } },
  ],
  daily: [
    { dt: T0, tempMin: 9, tempMax: 21, pop: 0.4, condition: { id: 500, main: 'Rain', description: 'light rain', icon: '10d' } },
    { dt: T0 + 86400, tempMin: 11, tempMax: 23, pop: 0, condition: { id: 800, main: 'Clear', description: 'clear sky', icon: '01d' } },
  ],
};
