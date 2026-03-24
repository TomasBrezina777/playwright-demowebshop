import type { Page } from '@playwright/test';

/**
 * Top header: search, shopping cart link.
 */
export class HeaderComponent {
  constructor(private readonly page: Page) {}

  async searchForProduct(productName: string) {
    await this.page.locator('#small-searchterms').fill(productName);
    await this.page.keyboard.press('Enter');
  }

  async openShoppingCart() {
    await this.page.locator('#topcartlink').getByRole('link', { name: /shopping cart/i }).click();
  }
}
