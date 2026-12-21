import { expect, test } from '@playwright/test';

const RICK = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"/>',
  origin: { name: 'Earth (C-137)', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  episode: ['ep-1', 'ep-2'],
};

const MORTY = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"/>',
  origin: { name: 'unknown', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  episode: ['ep-1'],
};

test.beforeEach(async ({ page }) => {
  await page.route('https://rickandmortyapi.com/api/character**', async (route) => {
    const url = new URL(route.request().url());

    if (url.pathname.endsWith('/character/1')) {
      await route.fulfill({ json: RICK });
      return;
    }

    const name = url.searchParams.get('name') ?? '';
    const pageParam = url.searchParams.get('page') ?? '1';

    if (name.toLowerCase() === 'zzzz') {
      await route.fulfill({ status: 404, json: { error: 'There is nothing here' } });
      return;
    }

    if (name.toLowerCase() === 'rick') {
      await route.fulfill({
        json: { info: { count: 1, pages: 1, next: null, prev: null }, results: [RICK] },
      });
      return;
    }

    if (pageParam === '2') {
      await route.fulfill({
        json: { info: { count: 2, pages: 2, next: null, prev: 'page=1' }, results: [MORTY] },
      });
      return;
    }

    await route.fulfill({
      json: { info: { count: 2, pages: 2, next: 'page=2', prev: null }, results: [RICK] },
    });
  });
});

test('paginates to page 2 and navigates back to page 1', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\?page=1$/u);
  await expect(page.getByRole('heading', { name: /character catalog/iu })).toBeVisible();
  await expect(page.getByText('Rick Sanchez')).toBeVisible();

  await page.getByRole('button', { name: /next/iu }).click();
  await expect(page).toHaveURL(/\?page=2$/u);
  await expect(page.getByText('Morty Smith')).toBeVisible();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});

test('searches characters, resets page to 1, and handles empty results', async ({ page }) => {
  await page.goto('/?page=2');
  await expect(page.getByText('Morty Smith')).toBeVisible();

  const searchInput = page.getByRole('searchbox', { name: /search characters/iu });
  await searchInput.fill('rick');
  await page.getByRole('button', { name: /search/iu }).click();

  await expect(page).toHaveURL(/\?page=1&search=rick$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();

  await searchInput.fill('zzzz');
  await page.getByRole('button', { name: /search/iu }).click();
  await expect(page).toHaveURL(/\?page=1&search=zzzz$/u);
  await expect(page.getByText('No characters found.')).toBeVisible();
});

test('opens and closes character detail view while preserving query params', async ({ page }) => {
  await page.goto('/?page=1&search=rick');
  await page.getByRole('link', { name: /rick sanchez/iu }).click();

  await expect(page).toHaveURL(/\/character\/1\?page=1&search=rick$/u);
  const detailPane = page.getByRole('complementary', { name: /character details/iu });
  await expect(detailPane).toBeVisible();
  await expect(detailPane.getByText('Earth (C-137)')).toBeVisible();

  await detailPane.getByRole('link', { name: /close/iu }).click();
  await expect(page).toHaveURL(/\/\?page=1&search=rick$/u);
  await expect(detailPane).toBeHidden();
});

test('shows 404 page on unknown routes and navigates back to catalog', async ({ page }) => {
  await page.goto('/this-route-does-not-exist');
  await expect(page.getByRole('heading', { name: /404 — page not found/iu })).toBeVisible();

  await page.getByRole('link', { name: /back to catalog/iu }).click();
  await expect(page).toHaveURL(/\?page=1$/u);
  await expect(page.getByRole('heading', { name: /character catalog/iu })).toBeVisible();
});
