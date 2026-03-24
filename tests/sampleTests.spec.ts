import { test, expect } from './fixtures';

test.describe('Demowebshop cart and checkout', () => {
  test('user can search product and add it to cart', async ({
    homePage,
    productPage,
    cartPage,
  }) => {
    const productName = '14.1-inch Laptop';

    await homePage.goto();
    await homePage.searchForProduct(productName);

    await productPage.openProductByName(productName);
    await productPage.expectProductHeading(productName);

    await productPage.addToCart();
    await productPage.expectAddToCartNotification();

    await cartPage.expectQuantity('(1)');

    await homePage.openShoppingCart();
    await cartPage.expectProductInCart(productName);
  });

  test('anonymous user is redirected to login on checkout', async ({
    homePage,
    booksPage,
    productPage,
    cartPage,
    loginPage,
  }) => {
    await homePage.goto();
    await homePage.openBooksCategory();

    await booksPage.openBookDetails('Computing and Internet');

    await productPage.addToCart();
    await productPage.expectAddToCartNotification();

    await homePage.openShoppingCart();

    await cartPage.agreeToTermsOfService();
    await cartPage.proceedToCheckout();

    await loginPage.expectIsOnLoginPage();
  });
});
