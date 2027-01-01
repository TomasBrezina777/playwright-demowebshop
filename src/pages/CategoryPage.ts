import { expect, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ProductGrid } from './components/ProductGrid';

export type SortOption =
  'Name: A to Z' | 'Name: Z to A' | 'Price: Low to High' | 'Price: High to Low';

export class CategoryPage extends BasePage {
  readonly grid: ProductGrid;
  readonly breadcrumb = this.page.locator('.breadcrumb');
  readonly subCategories = this.page.locator('.sub-category-item');
  readonly listView = this.page.locator('.product-list');
  readonly removeFilter = this.page.getByRole('link', { name: 'Remove Filter' });
  private readonly sortSelect = this.page.locator('#products-orderby');
  private readonly pageSizeSelect = this.page.locator('#products-pagesize');
  private readonly viewSelect = this.page.locator('#products-viewmode');
  private readonly pager = this.page.locator('.pager');

  constructor(page: Page) {
    super(page);
    this.grid = new ProductGrid(page);
  }

  async goto(path: string) {
    await this.open(path);
  }

  async sortBy(option: SortOption) {
    await this.sortSelect.selectOption({ label: option });
    await expect(this.page).toHaveURL(/orderby=/);
  }

  async showPerPage(size: 4 | 8 | 12) {
    await this.pageSizeSelect.selectOption({ label: String(size) });
    await expect(this.page).toHaveURL(new RegExp(`pagesize=${size}`));
  }

  async viewAs(mode: 'Grid' | 'List') {
    await this.viewSelect.selectOption({ label: mode });
    await expect(this.page).toHaveURL(new RegExp(`viewmode=${mode}`, 'i'));
  }

  async filterByPrice(range: RegExp) {
    await this.page.locator('.price-range-selector').getByRole('link', { name: range }).click();
    await expect(this.page).toHaveURL(/price=/);
  }

  async openResultsPage(number: number) {
    await this.pager.getByRole('link', { name: String(number), exact: true }).click();
    await expect(this.page).toHaveURL(new RegExp(`pagenumber=${number}`));
  }
}
