import { expect, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * nopCommerce-style multi-step checkout (billing → shipping → payment → confirm).
 */
export class CheckoutPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async fillBillingAddressIfNeeded() {
    const country = this.page.getByRole('combobox', { name: 'Country:' }).first();
    if (!(await country.isVisible().catch(() => false))) return;

    await country.selectOption({ label: 'United States' });

    const state = this.page.getByRole('combobox', { name: 'State / province:' }).first();
    await expect(state).toBeVisible({ timeout: 15_000 });
    await expect(state.locator('option', { hasText: 'Texas' })).toBeVisible({ timeout: 15_000 });
    await state.selectOption({ label: 'Texas' });

    await this.page.getByRole('textbox', { name: 'City:' }).fill('Austin');
    await this.page.getByRole('textbox', { name: 'Address 1:' }).fill('123 Automation St');
    await this.page.getByRole('textbox', { name: 'Zip / postal code:' }).fill('78701');
    await this.page.getByRole('textbox', { name: 'Phone number:' }).fill('5125550100');
  }

  async continue() {
    await this.page.getByRole('button', { name: 'Continue' }).click();
  }

  async selectShippingGroundIfVisible() {
    const ground = this.page.getByRole('radio', { name: /Ground/i });
    if (await ground.isVisible().catch(() => false)) {
      await ground.check();
    }
  }

  async selectCheckMoneyOrderIfVisible() {
    const method = this.page.getByRole('radio', { name: /Check|Money Order/i });
    if (await method.first().isVisible().catch(() => false)) {
      await method.first().check();
    }
  }

  async selectCashOnDeliveryIfVisible() {
    const cod = this.page.getByRole('radio', { name: /Cash on delivery|COD/i });
    if (await cod.first().isVisible().catch(() => false)) {
      await cod.first().check();
    }
  }

  async confirmOrder() {
    await this.page.getByRole('heading', { name: 'Confirm order' }).click().catch(() => {});

    const confirm = this.page
      .locator('#confirm-order-button')
      .or(this.page.locator('.confirm-order-next-step-button'))
      .or(this.page.getByRole('button', { name: /confirm|place order/i }))
      .or(this.page.locator('input.checkout-button[type="submit"]'))
      .first();
    await expect(confirm).toBeAttached({ timeout: 45_000 });
    await confirm.evaluate((el: HTMLElement) => el.click());
  }

  async expectOrderCompleted() {
    await expect(this.page).toHaveURL(/checkout\/completed|ordercompleted|thank/i, { timeout: 45_000 });
    await expect(
      this.page.getByText(
        /order number|successfully processed|Thank you|Your order has been successfully|order details/i,
      ),
    ).toBeVisible({ timeout: 15_000 });
  }

  /**
   * Walks through billing → shipping → payment using Continue until Confirm appears.
   * Adjust selectors if the demo shop changes checkout layout.
   */
  async completeCheckoutHappyPath() {
    await this.fillBillingAddressIfNeeded();

    for (let i = 0; i < 16; i++) {
      await this.selectShippingGroundIfVisible();
      await this.selectCheckMoneyOrderIfVisible();
      await this.selectCashOnDeliveryIfVisible();

      const continues = this.page.getByRole('button', { name: 'Continue' });
      const n = await continues.count();
      let clicked = false;
      for (let j = 0; j < n; j++) {
        const btn = continues.nth(j);
        if (await btn.isVisible().catch(() => false)) {
          await btn.click();
          clicked = true;
          await this.page.waitForLoadState('domcontentloaded');
          break;
        }
      }
      if (!clicked) break;
    }

  }

  /** Clicks Confirm (hidden in OPC until prior steps succeed). */
  async placeOrder() {
    await this.confirmOrder();
  }

  /** OPC often omits product title from the accessibility tree; header cart count is a stable signal. */
  async expectHeaderCartShowsItems() {
    await expect(this.page.getByRole('link', { name: /shopping cart \([1-9]/i })).toBeVisible({ timeout: 10_000 });
  }

  async expectConfirmOrderStepReachable() {
    await expect(this.page.getByRole('heading', { name: 'Confirm order' })).toBeVisible({ timeout: 15_000 });
  }
}
