import { products } from '../../src/data/catalog';
import { buildAddress } from '../../src/data/customer';
import { expect, test } from '../../src/fixtures';

test.describe('My account', () => {
  test('customer can change their name', async ({ customer, accountPage }) => {
    await accountPage.gotoInfo();
    await expect(accountPage.firstName).toHaveValue(customer.firstName);

    await accountPage.firstName.fill('Renamed');
    await accountPage.saveInfo();

    await accountPage.gotoInfo();
    await expect(accountPage.firstName).toHaveValue('Renamed');
  });

  // Deleting is not covered: the request never completes on the live shop (see README, Findings).
  test('customer can add an address', async ({ customer, accountPage }) => {
    const address = buildAddress();
    await accountPage.gotoAddresses();
    await accountPage.addAddress(customer, address);

    await expect(accountPage.addresses).toHaveCount(1);
    await expect(accountPage.addresses).toContainText(address.address1);
  });

  test('previous order can be ordered again', async ({
    customer,
    header,
    sessionApi,
    cartPage,
    checkoutPage,
    ordersPage,
  }) => {
    await sessionApi.seed(products.book, 2);
    await cartPage.goto();
    await expect(header.accountLink).toHaveText(customer.email);
    await cartPage.acceptTerms();
    await cartPage.checkout();
    await checkoutPage.fillBillingAddress(buildAddress());
    await checkoutPage.submitBilling();
    await checkoutPage.shipToBillingAddress();
    await checkoutPage.chooseShipping('Ground');
    await checkoutPage.choosePayment('Check / Money Order');
    await checkoutPage.submitPaymentInfo();
    const orderNumber = await checkoutPage.confirm();

    await ordersPage.goto();
    await ordersPage.openDetails(orderNumber);
    await ordersPage.reorder();

    await expect(cartPage.quantity(products.book.name)).toHaveValue('2');
  });
});
