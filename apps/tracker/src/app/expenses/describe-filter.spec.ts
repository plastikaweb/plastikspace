import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { onlyPeriod, TrackerExpensesFilter } from '@plastik/tracker/util';

import { describeFilter } from './describe-filter';

registerLocaleData(localeCa);

describe('describeFilter', () => {
  const TEXTS: Record<string, string> = {
    'expenses.filter.description.without': 'sense {tags}',
    'expenses.filter.description.onlyWithout': 'tot sense {tags}',
    'expenses.filter.description.nor': '{tags} ni {name}',
    'expenses.filter.amount.from': 'a partir de {min}',
    'expenses.filter.amount.to': 'fins a {max}',
    'expenses.filter.amount.between': 'de {min} a {max}',
  };
  const describeIt = (changes: Partial<TrackerExpensesFilter>): string =>
    describeFilter(
      { ...onlyPeriod({ kind: 'all' }), ...changes },
      {
        nameOf: id => id,
        locale: 'ca',
        translate: (key, params = {}) =>
          TEXTS[key].replace(/\{(\w+)\}/g, (_, name: string) => `${params[name]}`),
      }
    ).replaceAll('\u00a0', ' ');

  it.each<[string, Partial<TrackerExpensesFilter>]>([
    ['', {}],
    ['Menjar', { tags: ['menjar'] }],
    ['Menjar o casa', { tags: ['menjar', 'casa'] }],
    ['Menjar, casa i llum', { tags: ['menjar', 'casa', 'llum'], tagsMode: 'all' }],
    ['Menjar sense restaurants', { tags: ['menjar'], withoutTags: ['restaurants'] }],
    ['Tot sense casa ni llum', { withoutTags: ['casa', 'llum'] }],
    ['Tot sense casa ni llum ni gas', { withoutTags: ['casa', 'llum', 'gas'] }],
    ['A partir de 10,00 €', { minCents: 1000 }],
    ['Fins a 0,00 €', { maxCents: 0 }],
    ['Menjar de 10,00 € a 20,00 €', { tags: ['menjar'], minCents: 1000, maxCents: 2000 }],
  ])('says «%s»', (text, changes) => {
    expect(describeIt(changes)).toBe(text);
  });
});
