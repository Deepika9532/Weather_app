import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import type { TemperatureUnit, Theme } from '../types/weather';
import { useLocalStorage } from './useLocalStorage';

interface SettingsValue {
  unit: TemperatureUnit;
  theme: Theme;
  toggleUnit: () => void;
  setUnit: (u: TemperatureUnit) => void;
  toggleTheme: () => void;
}

const SettingsContext = createContext<SettingsValue | null>(null);

const prefersLight = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: light)').matches;

export function SettingsProvider({ children, initialUnit = 'C' }: { children: ReactNode; initialUnit?: TemperatureUnit }) {
  const [unit, setUnit] = useLocalStorage<TemperatureUnit>('weatherapp:unit', initialUnit);
  const [theme, setTheme] = useLocalStorage<Theme>('weatherapp:theme', prefersLight() ? 'light' : 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleUnit = useCallback(() => setUnit((u) => (u === 'C' ? 'F' : 'C')), [setUnit]);
  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [setTheme]);

  const value = useMemo(() => ({ unit, theme, setUnit, toggleUnit, toggleTheme }), [unit, theme, setUnit, toggleUnit, toggleTheme]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
