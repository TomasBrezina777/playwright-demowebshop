import type { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { HeaderComponent } from './components/HeaderComponent';
import { FooterComponent } from './components/FooterComponent';
import { CategoryNavComponent } from './components/CategoryNavComponent';

export class HomePage extends BasePage {
  readonly header: HeaderComponent;
  readonly footer: FooterComponent;
  readonly categoryNav: CategoryNavComponent;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.footer = new FooterComponent(page);
    this.categoryNav = new CategoryNavComponent(page);
  }

  async goto() {
    await this.navigateTo('/');
  }

  async searchForProduct(productName: string) {
    await this.header.searchForProduct(productName);
  }

  async openBooksCategory() {
    await this.categoryNav.openBooksCategory();
  }

  async openShoppingCart() {
    await this.header.openShoppingCart();
  }
}
