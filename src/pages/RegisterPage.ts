import type { Customer } from '../data/customer';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
  readonly result = this.page.locator('.registration-result-page .result');
  readonly fieldErrors = this.page.locator('.field-validation-error');
  readonly summaryError = this.page.locator('.validation-summary-errors');

  async goto() {
    await this.open('/register');
  }

  async fillForm(customer: Customer, confirmPassword = customer.password) {
    await this.page.getByLabel('Female').check();
    await this.page.getByLabel('First name:').fill(customer.firstName);
    await this.page.getByLabel('Last name:').fill(customer.lastName);
    await this.page.getByLabel('Email:').fill(customer.email);
    await this.page.getByLabel('Password:', { exact: true }).fill(customer.password);
    await this.page.getByLabel('Confirm password:').fill(confirmPassword);
  }

  async submit() {
    await this.page.locator('#register-button').click();
  }
}
