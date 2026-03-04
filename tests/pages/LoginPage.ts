import { Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async expectIsOnLoginPage() {
    await expect(this.page).toHaveURL(/login/);
    await expect(
      this.page.getByRole('heading', { name: 'Welcome, Please Sign In!' }),
    ).toBeVisible();
  }
}

