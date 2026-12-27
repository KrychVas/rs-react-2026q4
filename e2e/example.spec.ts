import { expect, test } from '@playwright/test';

const MOCK_PRODUCTS = [
  {
    id: 1,
    title: 'Ceramic Mug',
    price: 15,
    description: 'Handcrafted stoneware mug.',
    category: 'kitchen',
    image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"/>',
  },
  {
    id: 2,
    title: 'Wool Beanie',
    price: 30,
    description: 'Warm winter beanie.',
    category: 'apparel',
    image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"/>',
  },
];

test.beforeEach(async ({ page }) => {
  await page.route('https://fakestoreapi.com/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_PRODUCTS),
    });
  });
});

test('adds products and persists cart across navigation and reload', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /mini-shop catalog/iu })).toBeVisible();
  await expect(page.getByText('Ceramic Mug')).toBeVisible();

  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  await expect(page.getByRole('link', { name: 'Cart (1)' })).toBeVisible();
  await expect(page.getByLabel('Cart summary')).toContainText('$15.00');

  await page.getByRole('link', { name: 'Wool Beanie' }).first().click();
  await expect(page.getByRole('heading', { name: 'Wool Beanie' })).toBeVisible();
  await expect(page.getByLabel('Cart summary')).toContainText('$15.00');

  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('link', { name: 'Cart (2)' })).toBeVisible();

  await page.getByRole('link', { name: 'View cart' }).click();
  await expect(page.getByText('Total: $45.00')).toBeVisible();

  await page.reload();
  await expect(page.getByText('Ceramic Mug')).toBeVisible();
  await expect(page.getByText('Wool Beanie')).toBeVisible();
  await expect(page.getByText('Total: $45.00')).toBeVisible();
});

test('updates quantities, removes item at zero, and clears cart', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Ceramic Mug')).toBeVisible();

  const addButtons = page.getByRole('button', { name: 'Add to cart' });
  await addButtons.nth(0).click();
  await addButtons.nth(1).click();

  await page.getByRole('link', { name: 'View cart' }).click();
  await expect(page.getByText('Total: $45.00')).toBeVisible();

  await page.getByRole('button', { name: 'Increase quantity of Ceramic Mug' }).click();
  await expect(page.getByLabel('Quantity of Ceramic Mug', { exact: true })).toHaveText('2');
  await expect(page.getByText('Total: $60.00')).toBeVisible();

  const decreaseMug = page.getByRole('button', { name: 'Decrease quantity of Ceramic Mug' });
  await decreaseMug.click();
  await decreaseMug.click();
  await expect(page.getByText('Ceramic Mug')).toBeHidden();
  await expect(page.getByText('Total: $30.00')).toBeVisible();

  await page.getByRole('button', { name: 'Clear cart' }).click();
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cart (0)' })).toBeVisible();
});

test('toggles light/dark theme and persists selection across reload', async ({ page }) => {
  await page.goto('/');

  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: /switch to dark theme/iu }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('button', { name: /switch to light theme/iu }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
});
