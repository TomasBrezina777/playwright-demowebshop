import { Page, expect } from '@playwright/test';

export class ProductPage {
  constructor(private readonly page: Page) {}

  async openProductByName(productName: string) {
    await this.page.locator('.product-item').getByRole('link', { name: productName, exact: true }).click();
  }

  async expectProductHeading(productName: string) {
    await expect(this.page.getByRole('heading', { name: productName })).toBeVisible();
  }

  async addToCart() {
    await this.page.locator('.add-to-cart').getByRole('button', { name: 'Add to cart' }).click();
  }

  async expectAddToCartNotification() {
    const notification = this.page.locator('.bar-notification.success');
    await expect(notification).toBeVisible();
    await expect(notification).toContainText('The product has been added to your shopping cart');
  }
}

