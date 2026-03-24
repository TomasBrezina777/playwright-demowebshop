import type { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ProductGridComponent } from './components/ProductGridComponent';

export class BooksPage extends BasePage {
  readonly productGrid: ProductGridComponent;

  constructor(page: Page) {
    super(page);
    this.productGrid = new ProductGridComponent(page);
  }

  async openBookDetails(bookTitle: string) {
    await this.productGrid.openProductByExactTitle(bookTitle);
  }
}
