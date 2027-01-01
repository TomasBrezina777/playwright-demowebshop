import { expect, test } from '../../src/fixtures';

test.describe('Access control', { tag: '@api' }, () => {
  for (const path of [
    '/customer/info',
    '/customer/orders',
    '/customer/addresses',
    '/orderdetails/1',
  ]) {
    test(`anonymous visitor is sent from ${path} to login`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });

      expect(response.status()).toBe(302);
      expect(response.headers().location).toMatch(/^\/login\?ReturnUrl=/);
    });
  }
});
