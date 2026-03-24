import type { Page } from '@playwright/test';

/**
 * Left sidebar category navigation (nopCommerce-style).
 */
export class CategoryNavComponent {
  constructor(private readonly page: Page) {}

  async openBooksCategory() {
    await this.page.locator('.block-category-navigation').getByRole('link', { name: 'Books' }).click();
  }
}
