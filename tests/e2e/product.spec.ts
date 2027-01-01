import { products } from '../../src/data/catalog';
import { expect, test } from '../../src/fixtures';
import { toCents } from '../../src/utils/money';

test.describe('Product detail', () => {
  test('shows name, price and availability', async ({ productPage }) => {
    await productPage.goto(products.book);

    await expect(productPage.title).toHaveText(products.book.name);
    await expect(productPage.availability).toHaveText('In stock');
    expect(toCents(await productPage.price.innerText())).toBe(products.book.price);
  });

  test('product that is not for sale cannot be added to the cart', async ({ productPage }) => {
    await productPage.goto(products.notForSale);

    await expect(productPage.title).toHaveText(products.notForSale.name);
    await expect(productPage.addToCartButton).toBeHidden();
  });

  test('configured computer is priced with its options', async ({
    productPage,
    notification,
    cartPage,
  }) => {
    await productPage.goto(products.configurableComputer);
    await productPage.chooseOption('400 GB');
    await productPage.chooseOption('Total Commander');
    await productPage.addToCart();
    await expect(notification.success).toBeVisible();

    await cartPage.goto();
    const row = cartPage.row(products.configurableComputer.name);
    await expect(row).toContainText('HDD: 400 GB [+100.00]');

    // The cart lists each surcharge, including preselected options, as "[+100.00]".
    const surcharges = [...(await row.innerText()).matchAll(/\[\+([\d.]+)\]/g)].map((match) =>
      toCents(match[1]!),
    );
    const expected = surcharges.reduce((sum, s) => sum + s, products.configurableComputer.price);
    expect(toCents(await cartPage.subtotal(products.configurableComputer.name).innerText())).toBe(
      expected,
    );
  });

  test('mandatory option has to be selected', async ({ productPage, notification, header }) => {
    await productPage.goto(products.configurableComputer);
    await productPage.addToCart();

    await expect(notification.error).toHaveText('Please select HDD');
    await expect(header.cartCount).toHaveText('(0)');
  });

  test.describe('gift card', () => {
    test.beforeEach(async ({ productPage }) => {
      await productPage.goto(products.virtualGiftCard);
    });

    test('requires sender and recipient', async ({ productPage, notification }) => {
      await productPage.addToCart();

      await expect(notification.error.locator('.content')).toHaveText([
        'Enter valid recipient name',
        'Enter valid recipient email',
        'Enter valid sender name',
        'Enter valid sender email',
      ]);
    });

    test('keeps sender and recipient in the cart', async ({
      productPage,
      notification,
      cartPage,
    }) => {
      await productPage.fillGiftCard({
        recipientName: 'Rita Recipient',
        recipientEmail: 'rita@example.com',
        senderName: 'Sam Sender',
        senderEmail: 'sam@example.com',
      });
      await productPage.addToCart();
      await expect(notification.success).toBeVisible();

      await cartPage.goto();
      const row = cartPage.row(products.virtualGiftCard.name);
      await expect(row).toContainText('Rita Recipient <rita@example.com>');
      await expect(row).toContainText('Sam Sender <sam@example.com>');
    });
  });
});
