import AxeBuilder from '@axe-core/playwright';
import { products } from '../../src/data/catalog';
import { expect, test } from '../../src/fixtures';

/**
 * The shop has accessibility defects we cannot fix. They are listed here as a baseline,
 * so the tests stay useful: any additional WCAG A/AA violation fails the build.
 */
const knownEverywhere = ['html-has-lang', 'label'];

const pages: { name: string; path: string; known?: string[] }[] = [
  { name: 'home', path: '/', known: ['image-alt', 'link-name'] },
  { name: 'category', path: '/books', known: ['select-name'] },
  { name: 'search results', path: '/search?q=laptop', known: ['select-name'] },
  { name: 'product detail', path: products.book.path },
  { name: 'cart', path: '/cart' },
  { name: 'login', path: '/login' },
  { name: 'registration', path: '/register' },
  { name: 'contact', path: '/contactus' },
];

test.describe('Accessibility', { tag: '@a11y' }, () => {
  for (const { name, path, known = [] } of pages) {
    test(`${name} page has no new WCAG A/AA violations`, async ({ page }, testInfo) => {
      await page.goto(path);

      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      await testInfo.attach('axe-violations.json', {
        body: JSON.stringify(violations, null, 2),
        contentType: 'application/json',
      });

      const unexpected = violations
        .filter(({ id }) => ![...knownEverywhere, ...known].includes(id))
        .map(({ id, help, nodes }) => `${id}: ${help} (${nodes.length}x)`);
      expect(unexpected).toEqual([]);
    });
  }
});
