export type Product = {
  id: number;
  name: string;
  path: string;
  /** Unit price in cents. */
  price: number;
};

/** Products the suite relies on. IDs, names and prices are fixed on the demo shop. */
export const products = {
  book: { id: 13, name: 'Computing and Internet', path: '/computing-and-internet', price: 10_00 },
  fiction: { id: 45, name: 'Fiction', path: '/fiction', price: 24_00 },
  laptop: { id: 31, name: '14.1-inch Laptop', path: '/141-inch-laptop', price: 1590_00 },
  smartphone: { id: 43, name: 'Smartphone', path: '/smartphone', price: 100_00 },
  configurableComputer: {
    id: 16,
    name: 'Build your own computer',
    path: '/build-your-own-computer',
    price: 1200_00,
  },
  virtualGiftCard: {
    id: 2,
    name: '$25 Virtual Gift Card',
    path: '/25-virtual-gift-card',
    price: 25_00,
  },
  /** Listed in the catalog, but the shop does not offer it for sale. */
  notForSale: { id: 27, name: 'Science', path: '/science', price: 51_00 },
} as const satisfies Record<string, Product>;

export const categories = [
  { name: 'Books', path: '/books' },
  { name: 'Apparel & Shoes', path: '/apparel-shoes' },
  { name: 'Digital downloads', path: '/digital-downloads' },
  { name: 'Jewelry', path: '/jewelry' },
  { name: 'Gift Cards', path: '/gift-cards' },
] as const;

export const parentCategories = [
  { name: 'Computers', path: '/computers', children: ['Desktops', 'Notebooks', 'Accessories'] },
  { name: 'Electronics', path: '/electronics', children: ['Camera, photo', 'Cell phones'] },
] as const;
