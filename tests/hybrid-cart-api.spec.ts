import { test, expect } from './fixtures';
import { LAPTOP_PRODUCT_ID, LAPTOP_NAME, LAPTOP_PRICE_SNIPPET } from './constants';

/**
 * Hybrid: seed cart via HTTP (same session as page after goto), then assert in UI.
 * nopCommerce pattern: /addproducttocart/catalog/{productId}/{shoppingCartTypeId}/{quantity}
 * shoppingCartTypeId 1 = cart; quantity as needed.
 */
test.describe('Hybrid @api @cart', () => {
  test('add product via request then verify cart UI and price', async ({ page, cartPage }) => {
    await page.goto('/');

    const addUrl = `/addproducttocart/catalog/${LAPTOP_PRODUCT_ID}/1/1`;
    let response = await page.request.post(addUrl);
    if (!response.ok()) {
      response = await page.request.get(addUrl);
    }
    expect(response.ok(), `add-to-cart failed: ${response.status()} ${await response.text()}`).toBeTruthy();

    await page.goto('/cart');

    await cartPage.expectProductInCart(LAPTOP_NAME);
    await cartPage.expectCartContainsPrice(LAPTOP_PRICE_SNIPPET);
  });
});
