import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import {
  ECO_ADMIN_ALLOWLIST_MAX_ADDRESSES,
  EcoAdminAllowlistAddProgress,
  EcoAdminAllowlistAddReport,
  EcoAdminAllowlistMatch,
  ecoAdminAllowlistStore,
} from '@plastik/eco-admin/members/data-access';
import { mockEcoAdminAllowlistStore } from '@plastik/eco-admin/members/data-access/testing';
import { Subject } from 'rxjs';
import { axe } from 'vitest-axe';

import {
  ECO_ADMIN_ALLOWLIST_LOOKUP_WAIT_MS,
  EcoAdminAllowlistAddDialogComponent,
} from './eco-admin-allowlist-add-dialog.component';
import { provideEcoAdminMembersFormly } from './eco-admin-members-formly.providers';

/** The texts with a count, written so a test can read the figures. */
const TEXTS = {
  allowlist: {
    add: {
      hint: 'found {{count}}',
      hintDuplicates: 'found {{count}}, listed {{duplicates}}',
      tooMany: 'too many: {{count}} of {{max}}',
      submit: 'add {{count}}',
      progress: 'sent {{done}} of {{total}}',
      waiting: 'waiting at {{done}} of {{total}}',
      partial: 'failed {{failed}}, added {{added}}',
      invalid: 'refused {{count}}: {{addresses}}',
    },
  },
};

