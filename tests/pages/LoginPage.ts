import { expect, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async expectIsOnLoginPage() {
    await expect(this.page).toHaveURL(/login/);
    await expect(
      this.page.getByRole('heading', { name: 'Welcome, Please Sign In!' }),
    ).toBeVisible();
  }
}
