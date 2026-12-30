/** Digits with an optional decimal comma, with thousands points, or with a decimal point. */
const AMOUNT =
  /^(?<sign>[-−+]?)\s*(?:(?<whole>\d+|[1-9]\d{0,2}(?:\.\d{3})+)(?:,(?<decimals>\d{1,2}))?|(?<pointWhole>\d+)\.(?<pointDecimals>\d{1,2}))\s*€?$/u;

const PERCENTAGE = /^(?<whole>\d{1,3})(?:[.,](?<decimals>\d{1,2}))?\s*%?$/;

/** 100 % in hundredths of a percentage point, the unit of every rate here (2100 is 21 %). */
const WHOLE_RATE = 10_000;

/** Prints the digits only: Intl writes a hyphen for a negative amount, not the minus sign. */
const EUROS = new Intl.NumberFormat('ca', { style: 'currency', currency: 'EUR' });

/** An amount with VAT included, split in two that always add up to it. */
export interface VatSplit {
  readonly baseCents: number;
  readonly vatCents: number;
}

/**
 * Reads an amount in euros as a person types it: `1.234,5`, `12.40`, `-39,90`, `12 €`.
 * A point followed by three digits separates thousands (`1.234` is 1234 €).
 * @param {string} text The text.
 * @returns {number | null} The whole cents, or null when it is not an amount: letters, a date, more
 * than two decimals or a number too large to be exact.
 */
export function parseCents(text: string): number | null {
  const groups = AMOUNT.exec(text.trim())?.groups;

  if (!groups) {
    return null;
  }

  const whole = (groups['whole'] ?? groups['pointWhole']).replaceAll('.', '');
  const decimals = groups['decimals'] ?? groups['pointDecimals'] ?? '';
  const cents = Number(whole + decimals.padEnd(2, '0'));

  if (!Number.isSafeInteger(cents)) {
    return null;
  }

  return groups['sign'] === '-' || groups['sign'] === '−' ? negate(cents) : cents;
}

/**
 * Writes an amount in euros the Catalan way, with the minus sign U+2212: `−1.234,56 €`.
 * @param {number} cents The whole cents.
 * @returns {string} The amount, with a no-break space before the euro sign.
 */
export function formatCents(cents: number): string {
  return `${cents < 0 ? '−' : ''}${EUROS.format(Math.abs(cents) / 100)}`;
}

/**
 * Reads a percentage from 0 to 100, with up to two decimals: `21`, `5,5 %`, `5.25`.
 * @param {string} text The text.
 * @returns {number | null} The hundredths of a point (2100 is 21 %), or null when it is not one.
 */
export function parsePercentage(text: string): number | null {
  const groups = PERCENTAGE.exec(text.trim())?.groups;

  if (!groups) {
    return null;
  }

  const rate = Number(groups['whole'] + (groups['decimals'] ?? '').padEnd(2, '0'));

  return rate <= WHOLE_RATE ? rate : null;
}

/**
 * Rounds to whole cents, a half away from zero, so that a refund rounds as the purchase did.
 * `Math.round` alone takes −2.5 to −2, and gives −0 for a small negative number.
 * @param {number} value The cents, with decimals.
 * @returns {number} The whole cents.
 */
export function roundCents(value: number): number {
  const rounded = Math.round(Math.abs(value));

  return value < 0 ? negate(rounded) : rounded;
}

/**
 * Splits an amount with VAT included into its base, rounded to the cent, and the rest.
 * @param {number} totalCents The amount, in whole cents; negative for a refund.
 * @param {number} rate The VAT rate, in hundredths of a point.
 * @returns {VatSplit} The base and the VAT, which add up to the amount.
 */
export function splitVat(totalCents: number, rate: number): VatSplit {
  const baseCents = roundCents((totalCents * WHOLE_RATE) / (WHOLE_RATE + rate));

  return { baseCents, vatCents: totalCents - baseCents };
}

/**
 * The VAT of a base.
 * @param {number} baseCents The base, in whole cents.
 * @param {number} rate The VAT rate, in hundredths of a point.
 * @returns {number} The VAT, in whole cents.
 */
export function vatOfBase(baseCents: number, rate: number): number {
  return roundCents((baseCents * rate) / WHOLE_RATE);
}

/**
 * Changes the sign of an amount without ever giving −0, which `Object.is` and a test tell from 0.
 * @param {number} cents The cents.
 * @returns {number} The opposite amount.
 */
function negate(cents: number): number {
  return cents === 0 ? 0 : -cents;
}
