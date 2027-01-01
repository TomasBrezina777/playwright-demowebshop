import { products } from '../../src/data/catalog';
import { expect, test } from '../../src/fixtures';
import { toCents } from '../../src/utils/money';

test.describe('Shopping cart', () => {
  test(
    'product is added from its detail page',
    { tag: '@smoke' },
    async ({ productPage, notification, header, cartPage }) => {
      await productPage.goto(products.laptop);
      await productPage.addToCart(2);

      await expect(notification.success).toHaveText(
        'The product has been added to your shopping cart',
      );
      await expect(header.cartCount).toHaveText('(2)');

      await header.cartLink.click();
      await expect(cartPage.quantity(products.laptop.name)).toHaveValue('2');
      expect(toCents(await cartPage.subtotal(products.laptop.name).innerText())).toBe(
        2 * products.laptop.price,
      );
    },
  );

  test('product is added from a category listing', async ({ categoryPage, header }) => {
    await categoryPage.goto('/books');
    await categoryPage.grid.addToCart(products.fiction.name);

    await expect(header.cartCount).toHaveText('(1)');
  });

  test('mini cart previews the content', async ({ sessionApi, header }) => {
    await sessionApi.seed(products.book, 2);
    await header.goHome();
    await header.cartLink.hover();

    await expect(header.miniCart).toBeVisible();
    await expect(header.miniCart).toContainText(products.book.name);
    await expect(header.miniCart).toContainText('Quantity: 2');
    await expect(header.miniCart).toContainText('Sub-Total: 20.00');
  });

  test('empty cart says so', async ({ cartPage }) => {
    await cartPage.goto();

    await expect(cartPage.content).toHaveText('Your Shopping Cart is empty!');
  });

  test.describe('with two products', () => {
    test.beforeEach(async ({ sessionApi, cartPage }) => {
      await sessionApi.seed(products.book);
      await sessionApi.seed(products.fiction);
      await cartPage.goto();
    });

    test('sub-total is the sum of all rows', async ({ cartPage }) => {
      await expect(cartPage.rows).toHaveCount(2);
      expect(toCents(await cartPage.subTotal.innerText())).toBe(
        products.book.price + products.fiction.price,
      );
    });

    test('changing the quantity recalculates the totals', async ({ cartPage, header }) => {
      await cartPage.updateQuantity(products.book.name, 3);

      await expect(header.cartCount).toHaveText('(4)');
      expect(toCents(await cartPage.subtotal(products.book.name).innerText())).toBe(
        3 * products.book.price,
      );
      expect(toCents(await cartPage.subTotal.innerText())).toBe(
        3 * products.book.price + products.fiction.price,
      );
    });

    test('removing a product keeps the other one', async ({ cartPage }) => {
      await cartPage.remove(products.book.name);

      await expect(cartPage.rows).toHaveCount(1);
      await expect(cartPage.row(products.fiction.name)).toBeVisible();
    });

    test('quantity 0 removes the product', async ({ cartPage }) => {
      await cartPage.updateQuantity(products.fiction.name, 0);

      await expect(cartPage.rows).toHaveCount(1);
      await expect(cartPage.row(products.fiction.name)).toBeHidden();
    });

    test('invalid coupon is refused and the sub-total stays the same', async ({ cartPage }) => {
      const subTotal = await cartPage.subTotal.innerText();

      await cartPage.applyCoupon('NOT-A-COUPON');

      await expect(cartPage.couponMessage).toHaveText(
        "The coupon code you entered couldn't be applied to your order",
      );
      await expect(cartPage.subTotal).toHaveText(subTotal);
    });

    test('shipping estimate offers delivery options', async ({ cartPage }) => {
      await cartPage.estimateShipping('United States', 'Texas', '78701');

      await expect(cartPage.shippingOptions).toContainText([
        'Ground',
        'Next Day Air',
        '2nd Day Air',
        'In-Store Pickup',
      ]);
    });

    test('checkout requires accepting the terms of service', async ({ cartPage, page }) => {
      await cartPage.checkout();

      await expect(cartPage.termsDialog).toContainText('Please accept the terms of service');
      await expect(page).toHaveURL(/\/cart$/);
    });
  });
});
