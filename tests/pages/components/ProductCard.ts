import type { Locator } from '@playwright/test';

/**
 * Single product tile on listing / search results (.product-item).
 */
export class ProductCard {
  constructor(readonly root: Locator) {}

  async openProductPage(productTitle: string) {
    await this.root.getByRole('link', { name: productTitle, exact: true }).click();
  }
}
