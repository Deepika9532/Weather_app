import type {
  City,
  Coordinates,
  OwmCurrentResponse,
  OwmForecastResponse,
  OwmGeoItem,
  OwmOneCallResponse,
  WeatherBundle,
} from '../types/weather';
import { errorFor, errorFromStatus, WeatherApiError } from './errors';
import {
  mapCurrent,
  mapDailyFromForecast,
  mapDailyFromOneCall,
  mapGeo,
  mapHourlyFromForecast,
  mapHourlyFromOneCall,
} from './mappers';

const BASE = 'https://api.openweathermap.org';
/** Responses are reused for 10 minutes – OWM only refreshes data about that often. */
export const CACHE_TTL_MS = 10 * 60 * 1000;

const cache = new Map<string, { at: number; data: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

export const clearApiCache = (): void => {
  cache.clear();
  inflight.clear();
};

const getApiKey = (): string => {
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (!key || key === 'your_api_key_here') throw errorFor('MISSING_KEY');
  return key;
};

const useOneCall = (): boolean => import.meta.env.VITE_OPENWEATHER_USE_ONECALL === 'true';

/** GET with caching + de-duplication of concurrent identical requests. */
async function request<T>(path: string, params: Record<string, string | number>, signal?: AbortSignal): Promise<T> {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  const cacheKey = `${path}?${qs.toString()}`;

  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.data as T;
  const pending = inflight.get(cacheKey);
  if (pending) return pending as Promise<T>;

  qs.set('appid', getApiKey());
  const promise = (async () => {
    let res: Response;
    try {
      res = await fetch(`${BASE}${path}?${qs.toString()}`, { signal });
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') throw e;
      throw errorFor('NETWORK');
    }
    if (!res.ok) throw errorFromStatus(res.status);
    const data = (await res.json()) as T;
    cache.set(cacheKey, { at: Date.now(), data });
    return data;
  })().finally(() => inflight.delete(cacheKey));

  inflight.set(cacheKey, promise);
  return promise;
}

const round = (n: number) => Math.round(n * 100) / 100;

/** City autocomplete / lookup via the OWM Geocoding API. */
export async function searchCities(query: string, limit = 5, signal?: AbortSignal): Promise<City[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const data = await request<OwmGeoItem[]>('/geo/1.0/direct', { q, limit }, signal);
  return data.map(mapGeo);
}

/** Fetch current conditions + 24h + daily forecast for a location. */
export async function getWeatherBundle(coords: Coordinates, city?: City, signal?: AbortSignal): Promise<WeatherBundle> {
  const params = { lat: round(coords.lat), lon: round(coords.lon), units: 'metric' };

  const currentRaw = await request<OwmCurrentResponse>('/data/2.5/weather', params, signal);
  const current = mapCurrent(currentRaw, city);

  if (useOneCall()) {
    try {
      const oc = await request<OwmOneCallResponse>('/data/3.0/onecall', { ...params, exclude: 'minutely,alerts' }, signal);
      return { current: { ...current, uvIndex: oc.current.uvi }, hourly: mapHourlyFromOneCall(oc), daily: mapDailyFromOneCall(oc) };
    } catch (e) {
      // One Call needs a separate subscription – fall back to the free forecast if it is not available.
      if (!(e instanceof WeatherApiError) || e.code !== 'UNAUTHORIZED') throw e;
    }
  }

  const forecast = await request<OwmForecastResponse>('/data/2.5/forecast', params, signal);
  return { current, hourly: mapHourlyFromForecast(forecast), daily: mapDailyFromForecast(forecast) };
}

export async function getWeatherByCityName(name: string, signal?: AbortSignal): Promise<WeatherBundle> {
  const [city] = await searchCities(name, 1, signal);
  if (!city) throw errorFor('NOT_FOUND');
  return getWeatherBundle(city, city, signal);
}
