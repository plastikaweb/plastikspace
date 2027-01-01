import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { TranslatePipe } from '@ngx-translate/core';
import { SharedFormFeatureComponent } from '@plastik/shared/form';
import { TrackerTag } from '@plastik/tracker/entities';
import { trackerTagsStore } from '@plastik/tracker/tags/data-access';
import { TrackerStaleNoticeComponent, TrackerStateBlockComponent } from '@plastik/tracker/ui';
import { tagNameKey } from '@plastik/tracker/util';

import { TrackerTagAvatarComponent } from './tracker-tag-avatar.component';
import { TrackerTagEditorService } from './tracker-tag-editor.service';
import { trackerTagsSearchFormConfig, TrackerTagsSearchModel } from './tracker-tags-form.config';

/** How wide the name of each bone is, as a share of its row. */
const SKELETON_WIDTHS = ['40%', '56%', '34%', '48%', '42%', '52%'];

/**
 * The «Etiquetes» screen: the tags with how much each one is used, the archived ones apart, and a
 * search by name. Each row opens the sheet that edits its tag. Tags are created from an expense, so
 * nothing here does it.
 */
@Component({
  selector: 'tracker-tags-feature',
  imports: [
    MatButton,
    NgTemplateOutlet,
    SharedFormFeatureComponent,
    TrackerStaleNoticeComponent,
    TrackerStateBlockComponent,
    TrackerTagAvatarComponent,
    TranslatePipe,
  ],
  templateUrl: './tracker-tags-feature.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerTagsFeatureComponent {
  readonly #store = inject(trackerTagsStore);
  readonly #editor = inject(TrackerTagEditorService);
  readonly #injector = inject(Injector);
  readonly #destroyRef = inject(DestroyRef);
  readonly #document = inject(DOCUMENT);
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly skeletonWidths = SKELETON_WIDTHS;
  protected readonly searchForm = trackerTagsSearchFormConfig();
  protected readonly searchFields = this.searchForm.getConfig();
  protected readonly searchSubmitConfig = this.searchForm.getSubmitFormConfig?.() ?? null;
  /** What the search starts from. A new object empties the field. */
  protected readonly searchSeed = signal<TrackerTagsSearchModel>({ search: '' });
  readonly #query = signal('');
  /** Whether somebody asked to read them again, who has to hear how it goes. */
  readonly #isRetried = signal(false);

  protected readonly uses = this.#store.uses;

  /** The tags on screen stay while they are read again, and when that fails. */
  protected readonly view = computed(() => {
    if (this.#store.tags().length > 0) {
      return 'list';
    }

    const status = this.#store.status();

    if (status === 'error') {
      return 'error';
    }

    return status === 'loaded' ? 'empty' : 'loading';
  });
  /** Whether the list is an old one, because the last read failed. */
  protected readonly isStale = computed(
    () => this.view() === 'list' && this.#store.status() === 'error'
  );

  protected readonly activeTags = computed(() => this.#search(this.#store.activeTags()));
  protected readonly archivedTags = computed(() => this.#search(this.#store.archivedTags()));
  protected readonly foundCount = computed(
    () => this.activeTags().length + this.archivedTags().length
  );
  readonly #isSearching = computed(() => tagNameKey(this.#query()) !== '');

  /**
   * The key of what a screen reader says as the list changes, empty when there is nothing to say. The
   * read of each visit is silent when there is a list already.
   */
  protected readonly statusKey = computed(() => {
    const view = this.view();
    const status = this.#store.status();

    if (view === 'loading' || (this.#isRetried() && status === 'loading')) {
      return 'tags.loading';
    }

    if (view === 'empty') {
      return 'tags.empty.title';
    }

    if (view === 'list' && this.#isRetried() && status === 'loaded') {
      return 'tags.reloaded';
    }

    return view === 'list' && this.#isSearching() ? 'tags.search.found' : '';
  });

  constructor() {
    void this.#store.load();

    this.#destroyRef.onDestroy(() => this.#editor.close());
    this.#editor.undoEnded$.pipe(takeUntilDestroyed()).subscribe(id => this.#focusTag(id));
  }

  /**
   * Follows the search as it is typed.
   * @param {TrackerTagsSearchModel} model The model of the form.
   */
  protected onSearch(model: TrackerTagsSearchModel): void {
    this.#query.set(model.search ?? '');
    this.#isRetried.set(false);
  }

  /** Shows every tag again, and goes back to the search. */
  protected showAll(): void {
    this.#clearSearch();
    this.#host.nativeElement.querySelector('input')?.focus();
  }

  /** Reads the tags again. The button that asks for it goes, so the focus goes to the screen. */
  protected retry(): void {
    this.#focusScreen();
    this.#isRetried.set(true);
    void this.#store.load();
  }

  /**
   * Opens the sheet of a tag, and goes back to its row once it closes.
   * @param {TrackerTag} tag The tag.
   * @returns {Promise<void>} Resolves when the sheet has closed.
   */
  protected async edit(tag: TrackerTag): Promise<void> {
    await this.#editor.edit(tag);

    // It also closes when the screen goes, and then the focus belongs to the next screen.
    if (!this.#destroyRef.destroyed) {
      this.#focusTag(tag.id);
    }
  }

  #search(tags: TrackerTag[]): TrackerTag[] {
    const searched = tagNameKey(this.#query());

    return searched ? tags.filter(({ name }) => tagNameKey(name).includes(searched)) : tags;
  }

  #clearSearch(): void {
    this.#query.set('');
    this.searchSeed.set({ search: '' });
  }

  /**
   * Goes to the row of a tag, or to the screen when the tag is gone.
   * @param {string} id The id of the tag.
   */
  #focusTag(id: string): void {
    const isFound = [...this.activeTags(), ...this.archivedTags()].some(tag => tag.id === id);

    // A new name may no longer match what was searched.
    if (!isFound && this.#store.tags().some(tag => tag.id === id)) {
      this.#clearSearch();
    }

    afterNextRender(
      () => {
        const row = this.#host.nativeElement.querySelector<HTMLElement>(`[data-tag-id="${id}"]`);

        if (row) {
          row.focus();
        } else {
          this.#focusScreen();
        }
      },
      { injector: this.#injector }
    );
  }

  #focusScreen(): void {
    this.#document.getElementById('mainContent')?.focus();
  }
}
