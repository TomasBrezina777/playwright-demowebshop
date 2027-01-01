import { BaseComponent } from './BaseComponent';

/** Header shared by every page: account links, cart, wishlist and search. */
export class Header extends BaseComponent {
  private readonly links = this.page.locator('.header-links');
  readonly cartLink = this.links.getByRole('link', { name: /^shopping cart/i });
  readonly cartCount = this.links.locator('.cart-qty');
  readonly wishlistCount = this.links.locator('.wishlist-qty');
  readonly accountLink = this.links.locator('.account');
  readonly loginLink = this.links.getByRole('link', { name: 'Log in' });
  readonly logoutLink = this.links.getByRole('link', { name: 'Log out' });
  readonly miniCart = this.page.locator('#flyout-cart');
  readonly searchBox = this.page.locator('#small-searchterms');
  readonly suggestions = this.page.locator('.ui-autocomplete .ui-menu-item');

  async goHome() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
  }

  async search(term: string) {
    await this.searchBox.fill(term);
    await this.submitSearch();
  }

  async submitSearch() {
    await this.page.locator('.search-box-button').click();
  }

  /** Types key by key, because the suggestions react to keyboard events. */
  async typeSearchTerm(term: string) {
    await this.searchBox.click();
    await this.searchBox.pressSequentially(term, { delay: 30 });
  }

  async openMenuItem(parent: string, child: string) {
    const menu = this.page.locator('.top-menu');
    await menu.getByRole('link', { name: parent, exact: true }).hover();
    await menu.getByRole('link', { name: child, exact: true }).click();
  }
}
