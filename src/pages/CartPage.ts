import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly content = this.page.locator('.order-summary-content');
  readonly rows = this.page.locator('.cart-item-row');
  /** Guests only get a sub-total: the order total needs a shipping address. */
  readonly subTotal = this.page
    .locator('.cart-total tr')
    .filter({ hasText: 'Sub-Total:' })
    .locator('.product-price');
  readonly couponMessage = this.page.locator('.coupon-box .message');
  readonly shippingOptions = this.page.locator('.shipping-results .option-name');
  readonly termsDialog = this.page.getByRole('dialog', { name: 'Terms of service' });
  private readonly checkoutButton = this.page.locator('#checkout');

  async goto() {
    await this.open('/cart');
  }

  row(productName: string) {
    return this.rows.filter({
      has: this.page.getByRole('link', { name: productName, exact: true }),
    });
  }

  quantity(productName: string) {
    return this.row(productName).locator('.qty-input');
  }

  subtotal(productName: string) {
    return this.row(productName).locator('.product-subtotal');
  }

  async updateQuantity(productName: string, quantity: number) {
    await this.quantity(productName).fill(String(quantity));
    await this.update();
  }

  async remove(productName: string) {
    await this.row(productName).getByRole('checkbox').check();
    await this.update();
  }

  async applyCoupon(code: string) {
    await this.page.locator('.discount-coupon-code').fill(code);
    await this.page.getByRole('button', { name: 'Apply coupon' }).click();
  }

  async estimateShipping(country: string, state: string, zip: string) {
    await this.page.getByLabel('Country:').selectOption({ label: country });
    await this.page.getByLabel('State / province:').selectOption({ label: state });
    await this.page.getByLabel('Zip / postal code:').fill(zip);
    await this.page.getByRole('button', { name: 'Estimate shipping' }).click();
  }

  async acceptTerms() {
    await this.page.locator('#termsofservice').check();
  }

  async checkout() {
    await this.checkoutButton.click();
  }

  private async update() {
    await this.page.getByRole('button', { name: 'Update shopping cart' }).click();
  }
}
