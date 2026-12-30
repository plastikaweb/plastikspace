import { BasePocketBaseEntityNameless } from '@plastik/core/entities';

/** How an expense was paid: the values of `expenses.paymentMethod`, in the order they are offered. */
export const TRACKER_PAYMENT_METHODS = [
  'card',
  'cash',
  'bizum',
  'transfer',
  'direct_debit',
] as const;

export type TrackerPaymentMethod = (typeof TRACKER_PAYMENT_METHODS)[number];

/** The part of an expense that carries one VAT rate. Its base and its VAT add up to that part. */
export interface TrackerVatLine {
  /** The rate, in hundredths of a point: 2100 is 21 %. */
  readonly rate: number;
  readonly baseCents: number;
  readonly vatCents: number;
}

/** A record of `expenses`. */
export interface TrackerExpense extends BasePocketBaseEntityNameless {
  owner: string;
  /** The day, as `YYYY-MM-DD`. A day still to come makes it a planned expense. */
  date: string;
  /** The whole cents, VAT included; negative for a refund, never for an income. */
  amountCents: number;
  /** The ids of its tags, one at least. */
  tags: string[];
  /** Null or empty when the VAT is not known, which is not the same as a line at 0 %. */
  vatLines: TrackerVatLine[] | null;
  name: string;
  merchant: string;
  /** Empty when it was not noted. */
  paymentMethod: TrackerPaymentMethod | '';
  note: string;
  /** The id of the CSV import that created it, or empty. */
  importBatch: string;
  /** The day it went to the bin, as `YYYY-MM-DD`, or empty. */
  deletedAt: string;
}
