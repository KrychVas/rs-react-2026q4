import type { CurrentWeather } from '../types';
import { makeLocationId, savedLocationsReducer } from './savedLocationsReducer';

const berlin: CurrentWeather = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  tempC: 20,
  code: 0,
};

describe('savedLocationsReducer add and remove', () => {
  it('adds a location, ignores duplicates by coordinates, updates units and removes', () => {
    const added = savedLocationsReducer([], {
      type: 'add',
      payload: { weather: berlin, units: 'metric' },
    });
    expect(added).toHaveLength(1);
    expect(added[0].id).toBe(makeLocationId(berlin.latitude, berlin.longitude));
    expect(
      savedLocationsReducer(added, {
        type: 'add',
        payload: { weather: berlin, units: 'imperial' },
      }),
    ).toBe(added);

    const id = added[0].id;
    const switched = savedLocationsReducer(added, { type: 'setUnits', id, units: 'imperial' });
    expect(switched[0].units).toBe('imperial');
    expect(savedLocationsReducer(switched, { type: 'remove', id })).toEqual([]);
  });
});

describe('savedLocationsReducer status transitions', () => {
  it('clears error on setLoading and setSuccess', () => {
    const initial = savedLocationsReducer([], {
      type: 'add',
      payload: { weather: berlin, units: 'metric' },
    });
    const id = initial[0].id;

    const errored = savedLocationsReducer(initial, { type: 'setError', id, error: 'Network fail' });
    const loading = savedLocationsReducer(errored, { type: 'setLoading', id });
    expect(loading[0].status).toBe('loading');
    expect(loading[0].error).toBeUndefined();

    const updated = savedLocationsReducer(loading, {
      type: 'setSuccess',
      id,
      weather: { tempC: 22, code: 1, fetchedAt: 123 },
    });
    expect(updated[0].status).toBe('success');
    expect(updated[0].error).toBeUndefined();
    expect(updated[0].weather?.tempC).toBe(22);
  });
});
