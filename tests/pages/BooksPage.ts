import { Page } from '@playwright/test';

export class BooksPage {
  constructor(private readonly page: Page) {}

  async openBookDetails(bookTitle: string) {
    await this.page.locator('.product-item').getByRole('link', { name: bookTitle, exact: true }).click();
  }
}

