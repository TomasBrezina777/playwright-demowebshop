import { products } from '../../src/data/catalog';
import { expect, test } from '../../src/fixtures';

test.describe('Mobile layout', () => {
  test('category opens from the collapsed menu', async ({ header, page, categoryPage }) => {
    await header.goHome();
    await expect(page.locator('.top-menu')).toBeHidden();

    await page.locator('#mob-menu-button a').click();
    await page.locator('.mob-top-menu').getByRole('link', { name: 'Books' }).click();

    await expect(categoryPage.title).toHaveText('Books');
  });

  test(
    'product can be added to the cart',
    { tag: '@smoke' },
    async ({ productPage, header, cartPage }) => {
      await productPage.goto(products.book);
      await productPage.addToCart();
      await expect(header.cartCount).toHaveText('(1)');

      await cartPage.goto();
      await expect(cartPage.row(products.book.name)).toBeVisible();
    },
  );

  for (const path of ['/', '/books', products.laptop.path, '/login']) {
    test(`${path} fits the screen width`, async ({ page }) => {
      await page.goto(path);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
