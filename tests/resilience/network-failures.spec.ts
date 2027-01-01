import { products } from '../../src/data/catalog';
import { expect, test } from '../../src/fixtures';

test.describe('Behaviour when the network misbehaves', () => {
  for (const { title, respond } of [
    { title: 'server error', respond: 'error' },
    { title: 'lost connection', respond: 'abort' },
  ] as const) {
    test(`add to cart reports a failure on ${title}`, async ({
      page,
      productPage,
      notification,
      header,
    }) => {
      await page.route('**/addproducttocart/**', (route) =>
        respond === 'error' ? route.fulfill({ status: 500 }) : route.abort(),
      );
      const messages: string[] = [];
      page.on('dialog', (dialog) => {
        messages.push(dialog.message());
        void dialog.accept();
      });

      await productPage.goto(products.book);
      await productPage.addToCart();

      await expect
        .poll(() => messages)
        .toEqual([expect.stringContaining('Failed to add the product to the cart')]);
      await expect(notification.success).toBeHidden();
      await expect(header.cartCount).toHaveText('(0)');
    });
  }

  test('impatient clicks send a single request', async ({ page, productPage, header }) => {
    let requests = 0;
    await page.route('**/addproducttocart/**', async (route) => {
      requests += 1;
      const response = await route.fetch();
      await new Promise((resolve) => setTimeout(resolve, 1_000));
      await route.fulfill({ response });
    });

    await productPage.goto(products.book);
    // dispatchEvent, because the loading overlay covers the button after the first click.
    for (let click = 0; click < 3; click++) {
      await productPage.addToCartButton.dispatchEvent('click');
    }

    await expect(header.cartCount).toHaveText('(1)');
    expect(requests).toBe(1);
  });

  test('product can be bought even if images do not load', async ({
    page,
    productPage,
    notification,
  }) => {
    await page.route('**/content/images/**', (route) => route.abort());

    await productPage.goto(products.book);
    await expect(productPage.mainImage).toHaveAttribute('alt', `Picture of ${products.book.name}`);
    await productPage.addToCart();

    await expect(notification.success).toBeVisible();
  });
});
