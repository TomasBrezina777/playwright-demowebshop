import { Page, expect } from '@playwright/test';

export class CartPage {
  constructor(private readonly page: Page) {}

  async expectQuantity(quantityText: string) {
    await expect(this.page.locator('.cart-qty')).toContainText(quantityText);
  }

  async expectProductInCart(productName: string) {
    const cartScope = this.page.locator('.cart');
    await expect(cartScope.getByRole('link', { name: productName })).toBeVisible();
  }

  async agreeToTermsOfService() {
    await this.page.locator('#termsofservice').check();
  }

  async proceedToCheckout() {
    await this.page.getByRole('button', { name: 'Checkout' }).click();
  }
}

