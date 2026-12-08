import type {
  City,
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
  OwmCurrentResponse,
  OwmForecastResponse,
  OwmGeoItem,
  OwmOneCallResponse,
  WeatherCondition,
} from '../types/weather';
import { localDayKey } from '../utils/format';

const FALLBACK_CONDITION: WeatherCondition = { id: 800, main: 'Clear', description: 'clear sky', icon: '01d' };
const first = (w: WeatherCondition[] | undefined): WeatherCondition => w?.[0] ?? FALLBACK_CONDITION;

export const mapGeo = (g: OwmGeoItem): City => ({ name: g.name, lat: g.lat, lon: g.lon, country: g.country, state: g.state });

export function mapCurrent(r: OwmCurrentResponse, city?: City): CurrentWeather {
  return {
    city: city ?? { name: r.name, country: r.sys.country, lat: r.coord.lat, lon: r.coord.lon },
    temp: r.main.temp,
    feelsLike: r.main.feels_like,
    tempMin: r.main.temp_min,
    tempMax: r.main.temp_max,
    humidity: r.main.humidity,
    pressure: r.main.pressure,
    visibility: r.visibility ?? 10000,
    windSpeed: r.wind.speed,
    windDeg: r.wind.deg,
    sunrise: r.sys.sunrise,
    sunset: r.sys.sunset,
    timezone: r.timezone,
    condition: first(r.weather),
    dt: r.dt,
  };
}

/** Free 5-day/3-hour forecast → next 24h (8 × 3h slots). */
export const mapHourlyFromForecast = (r: OwmForecastResponse): HourlyForecast[] =>
  r.list.slice(0, 8).map((i) => ({ dt: i.dt, temp: i.main.temp, pop: i.pop ?? 0, condition: first(i.weather) }));

/**
 * Free 5-day/3-hour forecast → daily summaries, grouped by the city's local day.
 * The representative condition is the slot closest to local midday.
 */
export function mapDailyFromForecast(r: OwmForecastResponse): DailyForecast[] {
  const tz = r.city.timezone;
  const groups = new Map<string, OwmForecastResponse['list']>();
  for (const item of r.list) {
    const key = localDayKey(item.dt, tz);
    const g = groups.get(key);
    if (g) g.push(item);
    else groups.set(key, [item]);
  }
  return [...groups.values()].map((items) => {
    const midday = items.reduce((best, i) => {
      const h = new Date((i.dt + tz) * 1000).getUTCHours();
      const bh = new Date((best.dt + tz) * 1000).getUTCHours();
      return Math.abs(h - 12) < Math.abs(bh - 12) ? i : best;
    });
    return {
      dt: items[0].dt,
      tempMin: Math.min(...items.map((i) => i.main.temp_min)),
      tempMax: Math.max(...items.map((i) => i.main.temp_max)),
      pop: Math.max(...items.map((i) => i.pop ?? 0)),
      condition: first(midday.weather),
    };
  });
}

export const mapHourlyFromOneCall = (r: OwmOneCallResponse): HourlyForecast[] =>
  r.hourly.slice(0, 24).map((h) => ({ dt: h.dt, temp: h.temp, pop: h.pop, condition: first(h.weather) }));

export const mapDailyFromOneCall = (r: OwmOneCallResponse): DailyForecast[] =>
  r.daily.slice(0, 7).map((d) => ({ dt: d.dt, tempMin: d.temp.min, tempMax: d.temp.max, pop: d.pop, condition: first(d.weather) }));
