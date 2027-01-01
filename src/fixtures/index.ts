import { test as base } from '@playwright/test';
import { ShopApi } from '../api/ShopApi';
import { buildCustomer, type Customer } from '../data/customer';
import { AccountPage } from '../pages/AccountPage';
import { CartPage } from '../pages/CartPage';
import { CategoryPage } from '../pages/CategoryPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ComparePage } from '../pages/ComparePage';
import { Header } from '../pages/components/Header';
import { Notification } from '../pages/components/Notification';
import { LoginPage } from '../pages/LoginPage';
import { OrdersPage } from '../pages/OrdersPage';
import { PasswordRecoveryPage } from '../pages/PasswordRecoveryPage';
import { ProductPage } from '../pages/ProductPage';
import { RegisterPage } from '../pages/RegisterPage';
import { SearchPage } from '../pages/SearchPage';
import { WishlistPage } from '../pages/WishlistPage';

type Fixtures = {
  /** Standalone HTTP client with its own session. Does not start a browser. */
  api: ShopApi;
  /** HTTP client sharing cookies with `page`: whatever it does shows up in the browser. */
  sessionApi: ShopApi;
  /**
   * A new customer, already signed in to `page`. Carts are stored per customer on the
   * server, so a private account per test is what makes parallel runs safe.
   */
  customer: Customer;

  header: Header;
  notification: Notification;
  accountPage: AccountPage;
  cartPage: CartPage;
  categoryPage: CategoryPage;
  checkoutPage: CheckoutPage;
  comparePage: ComparePage;
  loginPage: LoginPage;
  ordersPage: OrdersPage;
  passwordRecoveryPage: PasswordRecoveryPage;
  productPage: ProductPage;
  registerPage: RegisterPage;
  searchPage: SearchPage;
  wishlistPage: WishlistPage;
};

export const test = base.extend<Fixtures>({
  context: async ({ context }, use) => {
    // Third-party share widget on product pages: irrelevant here, and able to stall page loads.
    await context.route(/addthis.com/, (route) => route.abort());
    await use(context);
  },

  api: async ({ request }, use) => use(new ShopApi(request)),
  sessionApi: async ({ context }, use) => use(new ShopApi(context.request)),
  customer: async ({ sessionApi }, use) => {
    const customer = buildCustomer();
    await sessionApi.register(customer);
    await use(customer);
  },

  header: async ({ page }, use) => use(new Header(page)),
  notification: async ({ page }, use) => use(new Notification(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  categoryPage: async ({ page }, use) => use(new CategoryPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  comparePage: async ({ page }, use) => use(new ComparePage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  ordersPage: async ({ page }, use) => use(new OrdersPage(page)),
  passwordRecoveryPage: async ({ page }, use) => use(new PasswordRecoveryPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  searchPage: async ({ page }, use) => use(new SearchPage(page)),
  wishlistPage: async ({ page }, use) => use(new WishlistPage(page)),
});

export { expect } from '@playwright/test';
