import type { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ProductGridComponent } from './components/ProductGridComponent';
import { ProductDetailComponent } from './components/ProductDetailComponent';

export class ProductPage extends BasePage {
  readonly productGrid: ProductGridComponent;
  readonly detail: ProductDetailComponent;

  constructor(page: Page) {
    super(page);
    this.productGrid = new ProductGridComponent(page);
    this.detail = new ProductDetailComponent(page);
  }

  async openProductByName(productName: string) {
    await this.productGrid.openProductByExactTitle(productName);
  }

  async expectProductHeading(productName: string) {
    await this.detail.expectProductHeading(productName);
  }

  async addToCart() {
    await this.detail.addToCart();
  }

  async expectAddToCartNotification() {
    await this.detail.expectAddToCartNotification();
  }
}
