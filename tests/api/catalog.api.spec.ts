import { products } from '../../src/data/catalog';
import { expect, test } from '../../src/fixtures';

test.describe('Catalog API', { tag: '@api' }, () => {
  test('suggests products matching the search term', async ({ api }) => {
    expect(await api.searchSuggestions('laptop')).toContainEqual(
      expect.objectContaining({ label: products.laptop.name, producturl: products.laptop.path }),
    );
  });

  test('suggests nothing for a term without matches', async ({ api }) => {
    expect(await api.searchSuggestions('zzzznothing')).toEqual([]);
  });

  test('lists the states of a country', async ({ api }) => {
    const states = await api.statesOf(1);

    expect(states.map((state) => state.name)).toEqual(
      expect.arrayContaining(['California', 'Texas']),
    );
  });

  test('answers 404 for an unknown page', async ({ request }) => {
    expect((await request.get('/this-page-does-not-exist')).status()).toBe(404);
  });
});
