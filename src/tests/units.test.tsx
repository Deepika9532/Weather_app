import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CurrentWeatherCard, Header } from '../components';
import { bundle } from './fixtures';
import { renderWithProviders } from './testUtils';

const Harness = () => (
  <>
    <Header />
    <CurrentWeatherCard weather={bundle.current} isFavorite={false} onToggleFavorite={() => {}} />
  </>
);

describe('Celsius / Fahrenheit switching', () => {
  it('defaults to Celsius', () => {
    renderWithProviders(<Harness />);
    expect(screen.getByRole('button', { name: '°C' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('current-temp')).toHaveTextContent('20°');
  });

  it('switches every temperature to Fahrenheit and back', async () => {
    const { user } = renderWithProviders(<Harness />);
    await user.click(screen.getByRole('button', { name: '°F' }));
    expect(screen.getByTestId('current-temp')).toHaveTextContent('68°');
    expect(screen.getByTestId('feels-like')).toHaveTextContent('65°');
    expect(screen.getByTestId('temp-max')).toHaveTextContent('77°');
    await user.click(screen.getByRole('button', { name: '°C' }));
    expect(screen.getByTestId('current-temp')).toHaveTextContent('20°');
  });

  it('remembers the chosen unit across sessions', async () => {
    const { user, unmount } = renderWithProviders(<Harness />);
    await user.click(screen.getByRole('button', { name: '°F' }));
    unmount();
    renderWithProviders(<Harness />);
    expect(screen.getByTestId('current-temp')).toHaveTextContent('68°');
  });

  it('toggles light and dark theme', async () => {
    localStorage.setItem('weatherapp:theme', JSON.stringify('dark'));
    const { user } = renderWithProviders(<Harness />);
    expect(document.documentElement.dataset.theme).toBe('dark');
    await user.click(screen.getByRole('button', { name: /switch to light theme/i }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});