describe('EcoAdminAllowlistAddDialogComponent', () => {
  let store: ReturnType<typeof mockEcoAdminAllowlistStore>;
  let fixture: ComponentFixture<EcoAdminAllowlistAddDialogComponent>;
  let host: HTMLElement;
  let keydowns: Subject<KeyboardEvent>;
  let backdropClicks: Subject<MouseEvent>;
  const close = vi.fn();

  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const textarea = () => host.querySelector('textarea') as HTMLTextAreaElement;
  const buttons = () =>
    Array.from(host.querySelectorAll<HTMLButtonElement>('mat-dialog-actions button'));
  const submit = () => buttons()[1];
  const isOff = (button: HTMLButtonElement) => button.getAttribute('aria-disabled') === 'true';
  const hint = () => host.querySelector('[role="status"]')?.textContent?.trim();
  const alert = () => host.querySelector('[role="alert"]')?.textContent?.trim();
  const type = async (text: string) => {
    textarea().value = text;
    textarea().dispatchEvent(new Event('input'));
    await settle();
  };
  // Lets the lookup of what was typed go out and answer.
  const lookedUp = async () => {
    await new Promise(resolve => setTimeout(resolve, ECO_ADMIN_ALLOWLIST_LOOKUP_WAIT_MS + 50));
    await settle();
  };
  const matchOf = (email: string): EcoAdminAllowlistMatch => ({
    id: email,
    email,
    usedAt: '',
    revoked: false,
    user: '',
  });
  const reportOf = (report: Partial<EcoAdminAllowlistAddReport>): EcoAdminAllowlistAddReport => ({
    added: [],
    alreadyListed: [],
    failed: [],
    ...report,
  });

  beforeEach(async () => {
    store = mockEcoAdminAllowlistStore();
    keydowns = new Subject();
    backdropClicks = new Subject();
    close.mockReset();

    await TestBed.configureTestingModule({
      imports: [EcoAdminAllowlistAddDialogComponent],
      providers: [
        provideTranslateService(),
        provideEcoAdminMembersFormly(),
        { provide: ecoAdminAllowlistStore, useValue: store },
        {
          provide: MatDialogRef,
          useValue: {
            close,
            keydownEvents: () => keydowns.asObservable(),
            backdropClick: () => backdropClicks.asObservable(),
          },
        },
      ],
    }).compileComponents();

    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('ca', TEXTS);
    translate.use('ca');
    fixture = TestBed.createComponent(EcoAdminAllowlistAddDialogComponent);
    host = fixture.nativeElement;
    await settle();
  });

  it('opens empty, with nothing to add', () => {
    expect(host.querySelector('h2')?.textContent).toContain('allowlist.add.open');
    expect(textarea().value).toBe('');
    expect(textarea().getAttribute('spellcheck')).toBe('false');
    expect(hint()).toBe('found 0');
    expect(submit().textContent?.trim()).toBe('add 0');
    expect(isOff(submit())).toBe(true);
  });

  it('counts the addresses in whatever is pasted, once each', async () => {
    await type('Anna <Anna@Example.test>; pau@example.test\nanna@example.test, not an address');

    expect(hint()).toBe('found 2');
    expect(submit().textContent?.trim()).toBe('add 2');
    expect(isOff(submit())).toBe(false);
  });

  it('asks which addresses are on the list once the typing rests, and skips those', async () => {
    store.findListed.mockResolvedValue([matchOf('anna@example.test')]);
    await type('anna@example.test, pau@example.test');

    expect(store.findListed).not.toHaveBeenCalled();

    await lookedUp();

    expect(store.findListed).toHaveBeenCalledTimes(1);
    expect(store.findListed).toHaveBeenCalledWith(['anna@example.test', 'pau@example.test']);
    expect(hint()).toBe('found 2, listed 1');
    expect(submit().textContent?.trim()).toBe('add 1');

    submit().click();
    await settle();

    expect(store.addAddresses).toHaveBeenCalledWith(['pau@example.test'], expect.any(Function));
  });

  it('cannot add when every address is on the list already', async () => {
    store.findListed.mockResolvedValue([matchOf('anna@example.test')]);
    await type('anna@example.test');
    await lookedUp();

    expect(hint()).toBe('found 1, listed 1');
    expect(isOff(submit())).toBe(true);
  });

  it('claims nothing when the lookup fails: the server decides', async () => {
    store.findListed.mockResolvedValue(null);
    await type('anna@example.test');
    await lookedUp();

    expect(hint()).toBe('found 1');
    expect(isOff(submit())).toBe(false);
  });

  it('drops the answer of a lookup once the text has changed', async () => {
    let answerFirst: (matches: EcoAdminAllowlistMatch[]) => void = () => undefined;

    store.findListed
      .mockReturnValueOnce(new Promise(resolve => (answerFirst = resolve)))
      .mockResolvedValueOnce([]);
    await type('anna@example.test');
    await lookedUp();
    await type('anna@example.test, pau@example.test');
    await lookedUp();

    answerFirst([matchOf('anna@example.test')]);
    await settle();

    expect(store.findListed).toHaveBeenCalledTimes(2);
    expect(hint()).toBe('found 2');
  });

  it('does not ask again for the same addresses typed another way', async () => {
    await type('anna@example.test');
    await lookedUp();
    await type('anna@example.test,  ');
    await lookedUp();

    expect(store.findListed).toHaveBeenCalledTimes(1);
  });

  it('refuses more addresses than one submit sends, and looks none up', async () => {
    const tooMany = Array.from(
      { length: ECO_ADMIN_ALLOWLIST_MAX_ADDRESSES + 1 },
      (_, index) => `soci${index}@example.test`
    );

    await type(tooMany.join('\n'));
    await lookedUp();

    expect(hint()).toBe(`too many: ${tooMany.length} of ${ECO_ADMIN_ALLOWLIST_MAX_ADDRESSES}`);
    expect(isOff(submit())).toBe(true);
    expect(store.findListed).not.toHaveBeenCalled();
  });

  it('shows the run as it goes and cannot be left meanwhile', async () => {
    let tell: (progress: EcoAdminAllowlistAddProgress) => void = () => undefined;
    let finish: (report: EcoAdminAllowlistAddReport) => void = () => undefined;

    store.addAddresses.mockImplementation(
      (_: readonly string[], onProgress: (progress: EcoAdminAllowlistAddProgress) => void) => {
        tell = onProgress;

        return new Promise<EcoAdminAllowlistAddReport>(resolve => (finish = resolve));
      }
    );
    await type('anna@example.test, pau@example.test');
    submit().click();
    await settle();

    expect(host.querySelector('mat-progress-bar')?.getAttribute('aria-valuenow')).toBe('0');
    expect(hint()).toBe('allowlist.add.adding');
    expect(buttons().every(isOff)).toBe(true);
    expect(textarea().disabled).toBe(true);

    tell({ sent: 1, total: 2, isWaiting: false });
    await settle();

    expect(host.querySelector('mat-progress-bar')?.getAttribute('aria-valuenow')).toBe('50');
    expect(host.querySelector('mat-progress-bar + p')?.textContent?.trim()).toBe('sent 1 of 2');

    tell({ sent: 1, total: 2, isWaiting: true });
    await settle();

    expect(host.querySelector('mat-progress-bar + p')?.textContent?.trim()).toBe(
      'waiting at 1 of 2'
    );
    // The pause is said too: the line under the bar is hidden from a screen reader.
    expect(hint()).toBe('waiting at 1 of 2');

    keydowns.next(new KeyboardEvent('keydown', { key: 'Escape' }));
    buttons()[0].click();
    submit().click();
    await settle();

    expect(close).not.toHaveBeenCalled();
    expect(store.addAddresses).toHaveBeenCalledTimes(1);

    finish(reportOf({ added: ['anna@example.test', 'pau@example.test'] }));
    await settle();

    expect(close).toHaveBeenCalledWith(2);
  });

  it('closes with none added when the server says they were all listed', async () => {
    store.addAddresses.mockResolvedValue(reportOf({ alreadyListed: ['anna@example.test'] }));
    await type('anna@example.test');
    submit().click();
    await settle();

    expect(close).toHaveBeenCalledWith(0);
  });

  it('stays open after a run that failed, with the failed addresses back in the field', async () => {
    store.addAddresses.mockResolvedValue(
      reportOf({
        added: ['anna@example.test'],
        failed: [
          { address: 'pau@example', reason: 'invalid' },
          { address: 'mar@example.test', reason: 'unsent' },
        ],
      })
    );
    await type('anna@example.test, pau@example, mar@example.test');
    submit().click();
    await settle();

    expect(close).not.toHaveBeenCalled();
    expect(alert()).toContain('failed 2, added 1');
    expect(alert()).toContain('refused 1: pau@example');
    expect(textarea().value).toBe('pau@example\nmar@example.test');
    expect(textarea().disabled).toBe(false);
    expect(host.querySelector('mat-progress-bar')).toBeNull();
    expect(hint()).toBe('found 1');
  });

  it('counts what an earlier run added when it is then cancelled', async () => {
    store.addAddresses.mockResolvedValue(
      reportOf({
        added: ['anna@example.test'],
        failed: [{ address: 'mar@example.test', reason: 'unanswered' }],
      })
    );
    await type('anna@example.test, mar@example.test');
    submit().click();
    await settle();

    expect(alert()).toContain('failed 1, added 1');
    expect(alert()).not.toContain('refused');

    buttons()[0].click();

    expect(close).toHaveBeenCalledWith(1);
  });

  it('adds up the runs when the failed addresses go in at the second try', async () => {
    store.addAddresses
      .mockResolvedValueOnce(
        reportOf({
          added: ['anna@example.test'],
          failed: [{ address: 'mar@example.test', reason: 'tooMany' }],
        })
      )
      .mockResolvedValueOnce(reportOf({ added: ['mar@example.test'] }));
    await type('anna@example.test, mar@example.test');
    submit().click();
    await settle();
    submit().click();
    await settle();

    expect(store.addAddresses).toHaveBeenLastCalledWith(['mar@example.test'], expect.any(Function));
    expect(close).toHaveBeenCalledWith(2);
  });

  it('closes with nothing when cancelled before adding any', async () => {
    await type('anna@example.test');
    keydowns.next(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(close).toHaveBeenCalledWith(undefined);
    expect(store.addAddresses).not.toHaveBeenCalled();
  });

  it('is closed by the backdrop only while the field is empty', async () => {
    await type('anna@example.test');
    backdropClicks.next(new MouseEvent('click'));

    expect(close).not.toHaveBeenCalled();

    await type('  ');
    backdropClicks.next(new MouseEvent('click'));

    expect(close).toHaveBeenCalledTimes(1);
  });

  it('has no accessibility violations, empty and after a failed run', async () => {
    expect(await axe(host)).toHaveNoViolations();

    store.addAddresses.mockResolvedValue(
      reportOf({ failed: [{ address: 'pau@example', reason: 'invalid' }] })
    );
    await type('pau@example.test');
    submit().click();
    await settle();

    expect(await axe(host)).toHaveNoViolations();
  });
});
