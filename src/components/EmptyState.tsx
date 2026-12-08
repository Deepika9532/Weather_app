import { WeatherIcon } from './WeatherIcon';

export function EmptyState({ onUseLocation }: { onUseLocation: () => void }) {
  return (
    <div className="card glass empty">
      <WeatherIcon code="02d" label="Partly cloudy" size={120} className="float" />
      <h1>Your forecast, beautifully simple</h1>
      <p className="muted">Search for any city in the world, or use your current location.</p>
      <button type="button" className="btn primary" onClick={onUseLocation}>⌖ Use my location</button>
    </div>
  );
}
