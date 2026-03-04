import { test } from '@playwright/test';
import { HomePage } from './pages/HomePage';
import { ProductPage } from './pages/ProductPage';
import { CartPage } from './pages/CartPage';
import { BooksPage } from './pages/BooksPage';
import { LoginPage } from './pages/LoginPage';

test.describe('Demowebshop cart and checkout', () => {
  test('user can search product and add it to cart', async ({ page }) => {
    const homePage = new HomePage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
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

  test('anonymous user is redirected to login on checkout', async ({ page }) => {
    const homePage = new HomePage(page);
    const booksPage = new BooksPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const loginPage = new LoginPage(page);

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