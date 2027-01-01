import { products } from '../../src/data/catalog';
import { expect, test } from '../../src/fixtures';

test.describe('Search', () => {
  test(
    'finds a product and opens it',
    { tag: '@smoke' },
    async ({ header, searchPage, productPage }) => {
      await header.goHome();
      await header.search('laptop');
      await searchPage.grid.openProduct(products.laptop.name);

      await expect(productPage.title).toHaveText(products.laptop.name);
    },
  );

  test('every result matches the search term', async ({ searchPage }) => {
    await searchPage.goto('computer');

    await expect(searchPage.grid.items).not.toHaveCount(0);
    for (const name of await searchPage.grid.names.allInnerTexts()) {
      expect(name).toMatch(/computer/i);
    }
  });

  test('suggestion leads to the product', async ({ header, productPage }) => {
    await header.goHome();
    await header.typeSearchTerm('laptop');
    await header.suggestions.filter({ hasText: products.laptop.name }).click();

    await expect(productPage.title).toHaveText(products.laptop.name);
  });

  test('advanced search combines category and price range', async ({ searchPage }) => {
    await searchPage.goto();
    await searchPage.advancedSearch({
      term: 'computer',
      category: 'Computers',
      priceFrom: 1000,
      priceTo: 1500,
    });

    await expect(searchPage.grid.names).toHaveText([products.configurableComputer.name]);
  });

  test('reports when nothing was found', async ({ searchPage }) => {
    await searchPage.goto('zzzznothing');

    await expect(searchPage.noResults).toHaveText(
      'No products were found that matched your criteria.',
    );
  });

  test('requires at least 3 characters', async ({ searchPage }) => {
    await searchPage.goto('ab');

    await expect(searchPage.warning).toHaveText('Search term minimum length is 3 characters');
  });

  test('asks for a keyword when the search box is empty', async ({ header, page }) => {
    await header.goHome();
    const messages: string[] = [];
    page.on('dialog', (dialog) => {
      messages.push(dialog.message());
      void dialog.accept();
    });

    await header.submitSearch();

    expect(messages).toEqual(['Please enter some search keyword']);
  });

  test('handles markup in the search term', async ({ searchPage }) => {
    test.fail(
      true,
      'Known defect: a term containing HTML ends on a generic "internal error occurred" page',
    );
    await searchPage.goto('<b>laptop</b>');

    await expect(searchPage.title).toHaveText('Search');
  });
});
