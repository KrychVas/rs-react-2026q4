import { useEffect, useState } from 'react';
import { NETWORK_ERROR, fetchWeather } from '../api/weather';
import type { SearchRequest, SearchResult } from '../types';

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

interface RequestState {
  key: string | null;
  outcome: Exclude<SearchResult, { status: 'loading' }>;
}

function getRequestKey(request: SearchRequest | null): string | null {
  if (request === null) return null;
  return `${request.city.trim().toLowerCase()}:${request.units}`;
}

export function useWeather(request: SearchRequest | null): SearchResult {
  const requestKey = getRequestKey(request);
  const [state, setState] = useState<RequestState>({
    key: null,
    outcome: { status: 'idle' },
  });

  useEffect(() => {
    if (request === null || requestKey === null) return;

    const controller = new AbortController();

    fetchWeather(request.city, request.units, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({ key: requestKey, outcome: { status: 'success', data } });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || isAbortError(error)) return;
        const message = error instanceof Error ? error.message : NETWORK_ERROR;
        setState({ key: requestKey, outcome: { status: 'error', message } });
      });

    return () => {
      controller.abort();
    };
  }, [request, requestKey]);

  if (requestKey === null) return { status: 'idle' };
  if (state.key !== requestKey) return { status: 'loading' };
  return state.outcome;
}
