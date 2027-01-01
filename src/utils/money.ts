/**
 * Parses a shop price such as "1590.00" into integer cents, so totals can be
 * compared without floating point rounding errors.
 */
export function toCents(price: string): number {
  const match = /\d+(?:\.\d{1,2})?/.exec(price.replaceAll(',', ''));
  if (!match) throw new Error(`Not a price: "${price}"`);
  return Math.round(Number(match[0]) * 100);
}
