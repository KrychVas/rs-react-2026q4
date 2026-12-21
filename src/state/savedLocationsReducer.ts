import type { CurrentWeather, SavedLocation, Units, Weather } from '../types';

export type SavedLocationsAction =
  | { type: 'add'; payload: { weather: CurrentWeather; units: Units } }
  | { type: 'remove'; id: string }
  | { type: 'setUnits'; id: string; units: Units }
  | { type: 'setLoading'; id: string }
  | { type: 'setSuccess'; id: string; weather: Weather }
  | { type: 'setError'; id: string; error: string }
  | { type: 'replaceAll'; locations: SavedLocation[] };

export function makeLocationId(latitude: number, longitude: number): string {
  return `${latitude.toFixed(4)}:${longitude.toFixed(4)}`;
}

function createLocation(weather: CurrentWeather, units: Units): SavedLocation {
  return {
    id: makeLocationId(weather.latitude, weather.longitude),
    name: weather.name,
    latitude: weather.latitude,
    longitude: weather.longitude,
    units,
    status: 'success',
    weather: { tempC: weather.tempC, code: weather.code, fetchedAt: Date.now() },
  };
}

function updateItem(
  state: SavedLocation[],
  id: string,
  updater: (item: SavedLocation) => SavedLocation,
): SavedLocation[] {
  return state.map((item) => (item.id === id ? updater(item) : item));
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add': {
      const next = createLocation(action.payload.weather, action.payload.units);
      return state.some((item) => item.id === next.id) ? state : [next, ...state];
    }
    case 'remove':
      return state.filter((item) => item.id !== action.id);
    case 'setUnits':
      return updateItem(state, action.id, (item) => ({ ...item, units: action.units }));
    case 'setLoading':
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'loading',
        error: undefined,
      }));
    case 'setSuccess':
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'success',
        weather: action.weather,
        error: undefined,
      }));
    case 'setError':
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'error',
        error: action.error,
      }));
    case 'replaceAll':
      return action.locations;
  }
}
