import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { Product } from '../data/catalog';
import type { Customer } from '../data/customer';

export type CartResponse = {
  success?: boolean;
  message?: string | string[];
  redirect?: string;
  updatetopcartsectionhtml?: string;
  updatetopwishlistsectionhtml?: string;
};

export type SearchSuggestion = { label: string; producturl: string };
export type State = { id: number; name: string };

const LIST_TYPE = { cart: 1, wishlist: 2 } as const;
type ListType = keyof typeof LIST_TYPE;

/**
 * Client for the HTTP endpoints the storefront itself uses. Serves two purposes:
 * testing those endpoints directly, and arranging state quickly for UI tests.
 */
export class ShopApi {
  constructor(private readonly request: APIRequestContext) {}

  /** One-click add, as used by the product tiles on listing pages. */
  async addFromCatalog(productId: number, quantity = 1, list: ListType = 'cart') {
    const response = await this.request.post(
      `/addproducttocart/catalog/${productId}/${LIST_TYPE[list]}/${quantity}`,
    );
    return this.json<CartResponse>(response);
  }

  /** Form-based add, as used by the product detail page. */
  async addFromDetails(productId: number, quantity: string) {
    const response = await this.request.post(
      `/addproducttocart/details/${productId}/${LIST_TYPE.cart}`,
      { form: { [`addtocart_${productId}.EnteredQuantity`]: quantity } },
    );
    return this.json<CartResponse>(response);
  }

  /** Arrange step: fails loudly if the product does not end up in the list. */
  async seed(product: Product, quantity = 1, list: ListType = 'cart') {
    const body = await this.addFromCatalog(product.id, quantity, list);
    expect(body.success, `add "${product.name}" to ${list}: ${String(body.message)}`).toBe(true);
  }

  async searchSuggestions(term: string) {
    const response = await this.request.get('/catalog/searchtermautocomplete', {
      params: { term },
    });
    return this.json<SearchSuggestion[]>(response);
  }

  async statesOf(countryId: number) {
    const response = await this.request.get('/country/getstatesbycountryid', {
      params: { countryId, addEmptyStateIfRequired: true },
    });
    return this.json<State[]>(response);
  }

  /** Registers the customer. The shop signs the session in as part of registration. */
  async register(customer: Customer) {
    const form = await (await this.request.get('/register')).text();
    const token = /name="__RequestVerificationToken"[^>]*value="([^"]+)"/.exec(form)?.[1];
    expect(token, 'anti-forgery token on the registration form').toBeTruthy();

    const response = await this.request.post('/register', {
      form: {
        __RequestVerificationToken: token!,
        FirstName: customer.firstName,
        LastName: customer.lastName,
        Email: customer.email,
        Password: customer.password,
        ConfirmPassword: customer.password,
        'register-button': 'Register',
      },
    });
    expect(response.url(), 'registration should succeed').toContain('/registerresult');
  }

  async logout() {
    await expect(await this.request.get('/logout')).toBeOK();
  }

  private async json<T>(response: APIResponse): Promise<T> {
    await expect(response).toBeOK();
    return (await response.json()) as T;
  }
}
