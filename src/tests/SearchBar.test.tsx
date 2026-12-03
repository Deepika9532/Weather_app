import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from '../components';
import { london, paris } from './fixtures';
import { defaultHandler, mockFetch, renderWithProviders } from './testUtils';

const setup = (overrides: Partial<Parameters<typeof SearchBar>[0]> = {}) => {
  const props = {
    onSelectCity: vi.fn(),
    onSearchText: vi.fn(),
    onUseLocation: vi.fn(),
    onClearRecent: vi.fn(),
    recent: [],
    ...overrides,
  };
  return { props, ...renderWithProviders(<SearchBar {...props} />) };
};

describe('city search', () => {
  it('shows suggestions while typing and selects one', async () => {
    mockFetch(defaultHandler);
    const { user, props } = setup();
    await user.type(screen.getByRole('combobox'), 'Lon');
    const option = await screen.findByRole('option', { name: /London, England, GB/ });
    await user.click(option);
    expect(props.onSelectCity).toHaveBeenCalledWith(expect.objectContaining({ name: 'London' }));
    expect(screen.getByRole('combobox')).toHaveValue('');
  });

  it('supports keyboard navigation of suggestions', async () => {
    mockFetch(defaultHandler);
    const { user, props } = setup();
    await user.type(screen.getByRole('combobox'), 'Par');
    await screen.findByRole('option', { name: /Paris/ });
    await user.keyboard('{ArrowDown}{Enter}');
    expect(props.onSelectCity).toHaveBeenCalledWith(expect.objectContaining({ name: 'Paris' }));
  });

  it('submits free text when no suggestion is highlighted', async () => {
    mockFetch(() => ({ body: [] }));
    const { user, props } = setup();
    await user.type(screen.getByRole('combobox'), 'Nowhereville{Enter}');
    expect(props.onSearchText).toHaveBeenCalledWith('Nowhereville');
  });

  it('debounces suggestion requests', async () => {
    const fetch = mockFetch(defaultHandler);
    const { user } = setup();
    await user.type(screen.getByRole('combobox'), 'London');
    await screen.findByRole('option', { name: /London/ });
    expect(fetch.mock.calls.length).toBeLessThanOrEqual(2);
  });

  it('disables Search for empty input', () => {
    setup();
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
  });

  it('shows no suggestions when the API fails', async () => {
    mockFetch(() => 'network-error');
    const { user } = setup();
    await user.type(screen.getByRole('combobox'), 'Lon');
    await waitFor(() => expect(screen.queryByRole('progressbar')).not.toBeInTheDocument());
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('shows recent searches on focus and lets the user clear them', async () => {
    const { user, props } = setup({ recent: [paris, london] });
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox', { name: 'Recent searches' })).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(props.onClearRecent).toHaveBeenCalled();
  });

  it('triggers the current-location lookup', async () => {
    const { user, props } = setup();
    await user.click(screen.getByRole('button', { name: /use my current location/i }));
    expect(props.onUseLocation).toHaveBeenCalled();
  });
});
