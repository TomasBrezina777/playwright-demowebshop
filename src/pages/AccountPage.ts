import { expect } from '@playwright/test';
import type { Address, Customer } from '../data/customer';
import { BasePage } from './BasePage';

export class AccountPage extends BasePage {
  readonly firstName = this.page.getByLabel('First name:');
  readonly addresses = this.page.locator('.address-item');

  async gotoInfo() {
    await this.open('/customer/info');
  }

  async gotoAddresses() {
    await this.open('/customer/addresses');
  }

  async saveInfo() {
    // The form posts back to the same URL, so wait for the response instead of a URL change.
    const saved = this.page.waitForResponse(
      (r) => r.request().method() === 'POST' && r.url().endsWith('/customer/info'),
    );
    await this.page.getByRole('button', { name: 'Save' }).click();
    await saved;
  }

  async addAddress(customer: Customer, address: Address) {
    await this.page.getByRole('button', { name: 'Add new' }).click();
    await this.page.getByLabel('First name:').fill(customer.firstName);
    await this.page.getByLabel('Last name:').fill(customer.lastName);
    await this.page.getByLabel('Email:').fill(customer.email);
    await this.page.getByLabel('Country:').selectOption({ label: address.country });
    await this.page.getByLabel('State / province:').selectOption({ label: address.state });
    await this.page.getByLabel('City:').fill(address.city);
    await this.page.getByLabel('Address 1:').fill(address.address1);
    await this.page.getByLabel('Zip / postal code:').fill(address.zip);
    await this.page.getByLabel('Phone number:').fill(address.phone);
    await this.page.getByRole('button', { name: 'Save' }).click();
    await expect(this.page).toHaveURL(/\/customer\/addresses$/);
  }
}
