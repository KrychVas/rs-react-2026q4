import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Units } from '../types';
import { SearchBar } from './SearchBar';

function renderBar(
  props: Partial<{
    city: string;
    units: Units;
    onCityChange: (city: string) => void;
    onUnitsChange: (units: Units) => void;
    onSubmit: () => void;
  }> = {},
) {
  return render(
    <SearchBar
      city={props.city ?? ''}
      units={props.units ?? 'metric'}
      onCityChange={props.onCityChange ?? vi.fn()}
      onUnitsChange={props.onUnitsChange ?? vi.fn()}
      onSubmit={props.onSubmit ?? vi.fn()}
    />,
  );
}

describe('SearchBar validation and input', () => {
  it('disables search button and ignores submit when city is empty or spaces', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderBar({ city: '   ', onSubmit });

    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
    await user.type(screen.getByLabelText('City'), '{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('calls onCityChange when typing into the city input', async () => {
    const user = userEvent.setup();
    const onCityChange = vi.fn();
    renderBar({ onCityChange });

    await user.type(screen.getByLabelText('City'), 'Kyiv');
    expect(onCityChange).toHaveBeenCalledTimes(4);
    expect(onCityChange).toHaveBeenNthCalledWith(1, 'K');
    expect(onCityChange).toHaveBeenNthCalledWith(4, 'v');
  });
});

describe('SearchBar actions', () => {
  it('calls onSubmit and notifies about unit changes', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onUnitsChange = vi.fn();
    renderBar({ city: 'Berlin', onUnitsChange, onSubmit });

    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);

    await user.selectOptions(screen.getByLabelText('Units'), 'imperial');
    expect(onUnitsChange).toHaveBeenCalledWith('imperial');
  });
});
