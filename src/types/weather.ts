/** Temperature unit shown in the UI. All data is stored in Celsius. */
export type TemperatureUnit = 'C' | 'F';
export type Theme = 'light' | 'dark';

export interface Coordinates {
  lat: number;
  lon: number;
}

/** A city result from the geocoding API. */
export interface City extends Coordinates {
  name: string;
  country: string;
  state?: string;
}

export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface CurrentWeather {
  city: City;
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  pressure: number;
  /** metres */
  visibility: number;
  /** metres / second */
  windSpeed: number;
  /** degrees */
  windDeg: number;
  sunrise: number;
  sunset: number;
  /** offset from UTC in seconds */
  timezone: number;
  condition: WeatherCondition;
  uvIndex?: number;
  dt: number;
}

export interface HourlyForecast {
  dt: number;
  temp: number;
  /** 0–1 */
  pop: number;
  condition: WeatherCondition;
}

export interface DailyForecast {
  dt: number;
  tempMin: number;
  tempMax: number;
  pop: number;
  condition: WeatherCondition;
}

export interface WeatherBundle {
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
}

/* ---------- Raw OpenWeatherMap payloads (only the fields we use) ---------- */

export interface OwmCurrentResponse {
  coord: Coordinates;
  weather: WeatherCondition[];
  main: { temp: number; feels_like: number; temp_min: number; temp_max: number; pressure: number; humidity: number };
  visibility?: number;
  wind: { speed: number; deg: number };
  dt: number;
  sys: { country: string; sunrise: number; sunset: number };
  timezone: number;
  name: string;
}

export interface OwmForecastItem {
  dt: number;
  main: { temp: number; temp_min: number; temp_max: number };
  weather: WeatherCondition[];
  pop?: number;
}

export interface OwmForecastResponse {
  list: OwmForecastItem[];
  city: { timezone: number };
}

export interface OwmOneCallResponse {
  current: { uvi: number };
  hourly: { dt: number; temp: number; pop: number; weather: WeatherCondition[] }[];
  daily: { dt: number; temp: { min: number; max: number }; pop: number; weather: WeatherCondition[] }[];
}

export interface OwmGeoItem {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}
