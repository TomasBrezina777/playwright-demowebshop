import type { Page } from '@playwright/test';

/** A page fragment that appears on more than one page. */
export abstract class BaseComponent {
  constructor(protected readonly page: Page) {}
}
