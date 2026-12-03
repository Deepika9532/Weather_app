import { memo } from 'react';
import { useSettings } from '../hooks/useSettings';
import type { CurrentWeather } from '../types/weather';
import { capitalize, formatTime } from '../utils/format';
import { formatTemperature } from '../utils/temperature';
import { WeatherIcon } from './WeatherIcon';

interface Props {
  weather: CurrentWeather;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

function CurrentWeatherCardBase({ weather, isFavorite, onToggleFavorite }: Props) {
  const { unit } = useSettings();
  const { city, condition } = weather;
  return (
    <section className="card current glass" aria-labelledby="current-city">
      <div className="current-top">
        <div>
          <h1 id="current-city" className="city-name">
            {city.name}
            <span className="country">{[city.state, city.country].filter(Boolean).join(', ')}</span>
          </h1>
          <p className="muted">Local time {formatTime(weather.dt, weather.timezone)}</p>
        </div>
        <button
          type="button"
          className={`fav-btn ${isFavorite ? 'on' : ''}`}
          onClick={onToggleFavorite}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Remove ${city.name} from favourites` : `Add ${city.name} to favourites`}
        >
          {isFavorite ? '★' : '☆'}
        </button>
      </div>
      <div className="current-main">
        <WeatherIcon code={condition.icon} label={condition.description} size={132} className="float" />
        <div>
          <p className="temp-big" data-testid="current-temp">{formatTemperature(weather.temp, unit)}</p>
          <p className="condition">{capitalize(condition.description)}</p>
        </div>
      </div>
      <div className="current-meta">
        <span>Feels like <strong data-testid="feels-like">{formatTemperature(weather.feelsLike, unit)}</strong></span>
        <span>H <strong data-testid="temp-max">{formatTemperature(weather.tempMax, unit)}</strong></span>
        <span>L <strong data-testid="temp-min">{formatTemperature(weather.tempMin, unit)}</strong></span>
      </div>
    </section>
  );
}

export const CurrentWeatherCard = memo(CurrentWeatherCardBase);
