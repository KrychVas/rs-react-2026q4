import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from './router';
import type { Character, CharactersResponse } from './types/character';

const RICK: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  origin: { name: 'Earth (C-137)', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  episode: [
    'https://rickandmortyapi.com/api/episode/1',
    'https://rickandmortyapi.com/api/episode/2',
  ],
};

const MORTY: Character = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
  origin: { name: 'unknown', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  episode: ['https://rickandmortyapi.com/api/episode/1'],
};

const PAGE_1_RESPONSE: CharactersResponse = {
  info: { count: 2, pages: 2, next: 'page=2', prev: null },
  results: [RICK],
};

const PAGE_2_RESPONSE: CharactersResponse = {
  info: { count: 2, pages: 2, next: null, prev: 'page=1' },
  results: [MORTY],
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function mockCatalogFetch() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = String(input);
    if (url.includes('/character/1')) {
      return Promise.resolve(jsonResponse(RICK));
    }
    if (url.includes('/character/999')) {
      return Promise.resolve(new Response(null, { status: 404, statusText: 'Not Found' }));
    }
    if (url.includes('name=zzzz')) {
      return Promise.resolve(new Response(null, { status: 404, statusText: 'Not Found' }));
    }
    if (url.includes('page=2')) {
      return Promise.resolve(jsonResponse(PAGE_2_RESPONSE));
    }
    return Promise.resolve(jsonResponse(PAGE_1_RESPONSE));
  });
}

function renderAt(initialEntry: string) {
  const memoryRouter = createMemoryRouter(routes, {
    initialEntries: [initialEntry],
  });
  render(<RouterProvider router={memoryRouter} />);
  return memoryRouter;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Catalog list, pagination, and search', () => {
  it('redirects / to /?page=1 and renders loaded characters', async () => {
    mockCatalogFetch();
    const memoryRouter = renderAt('/');

    expect(await screen.findByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(memoryRouter.state.location.search).toBe('?page=1');
  });

  it('paginates to page 2 and resets to page 1 on search and clear', async () => {
    const user = userEvent.setup();
    mockCatalogFetch();
    const memoryRouter = renderAt('/?page=1');

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /next/iu }));
    expect(await screen.findByText('Morty Smith')).toBeInTheDocument();
    expect(memoryRouter.state.location.search).toBe('?page=2');

    const input = screen.getByRole('searchbox', { name: /search characters/iu });
    await user.type(input, 'zzzz');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    expect(await screen.findByText('No characters found.')).toBeInTheDocument();
    expect(memoryRouter.state.location.search).toBe('?page=1&search=zzzz');

    await user.click(screen.getByRole('button', { name: /clear/iu }));
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(memoryRouter.state.location.search).toBe('?page=1');
  });
});

describe('Detail view, errors, About, and 404', () => {
  it('opens and closes character details while preserving query params', async () => {
    const user = userEvent.setup();
    mockCatalogFetch();
    const memoryRouter = renderAt('/?page=1&search=rick');

    const rickLink = await screen.findByRole('link', { name: /rick sanchez/iu });
    await user.click(rickLink);

    const detailPane = await screen.findByRole('complementary', { name: /character details/iu });
    expect(detailPane).toBeInTheDocument();
    expect(screen.getByText('Earth (C-137)')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(memoryRouter.state.location.pathname).toBe('/character/1');
    expect(memoryRouter.state.location.search).toBe('?page=1&search=rick');

    await user.click(screen.getByRole('link', { name: /close/iu }));
    expect(screen.queryByRole('complementary', { name: /character details/iu })).toBeNull();
    expect(memoryRouter.state.location.pathname).toBe('/');
    expect(memoryRouter.state.location.search).toBe('?page=1&search=rick');
  });

  it('renders detail error pane for missing or non-numeric character id', async () => {
    mockCatalogFetch();
    renderAt('/character/999?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent('Character not found');
    expect(screen.getByRole('link', { name: /close/iu })).toHaveAttribute('href', '/?page=1');

    cleanup();
    renderAt('/character/abc?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent('Character not found');
  });

  it('renders root RouteError when catalog fetch fails with 500', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { status: 500, statusText: 'Internal Server Error' }),
    );
    renderAt('/?page=1');

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load characters');
    expect(screen.getByRole('link', { name: /back to catalog/iu })).toBeInTheDocument();
  });
});

describe('About and 404 routes', () => {
  it('renders AboutPage and NotFoundPage for /about and unknown routes', async () => {
    renderAt('/about');
    expect(await screen.findByRole('heading', { name: /about/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /rs school react course/iu })).toBeInTheDocument();

    renderAt('/some-nonexistent-page');
    expect(
      await screen.findByRole('heading', { name: /404 — page not found/iu }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to catalog/iu })).toBeInTheDocument();
  });
});
