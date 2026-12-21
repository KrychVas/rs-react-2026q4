import { renderHook, waitFor } from '@testing-library/react';
import { fetchWeatherAt } from '../api/weather';
import type { SavedLocationsAction } from '../state/savedLocationsReducer';
import type { SavedLocation } from '../types';
import { useLocationRefetch } from './useLocationRefetch';

vi.mock('../api/weather', () => ({
  NETWORK_ERROR: 'Network error',
  fetchWeatherAt: vi.fn(),
}));

const baseLocation: SavedLocation = {
  id: '52.5200:13.4100',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric',
  status: 'loading',
};

describe('useLocationRefetch', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('fetches loading locations and dispatches setSuccess', async () => {
    vi.mocked(fetchWeatherAt).mockResolvedValueOnce({ tempC: 18, code: 1 });
    const dispatch = vi.fn<(action: SavedLocationsAction) => void>();

    renderHook(() => useLocationRefetch([baseLocation], dispatch));

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'setSuccess',
          id: baseLocation.id,
          weather: expect.objectContaining({ tempC: 18, code: 1 }),
        }),
      );
    });
  });

  it('skips locations that are not in loading state', () => {
    const dispatch = vi.fn<(action: SavedLocationsAction) => void>();
    const idleLoc: SavedLocation = { ...baseLocation, status: 'idle' };

    renderHook(() => useLocationRefetch([idleLoc], dispatch));

    expect(fetchWeatherAt).not.toHaveBeenCalled();
    expect(dispatch).not.toHaveBeenCalled();
  });
});
