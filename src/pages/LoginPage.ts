import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly error = this.page.locator('.validation-summary-errors');

  async goto() {
    await this.open('/login');
  }

  async login(email: string, password: string) {
    await this.page.getByLabel('Email:').fill(email);
    await this.page.getByLabel('Password:').fill(password);
    await this.page.getByRole('button', { name: 'Log in' }).click();
  }
}
