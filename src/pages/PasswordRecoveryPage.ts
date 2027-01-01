import { BasePage } from './BasePage';

export class PasswordRecoveryPage extends BasePage {
  readonly result = this.page.locator('.password-recovery-page .result');

  async goto() {
    await this.open('/passwordrecovery');
  }

  async recover(email: string) {
    await this.page.getByLabel('Your email address:').fill(email);
    await this.page.getByRole('button', { name: 'Recover' }).click();
  }
}
