import { test, expect } from './fixtures';
import { CUSTOMER_AUTH_FILE_RELATIVE, LAPTOP_NAME } from './constants';

/**
 * E2E: customer is pre-authenticated via `playwright.global-setup.ts` → `test.use(storageState)`.
 * No login form in this spec.
 *
 * Note: Placing the final order on the live nopCommerce OPC demo can fail (payment / OPC quirks).
 * This spec asserts the full shopping + checkout wizard through **Confirm order** and cart summary.
 * For true end-to-end completion, enable `test.skip` block below when your environment is stable.
 */
test.use({ storageState: CUSTOMER_AUTH_FILE_RELATIVE });

test.describe('E2E @checkout @happy-path', () => {
  test('search Laptop → cart → checkout → shipping & payment → confirm step & order summary', async ({
    homePage,
    productPage,
    cartPage,
    checkoutPage,
  }) => {
    test.setTimeout(120_000);

    await homePage.goto();
    await homePage.searchForProduct('Laptop');

    const laptopInResults = homePage.page
      .locator('.product-item')
      .getByRole('link', { name: LAPTOP_NAME, exact: true });
    if ((await laptopInResults.count()) === 0) {
      await homePage.searchForProduct('14.1-inch');
    }

    await productPage.openProductByName(LAPTOP_NAME);
    await productPage.expectProductHeading(LAPTOP_NAME);

    await productPage.addToCart();
    await productPage.expectAddToCartNotification();

    await homePage.openShoppingCart();
    await cartPage.expectProductInCart(LAPTOP_NAME);

    await cartPage.agreeToTermsOfService();
    await cartPage.proceedToCheckout();

    await expect(homePage.page).toHaveURL(/onepagecheckout|checkout/i);

    await checkoutPage.completeCheckoutHappyPath();
    await checkoutPage.expectHeaderCartShowsItems();
    await checkoutPage.expectConfirmOrderStepReachable();
  });
});
