import type { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ProductGrid } from './components/ProductGrid';

export type AdvancedSearch = {
  term: string;
  category: string;
  priceFrom: number;
  priceTo: number;
};

export class SearchPage extends BasePage {
  readonly grid: ProductGrid;
  readonly noResults = this.page.locator('.search-results .result');
  readonly warning = this.page.locator('.search-results .warning');

  constructor(page: Page) {
    super(page);
    this.grid = new ProductGrid(page);
  }

  async goto(term?: string) {
    await this.open(term ? `/search?q=${encodeURIComponent(term)}` : '/search');
  }

  async advancedSearch({ term, category, priceFrom, priceTo }: AdvancedSearch) {
    await this.page.getByLabel('Search keyword:').fill(term);
    await this.page.getByLabel('Advanced search').check();
    await this.page.getByLabel('Category:').selectOption({ label: category });
    await this.page.getByLabel('Automatically search sub categories').check();
    await this.page.locator('#Pf').fill(String(priceFrom));
    await this.page.locator('#Pt').fill(String(priceTo));
    await this.page.locator('.search-input').getByRole('button', { name: 'Search' }).click();
  }
}
