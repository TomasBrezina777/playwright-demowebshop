import type { Page } from '@playwright/test';

export abstract class BasePage {
  constructor(readonly page: Page) {}

  /** The shop wires up its handlers on DOM ready, so there is no need to wait for every image. */
  protected async open(path: string) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  get title() {
    return this.page.getByRole('heading', { level: 1 });
  }
}
