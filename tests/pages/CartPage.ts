import { expect, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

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

  /** Verifies cart totals row contains a price fragment (e.g. "1590"). */
  async expectCartContainsPrice(priceSnippet: string) {
    await expect(this.page.locator('.cart-total')).toContainText(priceSnippet);
  }
}
