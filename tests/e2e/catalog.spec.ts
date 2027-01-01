import { categories, parentCategories } from '../../src/data/catalog';
import { expect, test } from '../../src/fixtures';

test.describe('Catalog', () => {
  for (const { name, path } of categories) {
    test(`category "${name}" lists products`, async ({ categoryPage }) => {
      await categoryPage.goto(path);

      await expect(categoryPage.title).toHaveText(name);
      await expect(categoryPage.grid.items).not.toHaveCount(0);
    });
  }

  for (const { name, path, children } of parentCategories) {
    test(`category "${name}" links to its sub-categories`, async ({ categoryPage }) => {
      await categoryPage.goto(path);

      await expect(categoryPage.title).toHaveText(name);
      await expect(categoryPage.subCategories).toHaveText([...children]);
    });
  }

  test('sub-category opens from the top menu', async ({ header, categoryPage }) => {
    await header.goHome();
    await header.openMenuItem('Computers', 'Notebooks');

    await expect(categoryPage.title).toHaveText('Notebooks');
    await expect(categoryPage.breadcrumb).toContainText(/Home\s*\/\s*Computers\s*\/\s*Notebooks/);
  });

  test.describe('listing controls', () => {
    test.beforeEach(async ({ categoryPage }) => {
      await categoryPage.goto('/books');
    });

    test('sorts by name in both directions', async ({ categoryPage }) => {
      const ascending = (await categoryPage.grid.names.allInnerTexts()).sort((a, b) =>
        a.localeCompare(b),
      );
      expect(ascending.length).toBeGreaterThan(1);

      await categoryPage.sortBy('Name: A to Z');
      await expect(categoryPage.grid.names).toHaveText(ascending);

      await categoryPage.sortBy('Name: Z to A');
      await expect(categoryPage.grid.names).toHaveText(ascending.toReversed());
    });

    test('sorts by price in both directions', async ({ categoryPage }) => {
      const ascending = (await categoryPage.grid.prices()).sort((a, b) => a - b);
      expect(new Set(ascending).size).toBeGreaterThan(1);

      await categoryPage.sortBy('Price: Low to High');
      await expect.poll(() => categoryPage.grid.prices()).toEqual(ascending);

      await categoryPage.sortBy('Price: High to Low');
      await expect.poll(() => categoryPage.grid.prices()).toEqual(ascending.toReversed());
    });

    test('filters by price range and removes the filter', async ({ categoryPage }) => {
      const all = await categoryPage.grid.prices();
      const under25 = all.filter((price) => price <= 25_00);
      expect(under25.length).toBeLessThan(all.length);

      await categoryPage.filterByPrice(/Under 25\.00/);
      await expect(categoryPage.grid.items).toHaveCount(under25.length);
      expect(Math.max(...(await categoryPage.grid.prices()))).toBeLessThanOrEqual(25_00);

      await categoryPage.removeFilter.click();
      await expect(categoryPage.grid.items).toHaveCount(all.length);
    });

    test('splits products into pages without losing any', async ({ categoryPage }) => {
      const all = await categoryPage.grid.names.allInnerTexts();

      await categoryPage.showPerPage(4);
      await expect(categoryPage.grid.names).toHaveText(all.slice(0, 4));

      await categoryPage.openResultsPage(2);
      await expect(categoryPage.grid.names).toHaveText(all.slice(4));
    });

    test('switches to list view', async ({ categoryPage }) => {
      const count = await categoryPage.grid.items.count();

      await categoryPage.viewAs('List');

      await expect(categoryPage.listView).toBeVisible();
      await expect(categoryPage.grid.items).toHaveCount(count);
    });
  });
});
