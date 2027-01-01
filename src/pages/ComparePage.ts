import { BasePage } from './BasePage';

export class ComparePage extends BasePage {
  readonly body = this.page.locator('.compare-products-page .page-body');
  readonly productNames = this.page.locator('.compare-products-table .product-name a');

  async clear() {
    await this.page.getByRole('link', { name: 'Clear list' }).click();
  }
}
