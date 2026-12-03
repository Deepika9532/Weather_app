import { useEffect, useState } from 'react';
import { searchCities } from '../services/weatherApi';
import type { City } from '../types/weather';
import { useDebounce } from './useDebounce';

/** Debounced geocoding suggestions; stale requests are aborted. */
export function useCitySuggestions(query: string, delay = 350) {
  const debounced = useDebounce(query.trim(), delay);
  const [suggestions, setSuggestions] = useState<City[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (debounced.length < 2) {
      setSuggestions([]);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    searchCities(debounced, 5, ctrl.signal)
      .then((r) => !ctrl.signal.aborted && setSuggestions(r))
      .catch(() => !ctrl.signal.aborted && setSuggestions([]))
      .finally(() => !ctrl.signal.aborted && setLoading(false));
    return () => ctrl.abort();
  }, [debounced]);

  return { suggestions, loading };
}
