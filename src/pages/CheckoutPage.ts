import { expect } from '@playwright/test';
import type { Address } from '../data/customer';
import { BasePage } from './BasePage';

type Step =
  'billing' | 'shipping' | 'shipping_method' | 'payment_method' | 'payment_info' | 'confirm_order';

export type ShippingMethod = 'Ground' | 'Next Day Air' | '2nd Day Air';
export type PaymentMethod = 'Cash On Delivery (COD)' | 'Check / Money Order' | 'Purchase Order';

/**
 * One-page checkout. Each method completes one step and waits for the next to open,
 * so a failure points at the step that broke.
 */
export class CheckoutPage extends BasePage {
  readonly billingErrors = this.step('billing').locator('.field-validation-error');
  readonly review = this.page.locator('.order-review-data');
  readonly reviewTotals = this.step('confirm_order').locator('.cart-total');
  readonly reviewOrderTotal = this.step('confirm_order').locator('.order-total');
  readonly completedMessage = this.page.locator('.order-completed .title');

  step(step: Step) {
    return this.page.locator(`#opc-${step}`);
  }

  async expectActive(step: Step) {
    await expect(this.step(step)).toHaveClass(/\bactive\b/);
  }

  async fillBillingAddress(address: Address) {
    const form = this.step('billing');
    await form.getByLabel('Country:').selectOption({ label: address.country });
    await form.getByLabel('State / province:').selectOption({ label: address.state });
    await form.getByLabel('City:').fill(address.city);
    await form.getByLabel('Address 1:').fill(address.address1);
    await form.getByLabel('Zip / postal code:').fill(address.zip);
    await form.getByLabel('Phone number:').fill(address.phone);
  }

  async submitBilling() {
    await this.continueFrom('billing');
  }

  /** The address entered for billing is preselected for shipping. */
  async shipToBillingAddress() {
    await this.continueFrom('shipping');
    await this.expectActive('shipping_method');
  }

  async chooseShipping(method: ShippingMethod) {
    await this.step('shipping_method').getByRole('radio', { name: method }).check();
    await this.continueFrom('shipping_method');
    await this.expectActive('payment_method');
  }

  async choosePayment(method: PaymentMethod) {
    await this.step('payment_method').getByRole('radio', { name: method }).check();
    await this.continueFrom('payment_method');
    await this.expectActive('payment_info');
  }

  async fillPurchaseOrderNumber(number: string) {
    await this.page.locator('#PurchaseOrderNumber').fill(number);
  }

  async submitPaymentInfo() {
    await this.continueFrom('payment_info');
    await this.expectActive('confirm_order');
  }

  /** Places the order and returns its number. */
  async confirm(): Promise<string> {
    await this.step('confirm_order').getByRole('button', { name: 'Confirm' }).click();
    await this.page.waitForURL(/\/checkout\/completed/);
    const details = await this.page.locator('.order-completed .details').innerText();
    const orderNumber = /Order number:\s*(\d+)/i.exec(details)?.[1];
    if (!orderNumber) throw new Error(`No order number in "${details}"`);
    return orderNumber;
  }

  /** Every step is saved by the server first, hence the generous action timeout in the config. */
  private async continueFrom(step: Step) {
    await this.step(step).getByRole('button', { name: 'Continue' }).click();
  }
}
