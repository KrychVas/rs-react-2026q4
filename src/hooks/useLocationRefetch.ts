import { useEffect, useRef } from 'react';
import { NETWORK_ERROR, fetchWeatherAt } from '../api/weather';
import type { SavedLocationsAction } from '../state/savedLocationsReducer';
import type { SavedLocation } from '../types';

function runLocationRefetch(
  loc: SavedLocation,
  controllers: Map<string, AbortController>,
  dispatch: (action: SavedLocationsAction) => void,
) {
  const controller = new AbortController();
  controllers.set(loc.id, controller);

  fetchWeatherAt({ latitude: loc.latitude, longitude: loc.longitude }, loc.units, controller.signal)
    .then((conditions) => {
      if (controller.signal.aborted) return;
      dispatch({
        type: 'setSuccess',
        id: loc.id,
        weather: { ...conditions, fetchedAt: Date.now() },
      });
    })
    .catch((error: unknown) => {
      if (controller.signal.aborted) return;
      if (error instanceof DOMException && error.name === 'AbortError') return;
      const message = error instanceof Error ? error.message : NETWORK_ERROR;
      dispatch({ type: 'setError', id: loc.id, error: message });
    })
    .finally(() => {
      if (controllers.get(loc.id) === controller) {
        controllers.delete(loc.id);
      }
    });
}

export function useLocationRefetch(
  locations: SavedLocation[],
  dispatch: (action: SavedLocationsAction) => void,
) {
  const controllersRef = useRef(new Map<string, AbortController>());

  useEffect(() => {
    const controllers = controllersRef.current;
    const activeIds = new Set(locations.map((loc) => loc.id));

    for (const [id, controller] of controllers.entries()) {
      if (!activeIds.has(id)) {
        controller.abort();
        controllers.delete(id);
      }
    }

    for (const loc of locations) {
      if (loc.status !== 'loading' || controllers.has(loc.id)) continue;
      runLocationRefetch(loc, controllers, dispatch);
    }
  }, [locations, dispatch]);

  useEffect(() => {
    const controllers = controllersRef.current;
    return () => {
      for (const controller of controllers.values()) {
        controller.abort();
      }
      controllers.clear();
    };
  }, []);
}
