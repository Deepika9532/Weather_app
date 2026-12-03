import { useCallback, useEffect } from 'react';
import {
  CurrentWeatherCard,
  DailyForecast,
  EmptyState,
  ErrorMessage,
  FavoritesList,
  Header,
  HourlyForecast,
  LoadingSkeleton,
  SearchBar,
  WeatherDetails,
} from '../components';
import { useFavorites } from '../hooks/useFavorites';
import { useRecentSearches } from '../hooks/useRecentSearches';
import { useWeather } from '../hooks/useWeather';
import type { City, WeatherBundle } from '../types/weather';
import { cityKey } from '../utils/format';

/** Top-level page: wires hooks (data, favourites, history) to presentational components. */
export function WeatherDashboard() {
  const { data, status, error, loadCity, loadCityByName, loadCurrentLocation, retry } = useWeather();
  const { favorites, isFavorite, toggleFavorite, removeFavorite } = useFavorites();
  const { recent, addRecent, clearRecent } = useRecentSearches();

  const remember = useCallback((b: WeatherBundle | null) => b && addRecent(b.current.city), [addRecent]);
  const selectCity = useCallback((c: City) => loadCity(c).then(remember), [loadCity, remember]);
  const searchText = useCallback((t: string) => loadCityByName(t).then(remember), [loadCityByName, remember]);

  // Start with the last viewed city so returning users see something immediately.
  useEffect(() => {
    if (recent[0]) void loadCity(recent[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const city = data?.current.city;

  return (
    <div className="app-shell">
      <Header />
      <main className="container">
        <SearchBar
          onSelectCity={selectCity}
          onSearchText={searchText}
          onUseLocation={loadCurrentLocation}
          recent={recent}
          onClearRecent={clearRecent}
        />
        <FavoritesList favorites={favorites} onSelect={selectCity} onRemove={removeFavorite} activeKey={city && cityKey(city)} />

        {status === 'loading' && <LoadingSkeleton />}
        {status === 'error' && error && <ErrorMessage message={error} onRetry={retry} />}
        {status === 'idle' && <EmptyState onUseLocation={loadCurrentLocation} />}
        {status === 'success' && data && city && (
          <div className="dashboard-grid fade-in">
            <CurrentWeatherCard weather={data.current} isFavorite={isFavorite(city)} onToggleFavorite={() => toggleFavorite(city)} />
            <WeatherDetails weather={data.current} />
            <HourlyForecast hours={data.hourly} timezone={data.current.timezone} />
            <DailyForecast days={data.daily} timezone={data.current.timezone} />
          </div>
        )}
      </main>
      <footer className="footer muted small">
        Data © <a href="https://openweathermap.org/" target="_blank" rel="noreferrer">OpenWeatherMap</a>
      </footer>
    </div>
  );
}
