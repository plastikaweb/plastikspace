import { FormattingTypes } from '@plastik/shared/formatters';
import { TableColumnFormatting } from '@plastik/shared/table/entities';

import { ECO_ADMIN_ALLOWLIST_SORT_SLUGS, EcoAdminAllowlistRow } from './eco-admin-allowlist-view';

/** The keys of the two columns the page draws with a template of its own. */
export const ECO_ADMIN_ALLOWLIST_STATUS_COLUMN = 'status';
export const ECO_ADMIN_ALLOWLIST_MENU_COLUMN = 'menu';

/**
 * The narrowest each column gets, in rem. The table never hides a column: below the sum of these
 * it scrolls sideways between the address and the actions, which stay in place (DESIGN-BRIEF, DS
 * §13-ter). Each figure is also written as a literal class in the columns below, because Tailwind
 * only generates the classes it finds written out; the spec keeps the two in step.
 */
export const ECO_ADMIN_ALLOWLIST_COLUMN_FLOORS = {
  email: 13,
  addedText: 7,
  notesText: 10,
  status: 9.5,
  usageText: 10,
  menu: 5.5,
} as const;

/** The width below which the allowlist table scrolls sideways, for `--plastik-mdc-table-min-width`. */
export const ECO_ADMIN_ALLOWLIST_TABLE_MIN_WIDTH = `${Object.values(
  ECO_ADMIN_ALLOWLIST_COLUMN_FLOORS
).reduce((sum, floor) => sum + floor, 0)}rem`;

/**
 * The narrowest table, in rem, that keeps the address and the actions in place while it scrolls:
 * the room of the two and of the state between them (DESIGN-BRIEF, DS §13-ter, clause 9). Below
 * it the pair would leave nothing to scroll, so every column scrolls.
 */
export const ECO_ADMIN_ALLOWLIST_STICKY_MIN_REM =
  ECO_ADMIN_ALLOWLIST_COLUMN_FLOORS.email +
  ECO_ADMIN_ALLOWLIST_COLUMN_FLOORS.status +
  ECO_ADMIN_ALLOWLIST_COLUMN_FLOORS.menu;

/**
 * The columns of the allowlist table.
 *
 * Every text an administrator typed (address, note) goes through the `TEXT` formatting, which
 * escapes it; `CUSTOM` would not. The state and the actions are drawn by templates of the page,
 * and their `TEXT` formatting is only what the table would show without them.
 *
 * The address, the day it was added and its use can order the list. The server does it: a column's
 * `sorting` is its name in the `ordre` query parameter, never a property of the row.
 * @param {(key: string) => string} translate Translates a column title.
 * @param {boolean} isStickyPair Whether the address and the actions stay in place.
 * @returns {TableColumnFormatting<EcoAdminAllowlistRow, FormattingTypes>[]} The columns, in order.
 */
export function ecoAdminAllowlistColumns(
  translate: (key: string) => string,
  isStickyPair = true
): TableColumnFormatting<EcoAdminAllowlistRow, FormattingTypes>[] {
  const title = (key: string) => translate(`allowlist.table.${key}`) as Capitalize<string>;

  return [
    {
      key: 'email',
      title: title('email'),
      pathToKey: 'email',
      sorting: ECO_ADMIN_ALLOWLIST_SORT_SLUGS.email,
      sticky: isStickyPair,
      cssClasses: ['min-w-[13rem]', '[overflow-wrap:anywhere]'],
      formatting: { type: 'TEXT' },
    },
    {
      key: 'addedText',
      title: title('added'),
      pathToKey: 'addedText',
      sorting: ECO_ADMIN_ALLOWLIST_SORT_SLUGS.created,
      cssClasses: ['min-w-[7rem] max-w-[7rem]'],
      formatting: { type: 'TEXT' },
    },
    {
      key: 'notesText',
      title: title('notes'),
      pathToKey: 'notesText',
      cssClasses: ['min-w-[10rem]', 'min-w-0 truncate'],
      formatting: { type: 'TEXT' },
    },
    {
      key: ECO_ADMIN_ALLOWLIST_STATUS_COLUMN,
      title: title('status'),
      pathToKey: 'status',
      cssClasses: ['min-w-[9.5rem] max-w-[9.5rem]'],
      formatting: { type: 'TEXT' },
    },
    {
      key: 'usageText',
      title: title('usage'),
      pathToKey: 'usageText',
      sorting: ECO_ADMIN_ALLOWLIST_SORT_SLUGS.usedAt,
      cssClasses: ['min-w-[10rem]', 'min-w-0 truncate'],
      formatting: { type: 'TEXT' },
    },
    {
      key: ECO_ADMIN_ALLOWLIST_MENU_COLUMN,
      title: title('actions'),
      pathToKey: 'id',
      stickyEnd: isStickyPair,
      isTitleVisuallyHidden: true,
      cssClasses: ['min-w-[5.5rem] max-w-[5.5rem] justify-end'],
      formatting: { type: 'TEXT' },
    },
  ];
}
