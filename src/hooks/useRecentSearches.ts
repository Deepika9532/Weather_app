import { useCallback } from 'react';
import type { City } from '../types/weather';
import { cityKey } from '../utils/format';
import { useLocalStorage } from './useLocalStorage';

export const RECENT_KEY = 'weatherapp:recent';
export const MAX_RECENT = 6;

export function useRecentSearches() {
  const [recent, setRecent] = useLocalStorage<City[]>(RECENT_KEY, []);
  const addRecent = useCallback(
    (c: City) => setRecent((prev) => [c, ...prev.filter((p) => cityKey(p) !== cityKey(c))].slice(0, MAX_RECENT)),
    [setRecent],
  );
  const clearRecent = useCallback(() => setRecent([]), [setRecent]);
  return { recent, addRecent, clearRecent };
}
