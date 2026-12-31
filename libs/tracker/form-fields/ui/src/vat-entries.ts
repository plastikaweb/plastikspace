import { TrackerVatLine } from '@plastik/tracker/entities';
import { breakDownVat, TrackerVatBreakdown, TrackerVatEntry } from '@plastik/tracker/util';

/** The rates that are always offered, in hundredths of a point: 2100 is 21 %. */
export const COMMON_VAT_RATES: readonly number[] = [2100, 1000, 400];

const PERCENTAGE = new Intl.NumberFormat('ca', { maximumFractionDigits: 2 });

/**
 * Writes a rate: `21 %`, `5,5 %`.
 * @param {number} rate The rate, in hundredths of a point.
 * @returns {string} The rate, with a no-break space before the sign.
 */
export function formatVatRate(rate: number): string {
  return `${PERCENTAGE.format(rate / 100)}\u00A0%`;
}

/**
 * What a person would have filled in to get some saved lines. When the lines cover the whole amount,
 * the last base is the calculated one, so that it follows the amount if it changes.
 * @param {number | null} amountCents The amount they were saved with.
 * @param {readonly TrackerVatLine[]} lines The saved lines.
 * @returns {TrackerVatEntry[]} One entry per line.
 */
export function vatEntriesOf(
  amountCents: number | null,
  lines: readonly TrackerVatLine[]
): TrackerVatEntry[] {
  const totalCents = lines.reduce((sum, { baseCents, vatCents }) => sum + baseCents + vatCents, 0);

  return lines.map(({ rate, baseCents }, index) => ({
    rate,
    baseCents:
      totalCents === amountCents && index === lines.length - 1 ? null : Math.abs(baseCents),
  }));
}

/**
 * Shares the amount out, and calculates a base only when it is the only one missing. With two missing
 * nobody knows how much is of each rate, and giving it all to one would be made up.
 * @param {number | null} amountCents The amount, negative for a refund.
 * @param {readonly TrackerVatEntry[]} entries What was filled in.
 * @returns {TrackerVatBreakdown} The lines, null for the ones that are not known.
 */
export function shareVat(
  amountCents: number | null,
  entries: readonly TrackerVatEntry[]
): TrackerVatBreakdown {
  const breakdown = breakDownVat(amountCents, entries);

  if (entries.filter(({ baseCents }) => baseCents === null).length < 2) {
    return breakdown;
  }

  return {
    ...breakdown,
    lines: breakdown.lines.map((line, index) => (entries[index].baseCents === null ? null : line)),
  };
}

/**
 * What is saved of a breakdown: the lines that are known, less the ones with a base of zero.
 * @param {TrackerVatBreakdown} breakdown The amount, shared out.
 * @returns {TrackerVatLine[] | null} Null when no line is known, or when they go past the amount: the
 * expense is saved with its VAT not broken down, which is not the same as 0 %.
 */
export function vatLinesToSave({
  lines,
  excessCents,
}: TrackerVatBreakdown): TrackerVatLine[] | null {
  const known = excessCents
    ? []
    : lines.filter((line): line is TrackerVatLine => !!line?.baseCents);

  return known.length ? known : null;
}

/**
 * Whether two breakdowns are the same. An empty one is as good as none.
 * @param {TrackerVatLine[] | null | undefined} one A breakdown.
 * @param {TrackerVatLine[] | null | undefined} other Another one.
 * @returns {boolean} Line by line, in order.
 */
export function isSameVat(
  one: readonly TrackerVatLine[] | null | undefined,
  other: readonly TrackerVatLine[] | null | undefined
): boolean {
  const others = other ?? [];

  return (
    (one ?? []).length === others.length &&
    (one ?? []).every(
      ({ rate, baseCents, vatCents }, index) =>
        rate === others[index].rate &&
        baseCents === others[index].baseCents &&
        vatCents === others[index].vatCents
    )
  );
}
