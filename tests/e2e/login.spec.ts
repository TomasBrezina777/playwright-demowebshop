import { products } from '../../src/data/catalog';
import { buildCustomer, uniqueEmail } from '../../src/data/customer';
import { expect, test } from '../../src/fixtures';

test.describe('Login', () => {
  test(
    'registered customer can log in and out',
    { tag: '@smoke' },
    async ({ api, loginPage, header }) => {
      const customer = buildCustomer();
      await api.register(customer);

      await loginPage.goto();
      await loginPage.login(customer.email, customer.password);
      await expect(header.accountLink).toHaveText(customer.email);

      await header.logoutLink.click();
      await expect(header.loginLink).toBeVisible();
      await expect(header.accountLink).toBeHidden();
    },
  );

  test('wrong password is rejected', async ({ api, loginPage, header }) => {
    const customer = buildCustomer();
    await api.register(customer);

    await loginPage.goto();
    await loginPage.login(customer.email, `${customer.password}-wrong`);

    await expect(loginPage.error).toContainText('The credentials provided are incorrect');
    await expect(header.loginLink).toBeVisible();
  });

  test('unknown account is rejected', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(uniqueEmail('unknown'), 'any-password');

    await expect(loginPage.error).toContainText('No customer account found');
  });

  test('guest cart is kept after logging in', async ({
    api,
    sessionApi,
    loginPage,
    header,
    cartPage,
  }) => {
    const customer = buildCustomer();
    await api.register(customer);
    await sessionApi.seed(products.book);

    await loginPage.goto();
    await loginPage.login(customer.email, customer.password);
    await expect(header.accountLink).toHaveText(customer.email);

    await cartPage.goto();
    await expect(cartPage.row(products.book.name)).toBeVisible();
  });

  test('password recovery reports an unknown email', async ({ passwordRecoveryPage }) => {
    await passwordRecoveryPage.goto();
    await passwordRecoveryPage.recover(uniqueEmail('unknown'));

    await expect(passwordRecoveryPage.result).toHaveText('Email not found.');
  });
});
