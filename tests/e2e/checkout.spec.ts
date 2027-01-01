import { products } from '../../src/data/catalog';
import { buildAddress } from '../../src/data/customer';
import { expect, test } from '../../src/fixtures';
import type { PaymentMethod } from '../../src/pages/CheckoutPage';
import { toCents } from '../../src/utils/money';

test.describe('Checkout', () => {
  test('anonymous visitor has to log in first', async ({ sessionApi, cartPage, page }) => {
    await sessionApi.seed(products.book);
    await cartPage.goto();
    await cartPage.acceptTerms();
    await cartPage.checkout();

    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome, Please Sign In!');
  });

  test(
    'customer buys a product from search to order history',
    { tag: '@smoke' },
    async ({
      customer,
      header,
      searchPage,
      productPage,
      notification,
      cartPage,
      checkoutPage,
      ordersPage,
    }) => {
      const address = buildAddress();

      await test.step('find the product and add it to the cart', async () => {
        await header.goHome();
        await header.search(products.laptop.name);
        await searchPage.grid.openProduct(products.laptop.name);
        await productPage.addToCart();
        await expect(notification.success).toBeVisible();
      });

      await test.step('go through the checkout', async () => {
        await header.cartLink.click();
        await cartPage.acceptTerms();
        await cartPage.checkout();
        await checkoutPage.fillBillingAddress(address);
        await checkoutPage.submitBilling();
        await checkoutPage.shipToBillingAddress();
        await checkoutPage.chooseShipping('Next Day Air');
        await checkoutPage.choosePayment('Cash On Delivery (COD)');
        await checkoutPage.submitPaymentInfo();
      });

      await test.step('review the order', async () => {
        await expect(checkoutPage.review).toContainText(
          `${customer.firstName} ${customer.lastName}`,
        );
        await expect(checkoutPage.review).toContainText(address.address1);
        await expect(checkoutPage.review).toContainText('Next Day Air');
        await expect(checkoutPage.review).toContainText('Cash On Delivery (COD)');
      });

      const orderNumber = await test.step('place the order', () => checkoutPage.confirm());

      await expect(checkoutPage.completedMessage).toHaveText(
        'Your order has been successfully processed!',
      );
      await expect(header.cartCount).toHaveText('(0)');

      await test.step('find it in the order history', async () => {
        await ordersPage.goto();
        await ordersPage.openDetails(orderNumber);
        await expect(ordersPage.overview).toContainText('Order Status: Pending');
        await expect(ordersPage.products).toContainText(products.laptop.name);
      });
    },
  );

  test.describe('with a product in the cart', () => {
    test.beforeEach(async ({ customer, header, sessionApi, cartPage, checkoutPage }) => {
      await sessionApi.seed(products.book);
      await cartPage.goto();
      await expect(header.accountLink).toHaveText(customer.email);
      await cartPage.acceptTerms();
      await cartPage.checkout();
      await checkoutPage.expectActive('billing');
    });

    // Credit card is left out on purpose: no card data, not even test data, on a public site.
    const payments: { method: PaymentMethod; fee: number; purchaseOrder?: string }[] = [
      { method: 'Cash On Delivery (COD)', fee: 7_00 },
      { method: 'Check / Money Order', fee: 5_00 },
      { method: 'Purchase Order', fee: 0, purchaseOrder: 'PO-2042' },
    ];
    for (const { method, fee, purchaseOrder } of payments) {
      test(`order total includes the fee for ${method}`, async ({ checkoutPage }) => {
        await checkoutPage.fillBillingAddress(buildAddress());
        await checkoutPage.submitBilling();
        await checkoutPage.shipToBillingAddress();
        await checkoutPage.chooseShipping('Ground');
        await checkoutPage.choosePayment(method);
        // eslint-disable-next-line playwright/no-conditional-in-test -- extra field of one method
        if (purchaseOrder) await checkoutPage.fillPurchaseOrderNumber(purchaseOrder);
        await checkoutPage.submitPaymentInfo();

        await expect(checkoutPage.review).toContainText(method);
        expect(toCents(await checkoutPage.reviewOrderTotal.innerText())).toBe(
          products.book.price + fee,
        );
      });
    }

    test('billing address is validated', async ({ checkoutPage }) => {
      await checkoutPage.submitBilling();

      await expect(checkoutPage.billingErrors).toContainText([
        'City is required',
        'Street address is required',
        'Zip / postal code is required',
        'Phone is required',
      ]);
      await checkoutPage.expectActive('billing');
    });
  });
});
