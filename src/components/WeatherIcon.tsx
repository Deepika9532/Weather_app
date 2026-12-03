import { memo } from 'react';

type Kind = 'clear' | 'partly' | 'clouds' | 'rain' | 'drizzle' | 'thunder' | 'snow' | 'mist';

/** Map an OWM icon code (e.g. "10d") to an illustration kind. */
export function iconKind(code: string): Kind {
  const p = code.slice(0, 2);
  switch (p) {
    case '01': return 'clear';
    case '02': return 'partly';
    case '03': case '04': return 'clouds';
    case '09': return 'drizzle';
    case '10': return 'rain';
    case '11': return 'thunder';
    case '13': return 'snow';
    case '50': return 'mist';
    default: return 'clouds';
  }
}

const Sun = ({ night }: { night: boolean }) =>
  night ? (
    <path className="wi-moon" d="M40 14a18 18 0 1 0 14 28A16 16 0 0 1 40 14z" />
  ) : (
    <g className="wi-sun">
      <circle cx="32" cy="28" r="11" />
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1="32" y1="9" x2="32" y2="4" transform={`rotate(${i * 45} 32 28)`} />
      ))}
    </g>
  );

const Cloud = ({ dx = 0, dy = 0, cls = 'wi-cloud' }: { dx?: number; dy?: number; cls?: string }) => (
  <path className={cls} transform={`translate(${dx} ${dy})`} d="M18 50h30a10 10 0 0 0 0-20 13 13 0 0 0-25 3 8.5 8.5 0 0 0-5 17z" />
);

interface Props {
  code: string;
  label: string;
  size?: number;
  className?: string;
}

/** Self-contained animated SVG weather illustrations (no external assets). */
function WeatherIconBase({ code, label, size = 64, className = '' }: Props) {
  const kind = iconKind(code);
  const night = code.endsWith('n');
  return (
    <svg
      className={`weather-icon wi-${kind} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={label}
      data-kind={kind}
    >
      {kind === 'clear' && <Sun night={night} />}
      {kind === 'partly' && (
        <>
          <g transform="translate(-6 -6) scale(.85)"><Sun night={night} /></g>
          <Cloud dx={4} dy={2} />
        </>
      )}
      {kind === 'clouds' && (
        <>
          <Cloud dx={8} dy={-8} cls="wi-cloud wi-cloud-back" />
          <Cloud />
        </>
      )}
      {(kind === 'rain' || kind === 'drizzle') && (
        <>
          <Cloud dy={-8} />
          {[20, 30, 40].map((x, i) => (
            <line key={x} className="wi-drop" style={{ animationDelay: `${i * 0.25}s` }} x1={x} y1="48" x2={x - 3} y2={kind === 'rain' ? 58 : 54} />
          ))}
        </>
      )}
      {kind === 'thunder' && (
        <>
          <Cloud dy={-8} cls="wi-cloud wi-cloud-dark" />
          <path className="wi-bolt" d="M33 40l-7 11h6l-3 10 9-13h-6l3-8z" />
        </>
      )}
      {kind === 'snow' && (
        <>
          <Cloud dy={-8} />
          {[20, 32, 44].map((x, i) => (
            <circle key={x} className="wi-flake" style={{ animationDelay: `${i * 0.3}s` }} cx={x} cy="54" r="2.2" />
          ))}
        </>
      )}
      {kind === 'mist' && (
        <g className="wi-mist">
          {[22, 32, 42].map((y, i) => (
            <line key={y} x1={10 + i * 3} y1={y} x2={54 - i * 3} y2={y} />
          ))}
        </g>
      )}
    </svg>
  );
}

export const WeatherIcon = memo(WeatherIconBase);
