import { BasePage } from './BasePage';

/** Order history and the details of a single order. */
export class OrdersPage extends BasePage {
  readonly overview = this.page.locator('.order-overview');
  readonly products = this.page.locator('.section.products');

  async goto() {
    await this.open('/customer/orders');
  }

  order(orderNumber: string) {
    return this.page.locator('.order-item').filter({ hasText: `Order Number: ${orderNumber}` });
  }

  async openDetails(orderNumber: string) {
    await this.order(orderNumber).getByRole('button', { name: 'Details' }).click();
    await this.page.waitForURL(`**/orderdetails/${orderNumber}`);
  }

  async reorder() {
    await this.page.getByRole('button', { name: 'Re-order' }).click();
    await this.page.waitForURL(/\/cart$/);
  }
}
