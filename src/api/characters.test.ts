import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Character, CharactersResponse } from '../types/character';
import { fetchCharacterById, fetchCharacters } from './characters';

const SAMPLE_CHARACTER: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  origin: { name: 'Earth (C-137)', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  episode: ['https://rickandmortyapi.com/api/episode/1'],
};

const SAMPLE_RESPONSE: CharactersResponse = {
  info: { count: 1, pages: 2, next: 'page=2', prev: null },
  results: [SAMPLE_CHARACTER],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchCharacters', () => {
  it('fetches paginated characters with search and forwards AbortSignal', async () => {
    const controller = new AbortController();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(SAMPLE_RESPONSE), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const result = await fetchCharacters({
      page: 2,
      search: '  rick  ',
      signal: controller.signal,
    });

    expect(result).toEqual(SAMPLE_RESPONSE);
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=2&name=rick',
      { signal: controller.signal },
    );
  });

  it('returns an empty CharactersResponse when fetchCharacters gets 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));

    const result = await fetchCharacters({ page: 1, search: 'unknown-name' });

    expect(result).toEqual({
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    });
  });

  it('throws a Response when fetchCharacters gets a server error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { status: 500, statusText: 'Internal Server Error' }),
    );

    await expect(fetchCharacters({ page: 1 })).rejects.toMatchObject({
      status: 500,
    });
  });
});

describe('fetchCharacterById', () => {
  it('fetches a single character by id and forwards AbortSignal', async () => {
    const controller = new AbortController();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(SAMPLE_CHARACTER), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const result = await fetchCharacterById('1', controller.signal);

    expect(result).toEqual(SAMPLE_CHARACTER);
    expect(fetchSpy).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/1', {
      signal: controller.signal,
    });
  });

  it('throws a 404 Response when fetchCharacterById gets 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));

    await expect(fetchCharacterById('999')).rejects.toMatchObject({
      status: 404,
    });
  });

  it('throws a Response when fetchCharacterById gets a server error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { status: 503, statusText: 'Service Unavailable' }),
    );

    await expect(fetchCharacterById('1')).rejects.toMatchObject({
      status: 503,
    });
  });
});
