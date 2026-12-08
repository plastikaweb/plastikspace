import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { LOCALE_ID } from '@angular/core';
import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService } from '@ngx-translate/core';
import type { EcoMemberAllowlistEntry } from '@plastik/eco/entities';
import { ecoAdminAllowlistStore } from '@plastik/eco-admin/members/data-access';
import {
  ecoMemberAllowlistEntryOf,
  mockEcoAdminAllowlistStore,
} from '@plastik/eco-admin/members/data-access/testing';
import { of, Subject } from 'rxjs';
import { axe } from 'vitest-axe';

import {
  ECO_ADMIN_ALLOWLIST_COMPACT_MAX_REM,
  EcoAdminAllowlistComponent,
} from './eco-admin-allowlist.component';
import { EcoAdminAllowlistActionsService } from './eco-admin-allowlist-actions.service';
import { provideEcoAdminMembersFormly } from './eco-admin-members-formly.providers';
import { ECO_ADMIN_MEMBERS_TITLE_ID } from './eco-admin-members-title';

registerLocaleData(localeCa);

const USED_AT = '2026-08-14 18:05:00.000Z';

/** The order of a first visit. */
const NEWEST = { field: 'created', direction: 'desc' } as const;

describe('EcoAdminAllowlistComponent', () => {
  let store: ReturnType<typeof mockEcoAdminAllowlistStore>;
  let harness: RouterTestingHarness;
  let heading: HTMLElement;
  let added: Subject<void>;
  const add = vi.fn();
  const write = vi.fn();

  const pending = ecoMemberAllowlistEntryOf('pending', { notes: 'Assemblea de novembre' });
  const linked = ecoMemberAllowlistEntryOf('linked', {
    usedAt: USED_AT,
    user: 'u1',
    expand: { user: { id: 'u1', name: 'Aina Torrent' } },
  });
  const orphan = ecoMemberAllowlistEntryOf('orphan', { usedAt: USED_AT, user: '' });
  const revoked = ecoMemberAllowlistEntryOf('revoked', { revoked: true });

  const host = () => harness.routeNativeElement as HTMLElement;
  const url = () => TestBed.inject(Router).url;
  const settle = async () => {
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
  };
  // Draws the table, which the shared component defers until the browser is idle.
  const renderTable = async () => {
    for (const block of await harness.fixture.getDeferBlocks()) {
      await block.render(DeferBlockState.Complete);
    }

    await settle();
  };
  const open = async (address = '/') => {
    await harness.navigateByUrl(address, EcoAdminAllowlistComponent);
    await settle();
    await renderTable();
  };
  // Puts rows on the list as a page that was read, counted under «Totes».
  const list = (rows: EcoMemberAllowlistEntry[], total = rows.length) => {
    store.rows.set(rows);
    store.total.set(total);
    store.counts.set({ ALL: total, PENDING: 1, CONSUMED: 2, REVOKED: 1 });
    store.query.set({ page: 1, perPage: 25, search: '', state: 'ALL', sort: NEWEST });
  };
  const rows = () => Array.from(host().querySelectorAll('mat-row'));
  const cells = (row: number) =>
    Array.from(rows()[row].querySelectorAll('mat-cell')).map(cell => cell.textContent?.trim());
  const trigger = (id: string) =>
    host().querySelector<HTMLButtonElement>(`#eco-admin-allowlist-actions-${id}`);
  const chipOptions = () => Array.from(host().querySelectorAll('mat-chip-option'));
  const selectedChips = () =>
    chipOptions().map(chip => chip.classList.contains('mat-mdc-chip-selected'));
  const chooseChip = async (index: number) => {
    chipOptions()[index].querySelector<HTMLElement>('button')?.click();
    await settle();
  };
  const headers = () => Array.from(host().querySelectorAll<HTMLElement>('mat-header-cell'));
  const sortBy = async (column: number) => {
    headers()[column].click();
    await settle();
  };
  const filterMenu = () => host().querySelector<HTMLButtonElement>('.allowlist-filter-menu');
  const searchInput = () => host().querySelector('.allowlist-search input') as HTMLInputElement;
  const search = async (value: string) => {
    searchInput().value = value;
    searchInput().dispatchEvent(new Event('input'));
    // The search answers after its 300 ms debounce.
    await new Promise(resolve => setTimeout(resolve, 350));
    await settle();
  };
  const button = (text: string) =>
    Array.from(host().querySelectorAll<HTMLButtonElement>('button')).find(candidate =>
      candidate.textContent?.includes(text)
    );
  const menuItems = () =>
    Array.from(document.querySelectorAll<HTMLButtonElement>('.mat-mdc-menu-item'));
  const openMenu = async (id: string) => {
    trigger(id)?.click();
    await settle();

    return menuItems().map(entry => entry.textContent?.trim());
  };
  const state = () => host().querySelector('.allowlist-state');
  const empty = () => host().querySelector('.allowlist-empty');

  beforeEach(async () => {
    store = mockEcoAdminAllowlistStore();
    added = new Subject();
    add.mockReset().mockReturnValue(of(0));
    write.mockReset().mockReturnValue(of(undefined));
    heading = document.createElement('h1');
    heading.id = ECO_ADMIN_MEMBERS_TITLE_ID;
    heading.tabIndex = -1;
    document.body.append(heading);

    TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [
        provideRouter([
          {
            path: '',
            component: EcoAdminAllowlistComponent,
            providers: [provideEcoAdminMembersFormly()],
          },
        ]),
        provideTranslateService(),
        { provide: LOCALE_ID, useValue: 'ca' },
        { provide: ecoAdminAllowlistStore, useValue: store },
        {
          provide: EcoAdminAllowlistActionsService,
          useValue: { add, write, added$: added.asObservable() },
        },
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    heading.remove();
    vi.unstubAllGlobals();
  });

  describe('what it reads', () => {
    it('reads the first page of every address when it opens', async () => {
      await open('/');

      expect(store.load).toHaveBeenCalledTimes(1);
      expect(store.load).toHaveBeenCalledWith({
        page: 1,
        perPage: 25,
        search: '',
        state: 'ALL',
        sort: NEWEST,
      });
    });

    it('reads the filter, the page and its size from the address', async () => {
      await open('/?estat=revocades&page=3&perPage=50');

      expect(store.load).toHaveBeenCalledWith({
        page: 3,
        perPage: 50,
        search: '',
        state: 'REVOKED',
        sort: NEWEST,
      });
    });

    it('falls back to every address and 25 a page for values it does not know', async () => {
      await open('/?estat=totes&page=-2&perPage=7');

      expect(store.load).toHaveBeenCalledWith({
        page: 1,
        perPage: 25,
        search: '',
        state: 'ALL',
        sort: NEWEST,
      });
    });

    it('reads the same page again once the store was emptied by a change of cooperative', async () => {
      await open('/?estat=pendents');
      store.status.set('idle');
      await settle();

      expect(store.load).toHaveBeenCalledTimes(2);
      expect(store.load).toHaveBeenLastCalledWith({
        page: 1,
        perPage: 25,
        search: '',
        state: 'PENDING',
        sort: NEWEST,
      });
    });

    it('does not read again when a load only changes its status', async () => {
      await open('/');
      store.status.set('loading');
      await settle();
      store.status.set('loaded');
      await settle();

      expect(store.load).toHaveBeenCalledTimes(1);
    });

    it('empties the store when the screen is left', async () => {
      await open('/');
      harness.fixture.destroy();

      expect(store.clear).toHaveBeenCalledTimes(1);
    });
  });

  describe('its states', () => {
    it('shows the shape of the list until the first page arrives, and says it is loading', async () => {
      store.status.set('loading');
      await open('/');

      // The shape of the list, hidden from a screen reader, which hears the region instead.
      expect(host().querySelector('.allowlist-skeleton')?.getAttribute('aria-hidden')).toBe('true');
      expect(host().querySelectorAll('.allowlist-skeleton-row')).toHaveLength(6);
      expect(host().querySelector('p[role="status"]')?.textContent?.trim()).toBe(
        'allowlist.list.loading'
      );
      // Nothing to act on yet: no button, no search, no table.
      expect(host().querySelector('button')).toBeNull();
      expect(host().querySelector('plastik-shared-form-feature')).toBeNull();
      expect(host().querySelector('plastik-shared-table')).toBeNull();
    });

    it('says the first page failed, and reads it again on «Torna-ho a provar»', async () => {
      store.status.set('error');
      await open('/');

      expect(state()?.getAttribute('role')).toBe('alert');
      expect(state()?.textContent).toContain('allowlist.list.loadError');

      button('allowlist.list.retry')?.click();

      expect(store.reload).toHaveBeenCalledTimes(1);
    });

    it('explains an empty list and offers to add addresses, with no filters', async () => {
      list([]);
      await open('/');

      expect(empty()?.querySelector('h2')?.textContent).toContain('allowlist.empty.title');
      expect(empty()?.textContent).toContain('allowlist.empty.body');
      // One way in, not two: the empty state's own button.
      expect(host().querySelector('.allowlist-top')).toBeNull();
      expect(host().querySelector('.allowlist-bar')).toBeNull();

      button('allowlist.empty.add')?.click();

      expect(add).toHaveBeenCalledTimes(1);
    });

    it('sends the focus to the heading when the empty state is gone after an add', async () => {
      list([]);
      await open('/');
      button('allowlist.empty.add')?.focus();
      add.mockImplementation(() => {
        list([pending]);

        return of(1);
      });
      button('allowlist.empty.add')?.click();
      await settle();
      await renderTable();

      expect(rows()).toHaveLength(1);
      expect(document.activeElement).toBe(heading);
    });

    it('leaves the focus where it is when the add dialog is cancelled', async () => {
      list([]);
      await open('/');
      button('allowlist.empty.add')?.focus();
      button('allowlist.empty.add')?.click();
      await settle();

      expect(document.activeElement).toBe(button('allowlist.empty.add'));
    });

    it('keeps the rows on screen and says so when reading them again fails', async () => {
      list([pending]);
      await open('/');
      store.status.set('error');
      await settle();

      expect(rows()).toHaveLength(1);
      expect(state()?.getAttribute('role')).toBe('alert');

      button('allowlist.list.retry')?.click();

      expect(store.reload).toHaveBeenCalledTimes(1);
    });

    it('marks the results as busy while a page is read', async () => {
      list([pending]);
      await open('/');

      expect(host().querySelector('.allowlist-results')?.getAttribute('aria-busy')).toBe('false');

      store.status.set('loading');
      await settle();

      expect(host().querySelector('.allowlist-results')?.getAttribute('aria-busy')).toBe('true');
      expect(rows()).toHaveLength(1);
    });

    it('says no address has the state of the filter, and offers every address', async () => {
      list([pending]);
      await open('/?estat=revocades');
      store.rows.set([]);
      store.total.set(0);
      await settle();

      expect(empty()?.querySelector('h2')?.textContent).toContain('allowlist.noResults.filter');
      expect(host().querySelector('plastik-shared-table')?.classList).toContain('is-empty');
      expect(host().querySelector('plastik-pagination')).toBeNull();

      button('allowlist.noResults.reset')?.click();
      await settle();

      expect(url()).toBe('/');
      expect(document.activeElement).toBe(searchInput());
    });

    it('says the search matches nothing only when no filter has a match', async () => {
      list([pending]);
      await open('/');
      await search('zzz');
      store.rows.set([]);
      store.total.set(0);
      store.counts.set({ ALL: 0, PENDING: 0, CONSUMED: 0, REVOKED: 0 });
      store.query.set({ page: 1, perPage: 25, search: 'zzz', state: 'ALL', sort: NEWEST });
      await settle();

      expect(empty()?.querySelector('h2')?.textContent).toContain('allowlist.noResults.search');
      expect(host().querySelector('.allowlist-bar')).not.toBeNull();
    });

    it('blames the filter when the search has matches under another one', async () => {
      list([pending]);
      await open('/?estat=revocades');
      await search('example');
      store.rows.set([]);
      store.total.set(0);
      await settle();

      expect(empty()?.querySelector('h2')?.textContent).toContain('allowlist.noResults.filter');
    });

    it('steps back to the last page when the one asked for is past it', async () => {
      list([], 30);
      await open('/?estat=pendents&page=3');
      await settle();

      expect(url()).toBe('/?estat=pendents&page=2');
      expect(empty()).toBeNull();
    });

    it('drops the page from the address when the last page is the first', async () => {
      list([], 4);
      await open('/?page=2');
      await settle();

      expect(url()).toBe('/');
    });
  });

  describe('the table', () => {
    beforeEach(async () => {
      list([pending, linked, orphan, revoked]);
      await open('/');
    });

    it('adds to the list from the tab itself', () => {
      const top = host().querySelector('.allowlist-top');

      expect(top?.querySelector('button')?.textContent).toContain('allowlist.add.open');

      top?.querySelector('button')?.click();

      expect(add).toHaveBeenCalledTimes(1);
    });

    it('shows a row for each address: when it was added, its note and its use', () => {
      expect(rows()).toHaveLength(4);
      expect(cells(0).slice(0, 3)).toEqual([
        'pending@example.test',
        '02/08/2026',
        'Assemblea de novembre',
      ]);
      expect(cells(0)[4]).toBe('—');
      expect(cells(1).slice(0, 3)).toEqual(['linked@example.test', '02/08/2026', '—']);
      expect(cells(1)[4]).toBe('14/08 · Aina Torrent');
    });

    it('shows the state of each row as its chip', () => {
      const chips = Array.from(host().querySelectorAll('mat-row plastik-shared-chip'));

      expect(chips.map(chip => chip.getAttribute('data-status'))).toEqual([
        'info',
        'success',
        'success',
        'error',
      ]);
      expect(chips.map(chip => chip.textContent)).toEqual([
        expect.stringContaining('allowlist.status.pending'),
        expect.stringContaining('allowlist.status.consumed'),
        expect.stringContaining('allowlist.status.consumed'),
        expect.stringContaining('allowlist.status.revoked'),
      ]);
    });

    it('names the table by what was read, and says it in a polite region', () => {
      expect(host().querySelector('mat-table')?.getAttribute('aria-label')).toBe(
        'allowlist.table.caption'
      );
      expect(host().querySelector('p[role="status"]')?.textContent?.trim()).toBe(
        'allowlist.table.caption'
      );
    });

    it('titles every column, the actions for a screen reader only', () => {
      const titles = Array.from(host().querySelectorAll('mat-header-cell'));

      expect(titles.map(title => title.textContent?.trim())).toEqual([
        'allowlist.table.email',
        'allowlist.table.added',
        'allowlist.table.notes',
        'allowlist.table.status',
        'allowlist.table.usage',
        'allowlist.table.actions',
      ]);
      expect(titles[5].querySelector('.cdk-visually-hidden')).not.toBeNull();
    });

    it('locks a used invitation whose account exists, and gives every other row a menu', () => {
      const lock = rows()[1].querySelector('mat-icon.allowlist-lock');

      expect(lock?.getAttribute('role')).toBe('img');
      expect(lock?.getAttribute('aria-hidden')).toBe('false');
      expect(lock?.getAttribute('aria-label')).toBe('allowlist.row.linked');
      expect(trigger('linked')).toBeNull();
      expect(trigger('pending')?.getAttribute('aria-label')).toBe('allowlist.row.actions');
      expect(trigger('pending')?.getAttribute('aria-haspopup')).toBe('menu');
      expect(trigger('orphan')).not.toBeNull();
      expect(trigger('revoked')).not.toBeNull();
    });

    it('offers a pending invitation its note, its revocation and, last, its delete', async () => {
      expect(await openMenu('pending')).toEqual([
        expect.stringContaining('allowlist.menu.editNote'),
        expect.stringContaining('allowlist.menu.revoke'),
        expect.stringContaining('allowlist.menu.delete'),
      ]);
      expect(document.querySelector('.mat-mdc-menu-panel mat-divider')).not.toBeNull();
      expect(menuItems().at(-1)?.classList).toContain('is-destructive');
    });

    it('offers a revoked invitation its note, its restoring and its delete', async () => {
      expect(await openMenu('revoked')).toEqual([
        expect.stringContaining('allowlist.menu.editNote'),
        expect.stringContaining('allowlist.menu.restore'),
        expect.stringContaining('allowlist.menu.delete'),
      ]);
    });

    it('offers only the delete for a used invitation whose account is gone', async () => {
      expect(await openMenu('orphan')).toEqual([expect.stringContaining('allowlist.menu.delete')]);
      expect(document.querySelector('.mat-mdc-menu-panel mat-divider')).toBeNull();
    });

    it.each([
      ['note', 0],
      ['revoke', 1],
      ['delete', 2],
    ])('opens the dialog of %s for the row of the menu', async (action, index) => {
      await openMenu('pending');
      menuItems()[index].click();
      await settle();

      expect(write).toHaveBeenCalledTimes(1);
      expect(write).toHaveBeenCalledWith(
        action,
        expect.objectContaining({ id: 'pending', email: 'pending@example.test' })
      );
    });

    it('opens the restoring of a revoked row', async () => {
      await openMenu('revoked');
      menuItems()[1].click();
      await settle();

      expect(write).toHaveBeenCalledWith('restore', expect.objectContaining({ id: 'revoked' }));
    });

    it('gives the focus back to the menu button of the row when its dialog closes', async () => {
      await openMenu('revoked');
      menuItems()[0].click();
      await settle();

      expect(document.activeElement).toBe(trigger('revoked'));
    });

    it('moves the focus to the row now in its place when the row has left the page', async () => {
      write.mockImplementation(() => {
        list([linked, orphan, revoked]);

        return of('done');
      });
      await openMenu('pending');
      menuItems()[2].click();
      await settle();

      // The linked row has no button: the first one left is the next row with a menu.
      expect(document.activeElement).toBe(trigger('orphan'));
    });

    it('moves the focus to the last row when the last one has left', async () => {
      write.mockImplementation(() => {
        list([pending, linked, orphan]);

        return of('done');
      });
      await openMenu('revoked');
      menuItems()[2].click();
      await settle();

      expect(document.activeElement).toBe(trigger('orphan'));
    });

    it('moves the focus to the heading when no row with a menu is left', async () => {
      write.mockImplementation(() => {
        list([linked]);

        return of('refreshed');
      });
      await openMenu('pending');
      menuItems()[1].click();
      await settle();

      expect(document.activeElement).toBe(heading);
    });

    it('pages the list on the server, keeping the filter in the address', () => {
      expect(host().querySelector('plastik-pagination')).not.toBeNull();
      expect(host().querySelector('plastik-shared-table mat-paginator')).toBeNull();
    });

    it('has no accessibility violations, with a menu open too', async () => {
      expect(await axe(host())).toHaveNoViolations();

      await openMenu('pending');

      expect(
        await axe(document.querySelector('.cdk-overlay-container') as HTMLElement)
      ).toHaveNoViolations();
    });
  });

  describe('the filters', () => {
    beforeEach(() => list([pending, linked, orphan, revoked]));

    it('counts each state on its chip, and marks the one of the address', async () => {
      await open('/?estat=consumides');

      expect(host().querySelector('mat-chip-listbox')?.getAttribute('aria-label')).toBe(
        'allowlist.filter.label'
      );
      expect(chipOptions().map(chip => chip.textContent?.trim())).toEqual(
        Array(4).fill('allowlist.filter.counted')
      );
      expect(selectedChips()).toEqual([false, false, true, false]);
    });

    it('leaves the count out of a chip whose count could not be read', async () => {
      store.counts.set({ ALL: null, PENDING: 1, CONSUMED: null, REVOKED: 1 });
      await open('/');

      expect(chipOptions().map(chip => chip.textContent?.trim())).toEqual([
        'allowlist.filter.all',
        'allowlist.filter.counted',
        'allowlist.filter.consumed',
        'allowlist.filter.counted',
      ]);
    });

    it('puts the chosen state in the address, back on the first page', async () => {
      await open('/?page=2&perPage=10');
      await chooseChip(1);

      expect(url()).toBe('/?perPage=10&estat=pendents');
      expect(store.load).toHaveBeenLastCalledWith({
        page: 1,
        perPage: 10,
        search: '',
        state: 'PENDING',
        sort: NEWEST,
      });

      await chooseChip(0);

      expect(url()).toBe('/?perPage=10');
    });

    it('keeps the chip of the filter selected when it is clicked again', async () => {
      await open('/?estat=revocades');
      await chooseChip(3);

      expect(url()).toBe('/?estat=revocades');
      expect(selectedChips()).toEqual([false, false, false, true]);
      expect(store.load).toHaveBeenCalledTimes(1);
    });

    it('searches as one types, back on the first page', async () => {
      await open('/?estat=pendents&page=2');
      await search('  Marta ');

      expect(url()).toBe('/?estat=pendents');
      expect(store.load).toHaveBeenLastCalledWith({
        page: 1,
        perPage: 25,
        search: 'Marta',
        state: 'PENDING',
        sort: NEWEST,
      });
    });

    it('says how many addresses the list shows, on the line of the add button', async () => {
      list([pending, revoked], 12);
      await open('/');

      const top = host().querySelector('.allowlist-top');

      expect(top?.querySelector('.allowlist-count')?.textContent?.trim()).toBe(
        'allowlist.list.count'
      );
      expect(top?.querySelector('.allowlist-add')).not.toBeNull();
      // One line whatever the search: nothing appears between the filters and the list.
      await search('marta');

      expect(host().querySelector('.allowlist-bar')?.nextElementSibling?.classList).toContain(
        'allowlist-results'
      );
    });

    it('offers to clear the filters only while one is on', async () => {
      await open('/');

      expect(button('allowlist.filter.clear')).toBeUndefined();

      await chooseChip(1);

      expect(button('allowlist.filter.clear')).toBeDefined();
    });

    it('clears the search and the filter, and moves the focus to the search', async () => {
      await open('/?estat=pendents&page=2');
      await search('marta');
      button('allowlist.filter.clear')?.click();
      await settle();

      expect(url()).toBe('/');
      expect(searchInput().value).toBe('');
      expect(store.load).toHaveBeenLastCalledWith({
        page: 1,
        perPage: 25,
        search: '',
        state: 'ALL',
        sort: NEWEST,
      });
      expect(document.activeElement).toBe(searchInput());
      expect(button('allowlist.filter.clear')).toBeUndefined();
    });

    it('goes back to every address after an add, newest first, where the new ones are on top', async () => {
      await open('/?estat=revocades&page=2&ordre=adreca');
      await search('marta');
      added.next();
      await settle();

      expect(url()).toBe('/');
      expect(searchInput().value).toBe('');
    });
  });

  describe('its order', () => {
    it('reads the order from the address and marks its column', async () => {
      list([pending, revoked]);
      await open('/?ordre=-adreca');

      expect(store.load).toHaveBeenCalledWith({
        page: 1,
        perPage: 25,
        search: '',
        state: 'ALL',
        sort: { field: 'email', direction: 'desc' },
      });
      expect(headers().map(header => header.getAttribute('aria-sort'))).toEqual([
        'descending',
        'none',
        'none',
        'none',
        'none',
        'none',
      ]);
      // The address, the day and the use order the list; the note, the state and the menu do not.
      expect(
        headers().map(header => header.classList.contains('mat-sort-header-disabled'))
      ).toEqual([false, false, true, true, false, true]);
    });

    it('marks the day an address was added, newest first, with no order in the address', async () => {
      list([pending]);
      await open('/');

      expect(headers()[1].getAttribute('aria-sort')).toBe('descending');
    });

    it('orders by the column whose header is clicked, back on the first page', async () => {
      list([pending, revoked]);
      await open('/?estat=pendents&page=2');
      await sortBy(0);

      expect(url()).toBe('/?estat=pendents&ordre=adreca');
      expect(store.load).toHaveBeenLastCalledWith({
        page: 1,
        perPage: 25,
        search: '',
        state: 'PENDING',
        sort: { field: 'email', direction: 'asc' },
      });

      await sortBy(0);

      expect(url()).toBe('/?estat=pendents&ordre=-adreca');

      await sortBy(4);

      expect(url()).toBe('/?estat=pendents&ordre=us');
    });

    it('leaves the default order out of the address', async () => {
      list([pending]);
      await open('/?ordre=afegida');
      await sortBy(1);

      expect(url()).toBe('/');
      expect(store.load).toHaveBeenLastCalledWith({
        page: 1,
        perPage: 25,
        search: '',
        state: 'ALL',
        sort: NEWEST,
      });
    });

    // The server orders the rows: the table shows them as they came, whatever the direction.
    it.each(['/?ordre=adreca', '/?ordre=-adreca', '/?ordre=-us'])(
      'keeps the rows in the order the server gave them for %s',
      async address => {
        list([revoked, pending, linked]);
        await open(address);

        expect(rows().map((_, index) => cells(index)[0])).toEqual([
          revoked.email,
          pending.email,
          linked.email,
        ]);
      }
    );

    it('says what a sortable header does in the language of the interface', async () => {
      list([pending]);
      await open('/');

      expect(headers()[0].querySelector('[aria-describedby]')).not.toBeNull();
      expect(document.body.textContent).toContain('allowlist.table.sortBy');
    });

    it('keeps the order when the filters are cleared', async () => {
      list([pending]);
      await open('/?estat=pendents&ordre=adreca');
      button('allowlist.filter.clear')?.click();
      await settle();

      expect(url()).toBe('/?ordre=adreca');
    });
  });

  describe('its filter bar on a narrow page', () => {
    const narrow = () => vi.stubGlobal('innerWidth', 600);

    it('holds the four states in the menu of one button, which says the one on show', async () => {
      narrow();
      list([pending]);
      await open('/?estat=revocades');

      expect(chipOptions()).toHaveLength(0);
      expect(filterMenu()?.textContent).toContain('allowlist.filter.counted');
      expect(filterMenu()?.getAttribute('aria-label')).toBe('allowlist.filter.current');

      filterMenu()?.click();
      await settle();

      expect(menuItems().map(entry => entry.getAttribute('role'))).toEqual(
        Array.from({ length: 4 }, () => 'menuitemradio')
      );
      expect(menuItems().map(entry => entry.getAttribute('aria-checked'))).toEqual([
        'false',
        'false',
        'false',
        'true',
      ]);
    });

    it('puts the state chosen in the menu in the address, back on the first page', async () => {
      narrow();
      list([pending]);
      await open('/?page=2');
      filterMenu()?.click();
      await settle();
      menuItems()[1].click();
      await settle();

      expect(url()).toBe('/?estat=pendents');
      expect(store.load).toHaveBeenLastCalledWith({
        page: 1,
        perPage: 25,
        search: '',
        state: 'PENDING',
        sort: NEWEST,
      });
    });

    it('reads nothing again when the state on show is chosen in the menu', async () => {
      narrow();
      list([pending]);
      await open('/?estat=pendents');
      filterMenu()?.click();
      await settle();
      menuItems()[1].click();
      await settle();

      expect(store.load).toHaveBeenCalledTimes(1);
    });

    it('shrinks the reset to its icon, named and with a tooltip', async () => {
      narrow();
      list([pending]);
      await open('/?estat=pendents');

      const clear = host().querySelector<HTMLButtonElement>('.allowlist-clear');

      expect(clear?.getAttribute('aria-label')).toBe('allowlist.filter.clear');
      expect(clear?.textContent?.trim()).toBe('filter_alt_off');

      clear?.click();
      await settle();

      expect(url()).toBe('/');
      expect(document.activeElement).toBe(searchInput());
    });

    it('follows the width of the page, not of the window', async () => {
      type Callback = (entries: { contentRect: { width: number } }[]) => void;
      const observers: { callback: Callback; targets: Element[] }[] = [];
      const disconnect = vi.fn();

      vi.stubGlobal(
        'ResizeObserver',
        vi.fn(function (callback: Callback) {
          const observer = { callback, targets: [] as Element[] };

          observers.push(observer);

          return {
            observe: (target: Element) => observer.targets.push(target),
            unobserve: vi.fn(),
            disconnect,
          };
        })
      );
      list([pending]);
      await open('/');

      expect(chipOptions()).toHaveLength(4);

      // The side navigation opened: the window is as wide, the page is not.
      const resize = async (width: number) => {
        // The table and its sticky columns watch sizes of their own: only the page's is told.
        observers
          .filter(({ targets }) => targets.includes(host()))
          .forEach(({ callback }) => callback([{ contentRect: { width } }]));
        await settle();
      };

      await resize(ECO_ADMIN_ALLOWLIST_COMPACT_MAX_REM * 16 - 1);

      expect(chipOptions()).toHaveLength(0);
      expect(filterMenu()).not.toBeNull();

      await resize(ECO_ADMIN_ALLOWLIST_COMPACT_MAX_REM * 16);

      expect(chipOptions()).toHaveLength(4);

      // Hidden, the page measures nothing and keeps what it had.
      await resize(0);

      expect(chipOptions()).toHaveLength(4);

      harness.fixture.destroy();

      expect(disconnect).toHaveBeenCalled();
    });

    it('draws one bone for the filters while the first page is out', async () => {
      narrow();
      store.status.set('loading');
      await open('/');

      expect(host().querySelectorAll('.allowlist-bone.is-chip')).toHaveLength(1);
    });

    it('has no accessibility violations', async () => {
      narrow();
      list([pending, linked]);
      await open('/?estat=pendents');

      expect(await axe(host())).toHaveNoViolations();
    });

    it('has no accessibility violations with no results', async () => {
      await open('/?estat=revocades');
      store.rows.set([]);
      store.total.set(0);
      await settle();

      expect(await axe(host())).toHaveNoViolations();
    });
  });
});
