import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CurrentWeatherCard, DailyForecast, ErrorMessage, HourlyForecast, LoadingSkeleton, WeatherDetails, WeatherIcon } from '../components';
import { iconKind } from '../components/WeatherIcon';
import { bundle } from './fixtures';
import { renderWithProviders } from './testUtils';

describe('weather dashboard components', () => {
  describe('CurrentWeatherCard', () => {
    it('shows city, country, temperature, condition, feels-like and min/max', () => {
      renderWithProviders(<CurrentWeatherCard weather={bundle.current} isFavorite={false} onToggleFavorite={() => {}} />);
      expect(screen.getByRole('heading', { name: /London/ })).toHaveTextContent('England, GB');
      expect(screen.getByTestId('current-temp')).toHaveTextContent('20°');
      expect(screen.getByText('Light Rain')).toBeInTheDocument();
      expect(screen.getByTestId('feels-like')).toHaveTextContent('19°');
      expect(screen.getByTestId('temp-min')).toHaveTextContent('15°');
      expect(screen.getByTestId('temp-max')).toHaveTextContent('25°');
      expect(screen.getByRole('img', { name: 'light rain' })).toBeInTheDocument();
    });

    it('calls onToggleFavorite and reflects favourite state', async () => {
      const onToggle = vi.fn();
      const { user, rerender } = renderWithProviders(<CurrentWeatherCard weather={bundle.current} isFavorite={false} onToggleFavorite={onToggle} />);
      await user.click(screen.getByRole('button', { name: /add london to favourites/i }));
      expect(onToggle).toHaveBeenCalledOnce();
      rerender(<CurrentWeatherCard weather={bundle.current} isFavorite onToggleFavorite={onToggle} />);
      expect(screen.getByRole('button', { name: /remove london/i })).toHaveAttribute('aria-pressed', 'true');
    });

    it('renders in Fahrenheit when that unit is selected', () => {
      renderWithProviders(<CurrentWeatherCard weather={bundle.current} isFavorite={false} onToggleFavorite={() => {}} />, { unit: 'F' });
      expect(screen.getByTestId('current-temp')).toHaveTextContent('68°');
    });
  });

  it('HourlyForecast lists each hour with temperature, icon and rain probability', () => {
    renderWithProviders(<HourlyForecast hours={bundle.hourly} timezone={0} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(within(items[0]).getByText('Now')).toBeInTheDocument();
    expect(within(items[1]).getByText('03:00')).toBeInTheDocument();
    expect(within(items[1]).getByText('12°')).toBeInTheDocument();
    expect(within(items[1]).getByLabelText('Rain probability 55%')).toBeInTheDocument();
    expect(within(items[1]).getByRole('img', { name: 'light rain' })).toBeInTheDocument();
  });

  it('DailyForecast lists days with min/max, condition and rain probability', () => {
    renderWithProviders(<DailyForecast days={bundle.daily} timezone={0} />);
    const [today, tomorrow] = screen.getAllByRole('listitem');
    expect(within(today).getByText('Today')).toBeInTheDocument();
    expect(within(today).getByText('Low 9, high 21')).toBeInTheDocument();
    expect(within(today).getByText(/40%/)).toBeInTheDocument();
    expect(within(tomorrow).getByText('Sun')).toBeInTheDocument();
    expect(within(tomorrow).getByText('Clear Sky')).toBeInTheDocument();
  });

  it('WeatherDetails shows humidity, wind, pressure, visibility and sun times', () => {
    renderWithProviders(<WeatherDetails weather={bundle.current} />);
    expect(screen.getByText('72%')).toBeInTheDocument();
    expect(screen.getByText(/18\.0 km\/h E/)).toBeInTheDocument();
    expect(screen.getByText('1012 hPa')).toBeInTheDocument();
    expect(screen.getByText('9.0 km')).toBeInTheDocument();
    expect(screen.getByText('04:00')).toBeInTheDocument();
    expect(screen.getByText('20:00')).toBeInTheDocument();
    expect(screen.queryByText(/UV index/)).not.toBeInTheDocument();
  });

  it('WeatherDetails shows the UV index when the API supplies it', () => {
    renderWithProviders(<WeatherDetails weather={{ ...bundle.current, uvIndex: 7.2 }} />);
    expect(screen.getByText('7 · High')).toBeInTheDocument();
  });

  it('LoadingSkeleton announces a loading status', () => {
    renderWithProviders(<LoadingSkeleton />);
    expect(screen.getByRole('status', { name: /loading weather/i })).toBeInTheDocument();
  });

  it('ErrorMessage shows the message and a retry button', async () => {
    const onRetry = vi.fn();
    const { user } = renderWithProviders(<ErrorMessage message="Boom" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Boom');
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('WeatherIcon picks an illustration from the icon code', () => {
    expect(iconKind('01d')).toBe('clear');
    expect(iconKind('04n')).toBe('clouds');
    expect(iconKind('11d')).toBe('thunder');
    expect(iconKind('13d')).toBe('snow');
    renderWithProviders(<WeatherIcon code="50d" label="mist" />);
    expect(screen.getByRole('img', { name: 'mist' })).toHaveAttribute('data-kind', 'mist');
  });
});
