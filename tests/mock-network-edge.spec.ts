import { test, expect } from './fixtures';
import { BUILD_COMPUTER_PRODUCT_PATH } from './constants';

/**
 * Network mocking: simulate backend failure on add-to-cart AJAX.
 * Demo shop may not show a friendly English error string; we assert no false success + page still usable.
 */
test.describe('Mock @network @edge-case', () => {
  test('add-to-cart AJAX returns 500 — no success toast, product page still intact', async ({
    page,
    productPage,
  }) => {
    await page.route(/addproducttocart/i, async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'text/plain',
        body: 'Internal Server Error (mock)',
      });
    });

    await page.goto(BUILD_COMPUTER_PRODUCT_PATH);
    await expect(page.getByRole('heading', { name: /Build your own computer/i })).toBeVisible();

    await productPage.addToCart();

    await expect(page.locator('.bar-notification.success')).toBeHidden({ timeout: 15_000 });

    await expect(page.getByRole('heading', { name: /Build your own computer/i })).toBeVisible();
    await expect(page.locator('.add-to-cart').getByRole('button', { name: 'Add to cart' })).toBeVisible();
  });

  test('blocked product images — layout and title still render', async ({ page }) => {
    await page.route('**/*', (route) => {
      const type = route.request().resourceType();
      if (type === 'image') {
        return route.abort();
      }
      return route.continue();
    });

    await page.goto(BUILD_COMPUTER_PRODUCT_PATH);
    await expect(page.getByRole('heading', { name: /Build your own computer/i })).toBeVisible();
    await expect(page.locator('.product-essential, .product-details-page').first()).toBeVisible();
  });
});
