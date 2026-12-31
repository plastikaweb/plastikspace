import { TRACKER_TAG_COLORS, TRACKER_TAG_ICONS } from '@plastik/tracker/entities';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import ca from '../public/i18n/ca.json';

const fontIcons = readFileSync(join(__dirname, '../material-symbols.txt'), 'utf8').split(/\s+/);

/** The keys of these texts are built from the lists, so `i18n:validate` does not see one missing. */
describe('The look of the tags', () => {
  it('has a text for each color, and no other', () => {
    expect(Object.keys(ca.tags.color).sort()).toEqual(['none', ...TRACKER_TAG_COLORS].sort());
  });

  it('has a text for each icon, and no other', () => {
    expect(Object.keys(ca.tags.icon).sort()).toEqual(['none', ...TRACKER_TAG_ICONS].sort());
  });

  it.each(TRACKER_TAG_ICONS)('has %s in the font', icon => {
    expect(fontIcons).toContain(icon);
  });
});
