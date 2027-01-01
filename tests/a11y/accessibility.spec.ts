import AxeBuilder from '@axe-core/playwright';
import { products } from '../../src/data/catalog';
import { expect, test } from '../../src/fixtures';

/**
 * The shop has accessibility defects we cannot fix. Each known defect is listed here as
 * "rule: element", so the tests stay useful: a new kind of WCAG A/AA violation fails, and so
 * does a known kind on another element.
 */
const knownEverywhere = [
  'html-has-lang: html',
  'label: #small-searchterms',
  'label: #newsletter-email',
];
const knownInProductLists = [
  'select-name: #products-viewmode',
  'select-name: #products-orderby',
  'select-name: #products-pagesize',
];

/**
 * The home page slider has images without alt text and links without a name. It keeps adding
 * and removing elements while it animates, so its violations differ from one moment to the next.
 */
const animatedSlider = '#nivo-slider';

const pages: { name: string; path: string; known?: string[]; exclude?: string }[] = [
  { name: 'home', path: '/', exclude: animatedSlider },
  { name: 'category', path: '/books', known: knownInProductLists },
  { name: 'search results', path: '/search?q=laptop', known: knownInProductLists },
  { name: 'product detail', path: products.book.path },
  { name: 'cart', path: '/cart' },
  { name: 'login', path: '/login' },
  { name: 'registration', path: '/register' },
  { name: 'contact', path: '/contactus' },
];

test.describe('Accessibility', { tag: '@a11y' }, () => {
  for (const { name, path, known = [], exclude } of pages) {
    test(`${name} page has no new WCAG A/AA violations`, async ({ page }, testInfo) => {
      await page.goto(path);

      const axe = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
      if (exclude) axe.exclude(exclude);
      const { violations } = await axe.analyze();
      await testInfo.attach('axe-violations.json', {
        body: JSON.stringify(violations, null, 2),
        contentType: 'application/json',
      });

      const unexpected = violations
        .flatMap(({ id, nodes }) => nodes.map(({ target }) => `${id}: ${target.join(' ')}`))
        .filter((violation) => ![...knownEverywhere, ...known].includes(violation));
      expect(unexpected).toEqual([]);
    });
  }
});
