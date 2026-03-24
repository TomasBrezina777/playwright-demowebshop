import type { Page } from '@playwright/test';
import { ProductCard } from './ProductCard';

/**
 * Grid of product cards on category, search, or home listing pages.
 */
export class ProductGridComponent {
  constructor(private readonly page: Page) {}

  cardForProduct(productTitle: string): ProductCard {
    const root = this.page.locator('.product-item').filter({
      has: this.page.getByRole('link', { name: productTitle, exact: true }),
    });
    return new ProductCard(root);
  }

  async openProductByExactTitle(productTitle: string) {
    await this.cardForProduct(productTitle).openProductPage(productTitle);
  }
}
