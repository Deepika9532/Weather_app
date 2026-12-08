import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useCitySuggestions } from '../hooks/useCitySuggestions';
import type { City } from '../types/weather';
import { cityLabel } from '../utils/format';

interface Props {
  onSelectCity: (city: City) => void;
  onSearchText: (text: string) => void;
  onUseLocation: () => void;
  recent: City[];
  onClearRecent: () => void;
  disabled?: boolean;
}

export function SearchBar({ onSelectCity, onSearchText, onUseLocation, recent, onClearRecent, disabled }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const { suggestions, loading } = useCitySuggestions(query);

  const showRecent = open && query.trim().length < 2 && recent.length > 0;
  const items = showRecent ? recent : open ? suggestions : [];

  const choose = (c: City) => {
    setQuery('');
    setOpen(false);
    setActive(-1);
    onSelectCity(c);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (active >= 0 && items[active]) return choose(items[active]);
    const text = query.trim();
    if (!text) return;
    setOpen(false);
    onSearchText(text);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="search">
      <form className="search-form glass" role="search" onSubmit={submit}>
        <span className="search-icon" aria-hidden>⌕</span>
        <input
          type="search"
          value={query}
          placeholder="Search for a city…"
          aria-label="Search for a city"
          role="combobox"
          aria-expanded={items.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
          disabled={disabled}
        />
        {loading && <span className="spinner small" aria-label="Loading suggestions" />}
        <button type="submit" className="btn primary" disabled={disabled || !query.trim()}>
          Search
        </button>
        <button type="button" className="btn ghost" onClick={onUseLocation} disabled={disabled} aria-label="Use my current location" title="Use my location">
          ⌖ <span className="hide-sm">My location</span>
        </button>
      </form>
      {items.length > 0 && (
        <ul id={listId} className="suggestions glass" role="listbox" aria-label={showRecent ? 'Recent searches' : 'City suggestions'}>
          {showRecent && (
            <li className="suggestions-head">
              Recent searches
              <button type="button" className="link" onMouseDown={(e) => e.preventDefault()} onClick={onClearRecent}>
                Clear
              </button>
            </li>
          )}
          {items.map((c, i) => (
            <li
              key={`${c.lat},${c.lon}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'active' : ''}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(c)}
            >
              {showRecent ? '↺ ' : '📍 '}
              {cityLabel(c)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
