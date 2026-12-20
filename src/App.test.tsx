import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: () => Promise.resolve(body),
  } as Response;
}

function mockWeatherFetch(): void {
  vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = String(input);
    if (url.includes('geocoding')) {
      return Promise.resolve(
        jsonResponse({
          results: [{ name: 'Berlin', latitude: 52.52, longitude: 13.41, country: 'Germany' }],
        }),
      );
    }
    return Promise.resolve(
      jsonResponse({
        current: { temperature_2m: 20, weather_code: 0 },
      }),
    );
  });
}

function seedSavedBerlin(): void {
  window.localStorage.setItem(
    'weather-dashboard:locations',
    JSON.stringify([
      {
        id: '52.52,13.41',
        name: 'Berlin',
        latitude: 52.52,
        longitude: 13.41,
        units: 'metric',
        status: 'idle',
      },
    ]),
  );
}

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('searches, saves, changes units, refetches and removes a location', async () => {
    const user = userEvent.setup();
    mockWeatherFetch();

    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText(/berlin/iu)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /save/iu }));

    const savedSection = screen.getByRole('region', { name: 'Saved locations' });
    const unitsSelect = within(savedSection).getByLabelText(/units/iu);
    await user.selectOptions(unitsSelect, 'imperial');
    expect(unitsSelect).toHaveValue('imperial');

    await user.click(within(savedSection).getByRole('button', { name: /refetch/iu }));
    await user.click(within(savedSection).getByRole('button', { name: /remove/iu }));

    expect(within(savedSection).getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('loads saved locations, handles fetch error and recovers from render crash', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    seedSavedBerlin();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({}, false, 500));

    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Nowhere');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Simulate crash' }));
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument();
  });
});
