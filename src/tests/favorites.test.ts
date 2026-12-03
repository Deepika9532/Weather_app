import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FAVORITES_KEY, MAX_FAVORITES, useFavorites } from '../hooks/useFavorites';
import { MAX_RECENT, useRecentSearches } from '../hooks/useRecentSearches';
import { london, paris } from './fixtures';

describe('favourite cities', () => {
  it('adds, detects and removes favourites', () => {
    const { result } = renderHook(() => useFavorites());
    act(() => result.current.addFavorite(london));
    expect(result.current.isFavorite(london)).toBe(true);
    expect(result.current.isFavorite(paris)).toBe(false);
    act(() => result.current.removeFavorite(london));
    expect(result.current.favorites).toEqual([]);
  });

  it('does not add duplicates', () => {
    const { result } = renderHook(() => useFavorites());
    act(() => result.current.addFavorite(london));
    act(() => result.current.addFavorite({ ...london, lat: 51.5071 }));
    expect(result.current.favorites).toHaveLength(1);
  });

  it('toggles a favourite on and off', () => {
    const { result } = renderHook(() => useFavorites());
    act(() => result.current.toggleFavorite(paris));
    expect(result.current.isFavorite(paris)).toBe(true);
    act(() => result.current.toggleFavorite(paris));
    expect(result.current.isFavorite(paris)).toBe(false);
  });

  it('persists favourites to localStorage and restores them', () => {
    const first = renderHook(() => useFavorites());
    act(() => first.result.current.addFavorite(paris));
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY)!)).toHaveLength(1);
    first.unmount();
    const second = renderHook(() => useFavorites());
    expect(second.result.current.favorites[0].name).toBe('Paris');
  });

  it('survives corrupted storage', () => {
    localStorage.setItem(FAVORITES_KEY, '{not json');
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toEqual([]);
  });

  it(`keeps at most ${MAX_FAVORITES} favourites`, () => {
    const { result } = renderHook(() => useFavorites());
    for (let i = 0; i < MAX_FAVORITES + 2; i++) act(() => result.current.addFavorite({ name: `C${i}`, country: 'X', lat: i, lon: i }));
    expect(result.current.favorites).toHaveLength(MAX_FAVORITES);
  });
});

describe('recent searches', () => {
  it('puts the latest search first, de-duplicates and caps the list', () => {
    const { result } = renderHook(() => useRecentSearches());
    act(() => result.current.addRecent(london));
    act(() => result.current.addRecent(paris));
    act(() => result.current.addRecent(london));
    expect(result.current.recent.map((c) => c.name)).toEqual(['London', 'Paris']);
    for (let i = 0; i < MAX_RECENT + 3; i++) act(() => result.current.addRecent({ name: `C${i}`, country: 'X', lat: i, lon: i }));
    expect(result.current.recent).toHaveLength(MAX_RECENT);
    act(() => result.current.clearRecent());
    expect(result.current.recent).toEqual([]);
  });
});
