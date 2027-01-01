import { faker } from '@faker-js/faker';

export type Customer = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

export type Address = {
  country: string;
  state: string;
  city: string;
  address1: string;
  zip: string;
  phone: string;
};

/** example.com is reserved (RFC 2606), so the shop can never e-mail a real person. */
export function uniqueEmail(prefix = 'qa'): string {
  return `${prefix}.${faker.string.uuid()}@example.com`;
}

export function buildCustomer(overrides: Partial<Customer> = {}): Customer {
  return {
    // Letters only: keeps assertions free of HTML-escaped apostrophes.
    firstName: faker.string.alpha({ length: 8, casing: 'lower' }),
    lastName: faker.string.alpha({ length: 10, casing: 'lower' }),
    email: uniqueEmail(),
    password: faker.internet.password({ length: 14 }),
    ...overrides,
  };
}

export function buildAddress(overrides: Partial<Address> = {}): Address {
  return {
    country: 'United States',
    state: 'Texas',
    city: 'Austin',
    address1: `${faker.number.int({ min: 1, max: 9999 })} Automation Street`,
    zip: '78701',
    phone: '5125550100',
    ...overrides,
  };
}
