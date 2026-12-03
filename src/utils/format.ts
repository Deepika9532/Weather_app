const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

/** Degrees → 8-point compass label. */
export const windDirection = (deg: number): string =>
  DIRECTIONS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

/** m/s → km/h, one decimal. */
export const formatWindSpeed = (ms: number): string => `${(ms * 3.6).toFixed(1)} km/h`;

export const formatVisibility = (metres: number): string =>
  metres >= 1000 ? `${(metres / 1000).toFixed(1)} km` : `${metres} m`;

export const formatPressure = (hPa: number): string => `${hPa} hPa`;
export const formatHumidity = (pct: number): string => `${pct}%`;
export const formatPop = (pop: number): string => `${Math.round(pop * 100)}%`;

/** Build a Date that, read with UTC getters, shows the city's local wall-clock time. */
const cityDate = (unix: number, tzOffset: number): Date => new Date((unix + tzOffset) * 1000);

export const formatTime = (unix: number, tzOffset: number): string => {
  const d = cityDate(unix, tzOffset);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
};

export const formatHour = (unix: number, tzOffset: number): string =>
  `${String(cityDate(unix, tzOffset).getUTCHours()).padStart(2, '0')}:00`;

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const formatDay = (unix: number, tzOffset: number, index?: number): string =>
  index === 0 ? 'Today' : DAYS[cityDate(unix, tzOffset).getUTCDay()];

/** Day key (YYYY-MM-DD) in the city's local time; used to group 3-hour slots into days. */
export const localDayKey = (unix: number, tzOffset: number): string =>
  cityDate(unix, tzOffset).toISOString().slice(0, 10);

export const capitalize = (s: string): string => s.replace(/\b\w/g, (c) => c.toUpperCase());

export const uvLabel = (uvi: number): string => {
  if (uvi < 3) return 'Low';
  if (uvi < 6) return 'Moderate';
  if (uvi < 8) return 'High';
  if (uvi < 11) return 'Very high';
  return 'Extreme';
};

export const cityLabel = (c: { name: string; state?: string; country: string }): string =>
  [c.name, c.state, c.country].filter(Boolean).join(', ');

export const cityKey = (c: { lat: number; lon: number }): string => `${c.lat.toFixed(2)},${c.lon.toFixed(2)}`;
