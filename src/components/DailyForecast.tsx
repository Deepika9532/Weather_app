import { memo } from 'react';
import { useSettings } from '../hooks/useSettings';
import type { DailyForecast as Daily } from '../types/weather';
import { capitalize, formatDay, formatPop } from '../utils/format';
import { convertTemperature, formatTemperature } from '../utils/temperature';
import { WeatherIcon } from './WeatherIcon';

function DailyForecastBase({ days, timezone }: { days: Daily[]; timezone: number }) {
  const { unit } = useSettings();
  const lo = Math.min(...days.map((d) => d.tempMin));
  const hi = Math.max(...days.map((d) => d.tempMax));
  const span = Math.max(hi - lo, 1);
  return (
    <section className="card glass" aria-labelledby="daily-title">
      <h2 id="daily-title" className="card-title">{days.length >= 7 ? '7-day' : `${days.length}-day`} forecast</h2>
      <ul className="daily-list">
        {days.map((d, i) => (
          <li key={d.dt} className="day">
            <span className="day-name">{formatDay(d.dt, timezone, i)}</span>
            <WeatherIcon code={d.condition.icon} label={d.condition.description} size={36} />
            <span className="day-cond hide-sm">{capitalize(d.condition.description)}</span>
            <span className="pop">💧 {formatPop(d.pop)}</span>
            <span className="range">
              <span className="muted">{formatTemperature(d.tempMin, unit)}</span>
              <span className="bar" aria-hidden>
                <span style={{ left: `${((d.tempMin - lo) / span) * 100}%`, right: `${((hi - d.tempMax) / span) * 100}%` }} />
              </span>
              <strong>{formatTemperature(d.tempMax, unit)}</strong>
            </span>
            <span className="sr-only">
              Low {convertTemperature(d.tempMin, unit)}, high {convertTemperature(d.tempMax, unit)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export const DailyForecast = memo(DailyForecastBase);
