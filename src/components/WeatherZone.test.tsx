import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { SearchResult, Units } from '../types';
import { WeatherZone } from './WeatherZone';

const sampleWeather = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  tempC: 21.3,
  code: 3,
};

function renderZone(
  result: SearchResult,
  options: { units?: Units; isSaved?: boolean; onSave?: (data: typeof sampleWeather) => void } = {},
) {
  return render(
    <WeatherZone
      result={result}
      units={options.units ?? 'metric'}
      isSaved={options.isSaved ?? false}
      onSave={options.onSave ?? vi.fn()}
    />,
  );
}

describe('WeatherZone states', () => {
  it('renders idle hint and loading output', () => {
    const { rerender } = renderZone({ status: 'idle' });
    expect(screen.getByText('Enter a city and press Search.')).toBeInTheDocument();

    rerender(
      <WeatherZone
        result={{ status: 'loading' }}
        units="metric"
        isSaved={false}
        onSave={vi.fn()}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });

  it('renders error alert', () => {
    renderZone({ status: 'error', message: 'City not found' });
    expect(screen.getByRole('alert')).toHaveTextContent('City not found');
  });
});

describe('WeatherZone save flow', () => {
  it('saves unsaved weather and disables button when saved', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const { rerender } = renderZone({ status: 'success', data: sampleWeather }, { onSave });

    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith(sampleWeather);

    rerender(
      <WeatherZone
        result={{ status: 'success', data: sampleWeather }}
        units="metric"
        isSaved
        onSave={onSave}
      />,
    );
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
  });
});
