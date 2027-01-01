import { products } from '../../src/data/catalog';
import { expect, test } from '../../src/fixtures';

test.describe('Wishlist', () => {
  test('product is added from its detail page', async ({
    productPage,
    notification,
    header,
    wishlistPage,
  }) => {
    await productPage.goto(products.smartphone);
    await productPage.addToWishlistButton.click();

    await expect(notification.success).toHaveText('The product has been added to your wishlist');
    await expect(header.wishlistCount).toHaveText('(1)');
    await wishlistPage.goto();
    await expect(wishlistPage.row(products.smartphone.name)).toBeVisible();
  });

  test('product moves from the wishlist to the cart', async ({
    sessionApi,
    wishlistPage,
    cartPage,
    header,
  }) => {
    await sessionApi.seed(products.smartphone, 1, 'wishlist');
    await wishlistPage.goto();
    await wishlistPage.moveToCart(products.smartphone.name);

    await expect(cartPage.row(products.smartphone.name)).toBeVisible();
    await expect(header.wishlistCount).toHaveText('(0)');
  });

  test('product can be removed', async ({ sessionApi, wishlistPage }) => {
    await sessionApi.seed(products.smartphone, 1, 'wishlist');
    await wishlistPage.goto();
    await wishlistPage.remove(products.smartphone.name);

    await expect(wishlistPage.content).toHaveText('The wishlist is empty!');
  });
});

test.describe('Product comparison', () => {
  test('compares two products and clears the list', async ({ productPage, comparePage }) => {
    for (const product of [products.laptop, products.smartphone]) {
      await productPage.goto(product);
      await productPage.addToCompareList();
    }
    await expect(comparePage.productNames).toHaveCount(2);
    await expect(comparePage.productNames.filter({ hasText: products.laptop.name })).toBeVisible();

    await comparePage.clear();

    await expect(comparePage.body).toHaveText('You have no items to compare.');
  });
});
