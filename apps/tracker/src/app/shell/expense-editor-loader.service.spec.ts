import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideTranslateService } from '@ngx-translate/core';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TrackerExpense } from '@plastik/tracker/entities';
import { Subject } from 'rxjs';

import { ExpenseEditorLoaderService } from './expense-editor-loader.service';

const editor = vi.hoisted(() => ({
  add: vi.fn(async () => undefined),
  edit: vi.fn(async () => undefined),
  duplicate: vi.fn(async () => undefined),
  changed$: undefined as unknown as Subject<string>,
  isBroken: false,
}));

vi.mock('@plastik/tracker/expenses/feature', async () => {
  const { InjectionToken } = await import('@angular/core');
  const token = new InjectionToken('editor', { providedIn: 'root', factory: () => editor });

  return Object.defineProperty({}, 'TrackerExpenseEditorService', {
    enumerable: true,
    get: () => {
      if (editor.isBroken) throw new Error('No connection');

      return token;
    },
  });
});

describe('ExpenseEditorLoaderService', () => {
  const openNotice = vi.fn();
  const user = signal<{ id: string } | null>(null);
  let loader: ExpenseEditorLoaderService;

  beforeEach(() => {
    editor.isBroken = false;
    editor.changed$ = new Subject();
    user.set({ id: 'user1' });
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        { provide: MatSnackBar, useValue: { open: openNotice } },
        { provide: trackerSessionStore, useValue: { user } },
      ],
    });
    loader = TestBed.inject(ExpenseEditorLoaderService);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('opens the sheet when its file arrives, once', async () => {
    const opening = loader.add();

    expect(loader.isOpening()).toBe(true);

    await Promise.all([opening, loader.add()]);

    expect(editor.add).toHaveBeenCalledOnce();
    expect(loader.isOpening()).toBe(false);
  });

  it('opens it before returning once it is loaded, so that a phone shows its keyboard', async () => {
    await loader.add();
    editor.add.mockClear();

    void loader.add();

    expect(editor.add).toHaveBeenCalledOnce();
  });

  it('opens nothing when the session ends while its file is on its way', async () => {
    const opening = loader.add();

    user.set(null);
    await opening;

    expect(editor.add).not.toHaveBeenCalled();
    expect(openNotice).not.toHaveBeenCalled();
    expect(loader.isOpening()).toBe(false);
  });

  it('says that it could not load it, and tries again at the next tap', async () => {
    editor.isBroken = true;
    await loader.add();

    expect(openNotice).toHaveBeenCalledOnce();
    expect(openNotice.mock.calls[0][0]).toBe('expenses.add.failed');
    expect(loader.isOpening()).toBe(false);

    editor.isBroken = false;
    await loader.add();

    expect(editor.add).toHaveBeenCalledOnce();
  });

  it.each(['edit', 'duplicate'] as const)('opens an expense to %s it', async action => {
    const expense = { id: 'dinner' } as TrackerExpense;

    editor.isBroken = true;
    await loader[action](expense);

    expect(openNotice.mock.calls[0][0]).toBe('expenses.detail.failed');

    editor.isBroken = false;
    await loader[action](expense);

    expect(editor[action]).toHaveBeenCalledExactlyOnceWith(expense);
  });

  it('passes on what the sheet changed, to who asked before it was loaded', async () => {
    const changed: string[] = [];

    loader.changed$.subscribe(id => changed.push(id));
    await loader.add();
    await loader.add();
    editor.changed$.next('dinner');

    expect(changed).toEqual(['dinner']);
  });

  it.each([true, false])(
    'loads it in idle time and says nothing when it fails (%s)',
    async isIdle => {
      vi.useFakeTimers();

      const idle = vi.fn((load: () => void) => load());

      vi.stubGlobal('requestIdleCallback', isIdle ? idle : undefined);
      editor.isBroken = true;
      loader.preload();
      await vi.runAllTimersAsync();

      expect(openNotice).not.toHaveBeenCalled();

      editor.isBroken = false;
      loader.preload();
      await vi.runAllTimersAsync();
      void loader.add();

      expect(editor.add).toHaveBeenCalledOnce();
      expect(idle).toHaveBeenCalledTimes(isIdle ? 2 : 0);
    }
  );
});
