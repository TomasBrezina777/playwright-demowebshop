import { test, expect } from './fixtures';
import { BUILD_COMPUTER_PRODUCT_PATH } from './constants';

/**
 * Visual regression: product detail at different viewports.
 * First run (or after UI change): npx playwright test --update-snapshots
 */
test.describe('Visual @screenshot', () => {
  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== 'chromium', 'Single-engine snapshots (Chromium) for stable baselines');
  });

  test.describe('desktop viewport', () => {
    test.use({ viewport: { width: 1280, height: 720 } });

    test('Build your own computer — product detail', async ({ page }) => {
      await page.goto(BUILD_COMPUTER_PRODUCT_PATH);
      await expect(page.getByRole('heading', { name: /Build your own computer/i })).toBeVisible();

      const main = page.locator('.product-essential, .product-details-page').first();
      await expect(main).toHaveScreenshot('build-your-own-computer-desktop.png');
    });
  });

  test.describe('mobile viewport', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('Build your own computer — product detail (mobile)', async ({ page }) => {
      await page.goto(BUILD_COMPUTER_PRODUCT_PATH);
      await expect(page.getByRole('heading', { name: /Build your own computer/i })).toBeVisible();

      const main = page.locator('.product-essential, .product-details-page').first();
      await expect(main).toHaveScreenshot('build-your-own-computer-mobile.png');
    });
  });
});
