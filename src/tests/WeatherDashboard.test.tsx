import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RECENT_KEY } from '../hooks/useRecentSearches';
import { WeatherDashboard } from '../pages/WeatherDashboard';
import { london } from './fixtures';
import { defaultHandler, fetchCallsTo, jsonResponse, mockFetch, mockGeolocation, renderWithProviders } from './testUtils';

const searchFor = async (user: ReturnType<typeof renderWithProviders>['user'], text: string) => {
  await user.type(screen.getByRole('combobox'), text);
  await user.click(screen.getByRole('button', { name: 'Search' }));
};

describe('WeatherDashboard (integration)', () => {
  it('shows a welcome state before any search', () => {
    mockFetch(defaultHandler);
    renderWithProviders(<WeatherDashboard />);
    expect(screen.getByText(/beautifully simple/i)).toBeInTheDocument();
  });

  it('shows a loading skeleton, then the weather for a searched city', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    vi.stubGlobal('fetch', vi.fn(async (u: string) => {
      const url = new URL(u);
      if (url.pathname !== '/geo/1.0/direct') await gate;
      const r = defaultHandler(url) as { body: unknown };
      return jsonResponse(r.body);
    }));
    const { user } = renderWithProviders(<WeatherDashboard />);
    await searchFor(user, 'London');
    expect(await screen.findByRole('status', { name: /loading weather/i })).toBeInTheDocument();
    release();
    expect(await screen.findByRole('heading', { name: /London/ })).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: /loading weather/i })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /next 24 hours/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /forecast/i })).toBeInTheDocument();
  });

  it('handles an invalid city name gracefully', async () => {
    mockFetch(defaultHandler);
    const { user } = renderWithProviders(<WeatherDashboard />);
    await searchFor(user, 'Qwertyzzz');
    expect(await screen.findByRole('alert')).toHaveTextContent(/city not found/i);
  });

  it('shows an error with retry that recovers after a network failure', async () => {
    let online = false;
    mockFetch((url) => (online ? defaultHandler(url) : 'network-error'));
    const { user } = renderWithProviders(<WeatherDashboard />);
    await user.click(screen.getAllByRole('button', { name: /use my (current )?location/i })[0]);
    // geolocation not mocked yet → unsupported/unavailable message
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    mockGeolocation({ lat: 51.5, lon: -0.12 });
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/network error/i);

    online = true;
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByTestId('current-temp')).toHaveTextContent('20°');
  });

  it('loads weather for the current location', async () => {
    const geo = mockGeolocation({ lat: 51.5, lon: -0.12 });
    mockFetch(defaultHandler);
    const { user } = renderWithProviders(<WeatherDashboard />);
    await user.click(screen.getByRole('button', { name: /use my current location/i }));
    expect(await screen.findByRole('heading', { name: /London/ })).toBeInTheDocument();
    expect(geo).toHaveBeenCalled();
  });

  it('explains when location permission is denied', async () => {
    mockGeolocation({ code: 1 });
    const fetch = mockFetch(defaultHandler);
    const { user } = renderWithProviders(<WeatherDashboard />);
    await user.click(screen.getByRole('button', { name: /use my current location/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/permission denied/i);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('adds the current city to favourites and reloads it from the list', async () => {
    const fetch = mockFetch(defaultHandler);
    const { user } = renderWithProviders(<WeatherDashboard />);
    await searchFor(user, 'London');
    await user.click(await screen.findByRole('button', { name: /add london to favourites/i }));

    const favs = screen.getByRole('region', { name: /favourite cities/i });
    expect(within(favs).getByRole('button', { name: /^★ London/ })).toBeInTheDocument();

    await user.click(within(favs).getByRole('button', { name: /^★ London/ }));
    await screen.findByTestId('current-temp');
    expect(fetchCallsTo(fetch, '/data/2.5/weather')).toBe(1); // served from cache

    await user.click(within(favs).getByRole('button', { name: /remove london from favourites/i }));
    expect(within(favs).getByText(/tap ☆/i)).toBeInTheDocument();
  });

  it('switches displayed temperatures between °C and °F', async () => {
    mockFetch(defaultHandler);
    const { user } = renderWithProviders(<WeatherDashboard />);
    await searchFor(user, 'London');
    expect(await screen.findByTestId('current-temp')).toHaveTextContent('20°');
    await user.click(screen.getByRole('button', { name: '°F' }));
    expect(screen.getByTestId('current-temp')).toHaveTextContent('68°');
  });

  it('records searches in history and restores the last city on start', async () => {
    mockFetch(defaultHandler);
    const { user, unmount } = renderWithProviders(<WeatherDashboard />);
    await searchFor(user, 'London');
    await screen.findByTestId('current-temp');
    await waitFor(() => expect(JSON.parse(localStorage.getItem(RECENT_KEY)!)[0].name).toBe('London'));
    unmount();

    renderWithProviders(<WeatherDashboard />);
    expect(await screen.findByRole('heading', { name: /London/ })).toBeInTheDocument();
  });

  it('shows a configuration error when the API key is missing', async () => {
    vi.stubEnv('VITE_OPENWEATHER_API_KEY', '');
    mockFetch(defaultHandler);
    localStorage.setItem(RECENT_KEY, JSON.stringify([london]));
    renderWithProviders(<WeatherDashboard />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/no api key/i);
  });
});
