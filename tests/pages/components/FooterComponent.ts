import type { Page } from '@playwright/test';

/**
 * Site footer – shared links (information, customer service).
 * Use for flows that start from footer; keeps selectors in one place.
 */
export class FooterComponent {
  constructor(private readonly page: Page) {}

  readonly root = this.page.locator('.footer');

  async openLinkInFooter(linkName: string | RegExp) {
    await this.root.getByRole('link', { name: linkName }).click();
  }
}
