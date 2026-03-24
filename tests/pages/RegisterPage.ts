import { expect, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type RegisterFormData = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword?: string;
};

export class RegisterPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async goto() {
    await this.navigateTo('/register');
  }

  async fillForm(data: RegisterFormData) {
    await this.page.locator('#gender-male').check();
    await this.page.locator('#FirstName').fill(data.firstName);
    await this.page.locator('#LastName').fill(data.lastName);
    await this.page.locator('#Email').fill(data.email);
    await this.page.locator('#Password').fill(data.password);
    await this.page.locator('#ConfirmPassword').fill(data.confirmPassword ?? data.password);
  }

  async submit() {
    await this.page.locator('#register-button').click();
  }

  async expectRegistrationSuccess() {
    await expect(this.page).toHaveURL(/registerresult|customer\/info/i, { timeout: 30_000 });
  }

  async expectValidationError(matcher: RegExp | string) {
    const box = this.page.locator('.validation-summary-errors, .field-validation-error').first();
    await expect(box).toBeVisible();
    await expect(box).toContainText(matcher);
  }
}
