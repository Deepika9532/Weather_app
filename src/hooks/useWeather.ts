import { useCallback, useEffect, useRef, useState } from 'react';
import { toUserMessage } from '../services/errors';
import { GeolocationError, getCurrentPosition } from '../services/geolocation';
import { getWeatherBundle, getWeatherByCityName } from '../services/weatherApi';
import type { City, WeatherBundle } from '../types/weather';

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error';

type Request = { kind: 'city'; city: City } | { kind: 'name'; name: string } | { kind: 'location' };

/**
 * Owns the weather-loading lifecycle: loading/error state, aborting stale
 * requests, and remembering the last request so the UI can offer "Retry".
 */
export function useWeather() {
  const [data, setData] = useState<WeatherBundle | null>(null);
  const [status, setStatus] = useState<WeatherStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const lastRequest = useRef<Request | null>(null);
  const controller = useRef<AbortController | null>(null);

  const run = useCallback(async (req: Request) => {
    controller.current?.abort();
    const ctrl = new AbortController();
    controller.current = ctrl;
    lastRequest.current = req;
    setStatus('loading');
    setError(null);
    try {
      const bundle =
        req.kind === 'city'
          ? await getWeatherBundle(req.city, req.city, ctrl.signal)
          : req.kind === 'name'
            ? await getWeatherByCityName(req.name, ctrl.signal)
            : await getWeatherBundle(await getCurrentPosition(), undefined, ctrl.signal);
      if (ctrl.signal.aborted) return null;
      setData(bundle);
      setStatus('success');
      return bundle;
    } catch (e) {
      if (ctrl.signal.aborted) return null;
      setError(e instanceof GeolocationError ? e.message : toUserMessage(e));
      setStatus('error');
      return null;
    }
  }, []);

  const loadCity = useCallback((city: City) => run({ kind: 'city', city }), [run]);
  const loadCityByName = useCallback((name: string) => run({ kind: 'name', name }), [run]);
  const loadCurrentLocation = useCallback(() => run({ kind: 'location' }), [run]);
  const retry = useCallback(() => (lastRequest.current ? run(lastRequest.current) : Promise.resolve(null)), [run]);

  useEffect(() => () => controller.current?.abort(), []);

  return { data, status, error, loadCity, loadCityByName, loadCurrentLocation, retry };
}
