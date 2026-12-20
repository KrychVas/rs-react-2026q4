import { useCallback, useReducer } from 'react';
import { isRecord } from '../lib/isRecord';
import { savedLocationsReducer } from '../state/savedLocationsReducer';
import type { CurrentWeather, SavedLocation, Status, Units, Weather } from '../types';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'weather-dashboard:saved-locations:v1';

function isUnits(value: unknown): value is Units {
  return value === 'metric' || value === 'imperial';
}

function isStatus(value: unknown): value is Status {
  return value === 'idle' || value === 'loading' || value === 'success' || value === 'error';
}

function parseWeather(raw: unknown): Weather | undefined {
  if (!isRecord(raw)) return undefined;
  if (
    typeof raw.tempC !== 'number' ||
    typeof raw.code !== 'number' ||
    typeof raw.fetchedAt !== 'number'
  ) {
    return undefined;
  }
  return { tempC: raw.tempC, code: raw.code, fetchedAt: raw.fetchedAt };
}

function parseSavedLocations(raw: unknown): SavedLocation[] | undefined {
  if (!Array.isArray(raw)) return undefined;

  const result: SavedLocation[] = [];
  for (const item of raw) {
    if (!isRecord(item)) return undefined;
    if (
      typeof item.id !== 'string' ||
      typeof item.name !== 'string' ||
      typeof item.latitude !== 'number' ||
      typeof item.longitude !== 'number' ||
      !isUnits(item.units) ||
      !isStatus(item.status)
    ) {
      return undefined;
    }

    const normalizedStatus: Status = item.status === 'loading' ? 'idle' : item.status;
    result.push({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      units: item.units,
      status: normalizedStatus,
      weather: parseWeather(item.weather),
      error: typeof item.error === 'string' ? item.error : undefined,
    });
  }
  return result;
}

export function useSavedLocations() {
  const [persisted, setPersisted] = useLocalStorage<SavedLocation[]>(
    STORAGE_KEY,
    [],
    parseSavedLocations,
  );
  const [locations, dispatch] = useReducer(savedLocationsReducer, persisted);

  const dispatchAndPersist = useCallback(
    (action: Parameters<typeof savedLocationsReducer>[1]) => {
      dispatch(action);
      setPersisted((prev) => savedLocationsReducer(prev, action));
    },
    [setPersisted],
  );

  const addLocation = useCallback(
    (weather: CurrentWeather, units: Units) => {
      dispatchAndPersist({ type: 'add', payload: { weather, units } });
    },
    [dispatchAndPersist],
  );

  const removeLocation = useCallback(
    (id: string) => {
      dispatchAndPersist({ type: 'remove', id });
    },
    [dispatchAndPersist],
  );

  const setLocationUnits = useCallback(
    (id: string, units: Units) => {
      dispatchAndPersist({ type: 'setUnits', id, units });
    },
    [dispatchAndPersist],
  );

  return {
    locations,
    dispatch: dispatchAndPersist,
    addLocation,
    removeLocation,
    setLocationUnits,
  };
}
