import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from './router';
import type { CharactersResponse } from './types/character';

const MOCK_CHARACTERS_RESPONSE: CharactersResponse = {
  info: {
    count: 1,
    pages: 1,
    next: null,
    prev: null,
  },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      gender: 'Male',
      image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
      origin: { name: 'Earth (C-137)', url: '' },
      location: { name: 'Citadel of Ricks', url: '' },
      episode: ['https://rickandmortyapi.com/api/episode/1'],
    },
  ],
};

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the catalog heading and loaded characters', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(MOCK_CHARACTERS_RESPONSE), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const memoryRouter = createMemoryRouter(routes, {
      initialEntries: ['/?page=1'],
    });

    render(<RouterProvider router={memoryRouter} />);

    expect(await screen.findByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });
});
