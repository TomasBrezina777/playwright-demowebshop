import { Page } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/');
  }

  async searchForProduct(productName: string) {
    await this.page.locator('#small-searchterms').fill(productName);
    await this.page.keyboard.press('Enter');
  }

  async openBooksCategory() {
    await this.page.locator('.block-category-navigation').getByRole('link', { name: 'Books' }).click();
  }

  async openShoppingCart() {
    await this.page.locator('#topcartlink').getByRole('link', { name: /shopping cart/i }).click();
  }
}

