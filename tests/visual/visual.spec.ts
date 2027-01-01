import { products } from '../../src/data/catalog';
import { expect, test } from '../../src/fixtures';

test.describe('Visual regression', { tag: '@visual' }, () => {
  for (const { device, viewport } of [
    { device: 'desktop', viewport: { width: 1280, height: 720 } },
    { device: 'mobile', viewport: { width: 390, height: 844 } },
  ]) {
    test.describe(device, () => {
      test.use({ viewport });

      test('product detail', async ({ productPage, page }) => {
        await productPage.goto(products.configurableComputer);
        await page.waitForLoadState('load');

        await expect(productPage.details).toHaveScreenshot(`product-detail-${device}.png`, {
          // Review count and rating change with every visitor.
          mask: [page.locator('.product-reviews-overview')],
        });
      });

      test('login form', async ({ loginPage, page }) => {
        await loginPage.goto();
        await page.waitForLoadState('load');

        await expect(page.locator('.returning-wrapper')).toHaveScreenshot(`login-${device}.png`);
      });
    });
  }
});
