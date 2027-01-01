import { roundCents, splitVat, vatOfBase } from '@plastik/shared/cents';
import { TrackerVatLine } from '@plastik/tracker/entities';

const PERCENTAGE = new Intl.NumberFormat('ca', { maximumFractionDigits: 2 });

/** What a person fills in for one VAT rate of a purchase. */
export interface TrackerVatEntry {
  /** The rate, in hundredths of a point: 2100 is 21 %. */
  readonly rate: number;
  /** The base they typed, or null to have it worked out. Its sign does not matter. */
  readonly baseCents: number | null;
}

/** An amount shared out: its lines plus what remains, less the excess, always add up to it. */
export interface TrackerVatBreakdown {
  /** One per entry, in the same order; null while there is nothing to work it out from. */
  readonly lines: readonly (TrackerVatLine | null)[];
  /** The part no line covers. It is not broken down, which is not the same as 0 %. */
  readonly remainingCents: number;
  /**
   * How far the lines go past the amount, with its sign: negative for a refund. Other than zero, they
   * cannot be saved as they are.
   */
  readonly excessCents: number;
}

/**
 * Writes a rate: `21 %`, `5,5 %`.
 * @param {number} rate The rate, in hundredths of a point.
 * @returns {string} The rate, with a no-break space before the sign.
 */
export function formatVatRate(rate: number): string {
  return `${PERCENTAGE.format(rate / 100)}\u00A0%`;
}

/**
 * Shares an amount out among its VAT rates. The last entry with no base takes all that is left. When
 * every base is typed, a difference of up to a cent per line is rounding and goes to the last VAT.
 * @param {number | null} amountCents The amount, VAT included; negative for a refund, whose lines and
 * figures are negative too. Null while it is not known.
 * @param {readonly TrackerVatEntry[]} entries What was filled in.
 * @returns {TrackerVatBreakdown} The lines, and what is missing or left over.
 */
export function breakDownVat(
  amountCents: number | null,
  entries: readonly TrackerVatEntry[]
): TrackerVatBreakdown {
  if (!amountCents) {
    return { lines: entries.map(() => null), remainingCents: 0, excessCents: 0 };
  }

  const lines = entries.map(typedLine);
  const openIndex = entries.findLastIndex(({ baseCents }) => baseCents === null);
  const taxedIndex = entries.findLastIndex(({ rate }) => rate > 0);
  const taxedLine = lines[taxedIndex];
  let leftCents = Math.abs(amountCents) - sumLines(lines);

  if (openIndex >= 0 && leftCents > 0) {
    const { rate } = entries[openIndex];

    lines[openIndex] = { rate, ...splitVat(leftCents, rate) };
    leftCents = 0;
  } else if (openIndex < 0 && taxedLine && isRounding(leftCents, taxedLine, lines.length)) {
    lines[taxedIndex] = { ...taxedLine, vatCents: taxedLine.vatCents + leftCents };
    leftCents = 0;
  }

  const withSign = (cents: number) => roundCents(amountCents < 0 ? -cents : cents);

  return {
    lines: lines.map(
      line =>
        line && {
          rate: line.rate,
          baseCents: withSign(line.baseCents),
          vatCents: withSign(line.vatCents),
        }
    ),
    remainingCents: withSign(Math.max(0, leftCents)),
    excessCents: withSign(Math.max(0, -leftCents)),
  };
}

/**
 * The line of a typed base, as if the amount were positive.
 * @param {TrackerVatEntry} entry What was filled in.
 * @returns {TrackerVatLine | null} The line, or null with no base.
 */
function typedLine({ rate, baseCents }: TrackerVatEntry): TrackerVatLine | null {
  if (baseCents === null) {
    return null;
  }

  const base = Math.abs(baseCents);

  return { rate, baseCents: base, vatCents: vatOfBase(base, rate) };
}

/**
 * What some lines add up to.
 * @param {readonly (TrackerVatLine | null)[]} lines The lines; an empty one adds nothing.
 * @returns {number} The cents, VAT included.
 */
function sumLines(lines: readonly (TrackerVatLine | null)[]): number {
  return lines.reduce((sum, line) => sum + (line ? line.baseCents + line.vatCents : 0), 0);
}

/**
 * Whether a difference is small enough to come from rounding each line.
 * @param {number} leftCents The amount less the lines.
 * @param {TrackerVatLine} line The line that would take it.
 * @param {number} lineCount How many lines were rounded.
 * @returns {boolean} False when it would leave the line with a negative VAT.
 */
function isRounding(leftCents: number, line: TrackerVatLine, lineCount: number): boolean {
  return Math.abs(leftCents) <= lineCount && line.vatCents + leftCents >= 0;
}
