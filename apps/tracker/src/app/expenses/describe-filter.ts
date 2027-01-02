import { capitalize } from '@plastik/shared/capitalize';
import { formatCents } from '@plastik/shared/cents';
import { TrackerExpensesFilter } from '@plastik/tracker/util';

/** What writes the text of a key. */
export type Translate = (key: string, params?: Record<string, unknown>) => string;

/** What it takes to write a filter down. */
export interface FilterTexts {
  /** The name of a tag by its id. */
  nameOf: (id: string) => string;
  translate: Translate;
  locale: string;
}

/**
 * Says which amounts a filter asks for.
 * @param {TrackerExpensesFilter} filter The filter.
 * @param {Translate} translate Writes the text of a key.
 * @returns {string} The text, in lower case. Empty when it takes any amount.
 */
export function describeAmount(
  { minCents, maxCents }: TrackerExpensesFilter,
  translate: Translate
): string {
  const min = minCents === null ? '' : formatCents(minCents);
  const max = maxCents === null ? '' : formatCents(maxCents);

  if (min && max) {
    return translate('expenses.filter.amount.between', { min, max });
  }

  if (min) {
    return translate('expenses.filter.amount.from', { min });
  }

  return max && translate('expenses.filter.amount.to', { max });
}

/**
 * Says what a filter asks for, in one line and without its period.
 * @param {TrackerExpensesFilter} filter The filter.
 * @param {FilterTexts} texts What writes it.
 * @returns {string} For example «Menjar o casa sense restaurants a partir de 10,00 €». Empty with no filter.
 */
export function describeFilter(
  filter: TrackerExpensesFilter,
  { nameOf, translate, locale }: FilterTexts
): string {
  const wanted = new Intl.ListFormat(locale, {
    type: filter.tagsMode === 'all' ? 'conjunction' : 'disjunction',
  }).format(filter.tags.map(nameOf));
  const names = filter.withoutTags.map(nameOf);
  const unwanted = names.length
    ? names.reduce((tags, name) => translate('expenses.filter.description.nor', { tags, name }))
    : '';
  const withoutKey = wanted ? 'without' : 'onlyWithout';
  const without =
    unwanted && translate(`expenses.filter.description.${withoutKey}`, { tags: unwanted });
  const parts = [wanted, without, describeAmount(filter, translate)];

  return capitalize(parts.filter(Boolean).join(' '), locale);
}
