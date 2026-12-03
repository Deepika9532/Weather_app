import { useCallback, useMemo } from 'react';
import type { City } from '../types/weather';
import { cityKey } from '../utils/format';
import { useLocalStorage } from './useLocalStorage';

export const FAVORITES_KEY = 'weatherapp:favorites';
export const MAX_FAVORITES = 10;

export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage<City[]>(FAVORITES_KEY, []);
  const keys = useMemo(() => new Set(favorites.map(cityKey)), [favorites]);

  const isFavorite = useCallback((c: City) => keys.has(cityKey(c)), [keys]);
  const addFavorite = useCallback(
    (c: City) => setFavorites((prev) => (prev.some((p) => cityKey(p) === cityKey(c)) ? prev : [...prev, c].slice(-MAX_FAVORITES))),
    [setFavorites],
  );
  const removeFavorite = useCallback(
    (c: City) => setFavorites((prev) => prev.filter((p) => cityKey(p) !== cityKey(c))),
    [setFavorites],
  );
  const toggleFavorite = useCallback(
    (c: City) => (keys.has(cityKey(c)) ? removeFavorite(c) : addFavorite(c)),
    [keys, addFavorite, removeFavorite],
  );

  return { favorites, isFavorite, addFavorite, removeFavorite, toggleFavorite };
}
