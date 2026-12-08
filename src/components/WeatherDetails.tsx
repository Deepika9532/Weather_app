import { memo } from 'react';
import type { CurrentWeather } from '../types/weather';
import { formatHumidity, formatPressure, formatTime, formatVisibility, formatWindSpeed, uvLabel, windDirection } from '../utils/format';

function WeatherDetailsBase({ weather }: { weather: CurrentWeather }) {
  const tz = weather.timezone;
  const items: { label: string; value: string; icon: string; extra?: JSX.Element }[] = [
    { label: 'Humidity', value: formatHumidity(weather.humidity), icon: '💧' },
    {
      label: 'Wind',
      value: `${formatWindSpeed(weather.windSpeed)} ${windDirection(weather.windDeg)}`,
      icon: '🧭',
      extra: <span className="wind-arrow" style={{ transform: `rotate(${weather.windDeg + 180}deg)` }} aria-hidden>↑</span>,
    },
    { label: 'Pressure', value: formatPressure(weather.pressure), icon: '⏲' },
    { label: 'Visibility', value: formatVisibility(weather.visibility), icon: '👁' },
    { label: 'Sunrise', value: formatTime(weather.sunrise, tz), icon: '🌅' },
    { label: 'Sunset', value: formatTime(weather.sunset, tz), icon: '🌇' },
  ];
  if (weather.uvIndex !== undefined) {
    items.push({ label: 'UV index', value: `${Math.round(weather.uvIndex)} · ${uvLabel(weather.uvIndex)}`, icon: '🔆' });
  }
  return (
    <section className="card glass" aria-labelledby="details-title">
      <h2 id="details-title" className="card-title">Today's details</h2>
      <dl className="details-grid">
        {items.map((it) => (
          <div key={it.label} className="detail">
            <dt><span aria-hidden>{it.icon}</span> {it.label}</dt>
            <dd>{it.value} {it.extra}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export const WeatherDetails = memo(WeatherDetailsBase);
