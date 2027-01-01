import { products } from '../../src/data/catalog';
import { expect, test } from '../../src/fixtures';

test.describe('Cart API', { tag: '@api' }, () => {
  test('adds a product and returns the new cart count', { tag: '@smoke' }, async ({ api }) => {
    const body = await api.addFromCatalog(products.book.id);

    expect(body).toMatchObject({ success: true, updatetopcartsectionhtml: '(1)' });
    expect(body.message).toContain('added to your');
  });

  test('accumulates quantities within one session', async ({ api }) => {
    await api.addFromCatalog(products.book.id, 2);
    const body = await api.addFromCatalog(products.laptop.id, 3);

    expect(body.updatetopcartsectionhtml).toBe('(5)');
  });

  test('rejects an unknown product', async ({ api }) => {
    expect(await api.addFromCatalog(999_999)).toEqual({
      success: false,
      message: 'No product found with the specified ID',
    });
  });

  test('redirects to the detail page when a product must be configured first', async ({ api }) => {
    const { id, path } = products.configurableComputer;

    expect(await api.addFromCatalog(id)).toEqual({ redirect: path });
  });

  test('refuses to put a product on the wishlist when that is disabled', async ({ api }) => {
    expect(await api.addFromCatalog(products.book.id, 1, 'wishlist')).toEqual({
      success: false,
      message: ['Wishlist is disabled for this product'],
    });
  });

  const invalidQuantities = [
    { quantity: '0', message: 'Quantity should be positive' },
    { quantity: '-1', message: 'Quantity should be positive' },
    { quantity: 'abc', message: 'Quantity should be positive' },
    { quantity: '10001', message: 'The maximum quantity allowed for purchase is 10000.' },
  ];
  for (const { quantity, message } of invalidQuantities) {
    test(`rejects quantity "${quantity}"`, async ({ api }) => {
      expect(await api.addFromDetails(products.book.id, quantity)).toEqual({
        success: false,
        message: [message],
      });
    });
  }
});
