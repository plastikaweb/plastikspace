import {
  ECO_ADMIN_ALLOWLIST_COLUMN_FLOORS,
  ECO_ADMIN_ALLOWLIST_MENU_COLUMN,
  ECO_ADMIN_ALLOWLIST_STATUS_COLUMN,
  ECO_ADMIN_ALLOWLIST_STICKY_MIN_REM,
  ECO_ADMIN_ALLOWLIST_TABLE_MIN_WIDTH,
  ecoAdminAllowlistColumns,
} from './eco-admin-allowlist-table.config';

describe('the allowlist columns', () => {
  const columns = (isStickyPair?: boolean) => ecoAdminAllowlistColumns(key => key, isStickyPair);
  const column = (key: string, isStickyPair?: boolean) =>
    columns(isStickyPair).find(candidate => candidate.key === key);

  it('lists the address, the day, the note, the state, the usage and the actions', () => {
    expect(columns().map(({ key }) => key)).toEqual([
      'email',
      'addedText',
      'notesText',
      ECO_ADMIN_ALLOWLIST_STATUS_COLUMN,
      'usageText',
      ECO_ADMIN_ALLOWLIST_MENU_COLUMN,
    ]);
    expect(columns().map(({ title }) => title)).toEqual([
      'allowlist.table.email',
      'allowlist.table.added',
      'allowlist.table.notes',
      'allowlist.table.status',
      'allowlist.table.usage',
      'allowlist.table.actions',
    ]);
  });

  // Tailwind generates a class only when it finds it written out, so each floor is a literal.
  it.each(Object.entries(ECO_ADMIN_ALLOWLIST_COLUMN_FLOORS))(
    'gives the column %s the class of its floor, %s rem',
    (key, floor) => {
      expect(column(key)?.cssClasses?.[0]).toContain(`min-w-[${floor}rem]`);
    }
  );

  it('scrolls below the sum of the floors', () => {
    expect(ECO_ADMIN_ALLOWLIST_TABLE_MIN_WIDTH).toBe('55rem');
  });

  it('keeps the address and the actions in place while there is room to scroll between them', () => {
    expect(ECO_ADMIN_ALLOWLIST_STICKY_MIN_REM).toBe(28);
    expect(column('email')?.sticky).toBe(true);
    expect(column(ECO_ADMIN_ALLOWLIST_MENU_COLUMN)?.stickyEnd).toBe(true);
    expect(column('email', false)?.sticky).toBe(false);
    expect(column(ECO_ADMIN_ALLOWLIST_MENU_COLUMN, false)?.stickyEnd).toBe(false);
  });

  it('orders by the address, the day it was added and the use, each under its name in the address', () => {
    expect(
      Object.fromEntries(
        columns()
          .filter(({ sorting }) => sorting)
          .map(({ key, sorting }) => [key, sorting])
      )
    ).toEqual({ email: 'adreca', addedText: 'afegida', usageText: 'us' });
  });

  it('names the actions column for a screen reader only', () => {
    expect(column(ECO_ADMIN_ALLOWLIST_MENU_COLUMN)?.isTitleVisuallyHidden).toBe(true);
    expect(columns().filter(candidate => candidate.isTitleVisuallyHidden)).toHaveLength(1);
  });

  it('prints what an administrator typed as escaped text', () => {
    expect(columns().every(({ formatting }) => formatting.type === 'TEXT')).toBe(true);
  });
});
