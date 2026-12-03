import { memo } from 'react';
import { useSettings } from '../hooks/useSettings';
import type { HourlyForecast as Hourly } from '../types/weather';
import { formatHour, formatPop } from '../utils/format';
import { formatTemperature } from '../utils/temperature';
import { WeatherIcon } from './WeatherIcon';

function HourlyForecastBase({ hours, timezone }: { hours: Hourly[]; timezone: number }) {
  const { unit } = useSettings();
  return (
    <section className="card glass" aria-labelledby="hourly-title">
      <h2 id="hourly-title" className="card-title">Next 24 hours</h2>
      <ol className="hourly-list">
        {hours.map((h, i) => (
          <li key={h.dt} className="hour" style={{ animationDelay: `${i * 30}ms` }}>
            <span className="muted">{i === 0 ? 'Now' : formatHour(h.dt, timezone)}</span>
            <WeatherIcon code={h.condition.icon} label={h.condition.description} size={40} />
            <strong>{formatTemperature(h.temp, unit)}</strong>
            <span className="pop" aria-label={`Rain probability ${formatPop(h.pop)}`}>💧 {formatPop(h.pop)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export const HourlyForecast = memo(HourlyForecastBase);
