import { memo } from 'react';
import { useSettings } from '../hooks/useSettings';

function HeaderBase() {
  const { unit, setUnit, theme, toggleTheme } = useSettings();
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-logo" aria-hidden>☁︎</span>
        <span className="brand-name">Weather<span>App</span></span>
      </div>
      <div className="header-actions">
        <div className="unit-toggle" role="group" aria-label="Temperature unit">
          {(['C', 'F'] as const).map((u) => (
            <button key={u} type="button" aria-pressed={unit === u} className={unit === u ? 'active' : ''} onClick={() => setUnit(u)}>
              °{u}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title="Toggle theme"
        >
          {theme === 'dark' ? '☀︎' : '☾'}
        </button>
      </div>
    </header>
  );
}

export const Header = memo(HeaderBase);
