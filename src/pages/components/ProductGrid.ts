import { toCents } from '../../utils/money';
import { BaseComponent } from './BaseComponent';

/** Product tiles on category and search result pages. */
export class ProductGrid extends BaseComponent {
  readonly items = this.page.locator('.product-item');
  readonly names = this.items.locator('.product-title');

  item(name: string) {
    return this.items.filter({ has: this.page.getByRole('link', { name, exact: true }) });
  }

  async openProduct(name: string) {
    await this.item(name).getByRole('link', { name, exact: true }).click();
  }

  async addToCart(name: string) {
    await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  /** Prices of the listed products in cents, in display order. */
  async prices() {
    return (await this.items.locator('.actual-price').allInnerTexts()).map(toCents);
  }
}
