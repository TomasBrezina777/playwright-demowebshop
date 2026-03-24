import type { Page } from '@playwright/test';

/**
 * Common base for all page objects. Holds the Playwright Page and shared navigation.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Navigate using path relative to playwright.config baseURL when set. */
  protected async navigateTo(path: string) {
    await this.page.goto(path);
  }
}
