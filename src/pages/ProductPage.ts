import type { Product } from '../data/catalog';
import { BasePage } from './BasePage';

export type GiftCardDetails = {
  recipientName: string;
  recipientEmail: string;
  senderName: string;
  senderEmail: string;
};

export class ProductPage extends BasePage {
  readonly details = this.page.locator('.product-essential');
  readonly price = this.details.locator('[itemprop="price"]');
  readonly availability = this.details.locator('.stock .value');
  readonly quantity = this.details.getByLabel('Qty:');
  readonly addToCartButton = this.details.getByRole('button', { name: 'Add to cart' });
  readonly addToWishlistButton = this.details.getByRole('button', { name: 'Add to wishlist' });
  readonly mainImage = this.details.locator('.gallery .picture img');

  async goto(product: Product) {
    await this.open(product.path);
  }

  async addToCart(quantity?: number) {
    if (quantity !== undefined) await this.quantity.fill(String(quantity));
    await this.addToCartButton.click();
  }

  /** Ticks a radio button or checkbox of a configurable product, e.g. "400 GB". */
  async chooseOption(label: string) {
    await this.details.getByLabel(label).check();
  }

  async fillGiftCard(details: GiftCardDetails) {
    await this.details.getByLabel("Recipient's Name:").fill(details.recipientName);
    await this.details.getByLabel("Recipient's Email:").fill(details.recipientEmail);
    await this.details.getByLabel('Your Name:').fill(details.senderName);
    await this.details.getByLabel('Your Email:').fill(details.senderEmail);
  }

  async addToCompareList() {
    await this.details.getByRole('button', { name: 'Add to compare list' }).click();
    await this.page.waitForURL(/\/compareproducts$/);
  }
}
