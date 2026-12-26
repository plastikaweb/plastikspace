import {
  MEMBER_ALLOWLIST_STATUS_CHIPS,
  MEMBERSHIP_STATUS_CHIPS,
  ORDER_CYCLE_STATUS_CHIPS,
  ORDER_STATUS_LABEL_MAP,
  PAYMENT_STATUS_CHIPS,
  TENANT_REQUEST_STATUS_CHIPS,
} from '@plastik/eco/entities';
import { missingTranslationKeys } from '@plastik/eco/util';

import ca from '../public/i18n/ca.json';
import es from '../public/i18n/es.json';

// The keys that the code builds from parts, which `yarn i18n:validate` cannot read (META-73).
const KEYS = [
  ORDER_STATUS_LABEL_MAP,
  ORDER_CYCLE_STATUS_CHIPS.labels,
  PAYMENT_STATUS_CHIPS.labels,
  MEMBERSHIP_STATUS_CHIPS.labels,
  TENANT_REQUEST_STATUS_CHIPS.labels,
  MEMBER_ALLOWLIST_STATUS_CHIPS.labels,
].flatMap(labels => Object.values(labels));

describe('translation keys built at run time', () => {
  it.each([
    ['ca', ca],
    ['es', es],
  ])('have a text in %s', (_language, texts) => {
    expect(missingTranslationKeys(texts, KEYS)).toEqual([]);
  });
});
