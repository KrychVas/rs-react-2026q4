import type { Character, CharactersResponse } from '../types/character';

const API_BASE_URL = 'https://rickandmortyapi.com/api/character';

const EMPTY_RESPONSE: CharactersResponse = {
  info: {
    count: 0,
    pages: 0,
    next: null,
    prev: null,
  },
  results: [],
};

export interface FetchCharactersParams {
  page: number;
  search?: string;
  signal?: AbortSignal;
}

export async function fetchCharacters({
  page,
  search = '',
  signal,
}: FetchCharactersParams): Promise<CharactersResponse> {
  const url = new URL(API_BASE_URL);
  url.searchParams.set('page', String(page));

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    url.searchParams.set('name', trimmedSearch);
  }

  const response = await fetch(url.toString(), { signal });

  if (response.status === 404) {
    return EMPTY_RESPONSE;
  }

  if (!response.ok) {
    throw new Response('Failed to load characters', {
      status: response.status,
      statusText: response.statusText,
    });
  }

  const data: CharactersResponse = await response.json();
  return data;
}

export async function fetchCharacterById(id: string, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(id)}`, { signal });

  if (response.status === 404) {
    throw new Response('Character not found', {
      status: 404,
      statusText: 'Not Found',
    });
  }

  if (!response.ok) {
    throw new Response('Failed to load character details', {
      status: response.status,
      statusText: response.statusText,
    });
  }

  const data: Character = await response.json();
  return data;
}
