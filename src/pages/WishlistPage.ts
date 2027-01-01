import { BasePage } from './BasePage';

export class WishlistPage extends BasePage {
  readonly content = this.page.locator('.wishlist-content');

  async goto() {
    await this.open('/wishlist');
  }

  row(productName: string) {
    return this.page.locator('.cart-item-row').filter({
      has: this.page.getByRole('link', { name: productName, exact: true }),
    });
  }

  async moveToCart(productName: string) {
    await this.row(productName).locator('[name="addtocart"]').check();
    await this.page.getByRole('button', { name: 'Add to cart' }).click();
    await this.page.waitForURL(/\/cart$/);
  }

  async remove(productName: string) {
    await this.row(productName).locator('[name="removefromcart"]').check();
    await this.page.getByRole('button', { name: 'Update wishlist' }).click();
  }
}
