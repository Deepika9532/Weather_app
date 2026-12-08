import { memo } from 'react';
import type { City } from '../types/weather';
import { cityKey } from '../utils/format';

interface Props {
  favorites: City[];
  onSelect: (c: City) => void;
  onRemove: (c: City) => void;
  activeKey?: string;
}

function FavoritesListBase({ favorites, onSelect, onRemove, activeKey }: Props) {
  return (
    <section className="card glass favorites" aria-labelledby="fav-title">
      <h2 id="fav-title" className="card-title">Favourite cities</h2>
      {favorites.length === 0 ? (
        <p className="muted small">Tap ☆ on a city to save it here.</p>
      ) : (
        <ul className="chips">
          {favorites.map((c) => (
            <li key={cityKey(c)} className={`chip ${activeKey === cityKey(c) ? 'active' : ''}`}>
              <button type="button" className="chip-main" onClick={() => onSelect(c)}>★ {c.name}<span className="muted">, {c.country}</span></button>
              <button type="button" className="chip-x" onClick={() => onRemove(c)} aria-label={`Remove ${c.name} from favourites`}>×</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export const FavoritesList = memo(FavoritesListBase);
