import { Page, expect } from '@playwright/test';

export class CartPage {
  constructor(private readonly page: Page) {}

  async expectQuantity(quantityText: string) {
    await expect(this.page.locator('.cart-qty')).toContainText(quantityText);
  }

  async expectProductInCart(productName: string) {
    await expect(this.page.getByRole('link', { name: productName })).toBeVisible();
  }

  async agreeToTermsOfService() {
    await this.page.locator('#termsofservice').check();
  }

  async proceedToCheckout() {
    await this.page.getByRole('button', { name: 'Checkout' }).click();
  }
}

