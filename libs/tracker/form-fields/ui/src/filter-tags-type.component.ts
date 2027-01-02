import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  OnInit,
  Signal,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatAutocomplete, MatAutocompleteTrigger, MatOption } from '@angular/material/autocomplete';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { FormlyAttributes } from '@ngx-formly/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { TrackerTag } from '@plastik/tracker/entities';
import { removeButtonsOf, TrackerRemovableTagChipComponent } from '@plastik/tracker/ui';
import {
  focusNear,
  MAX_TAG_NAME_LENGTH,
  tagNameKey,
  tagOptions,
  TRACKER_MAX_FILTER_TAGS,
} from '@plastik/tracker/util';

import { TrackerFieldType } from './field-type';
import { TrackerTagLineComponent } from './tag-line.component';

export interface TrackerFilterTagsProps {
  /** Every tag, the archived ones too, with the most used first. */
  tags: Signal<readonly TrackerTag[]>;
  /** Whether `tags` has been read: until then, an id with no tag may have one. */
  areTagsRead: Signal<boolean>;
  /** How many expenses each tag has, by its id. Null while it is not known. */
  uses: Signal<Readonly<Record<string, number>> | null>;
  /** The ids that another field of the filter has, which are not offered here. */
  taken: Signal<readonly string[]>;
  /** What the field says while it has no tag, already translated. */
  emptyText?: string;
}

/**
 * Some tags of a filter (`tracker-filter-tags`): the chosen ones and a search among those there are. Its
 * value is a list of ids, and one whose tag is gone stays until somebody removes it.
 *
 * Unlike `tracker-tags`, it creates and brings back nothing, and a text that is no tag is not an error: it
 * goes when the list closes.
 */
@Component({
  selector: 'tracker-filter-tags-type',
  imports: [
    FormlyAttributes,
    MatAutocomplete,
    MatAutocompleteTrigger,
    MatFormField,
    MatInput,
    MatLabel,
    MatOption,
    ReactiveFormsModule,
    TrackerRemovableTagChipComponent,
    TrackerTagLineComponent,
    TranslatePipe,
  ],
  templateUrl: './filter-tags-type.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerFilterTagsTypeComponent
  extends TrackerFieldType<TrackerFilterTagsProps>
  implements OnInit
{
  readonly #injector = inject(Injector);
  readonly #destroyRef = inject(DestroyRef);
  readonly #translate = inject(TranslateService);

  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly trigger = viewChild.required(MatAutocompleteTrigger);
  private readonly removableChips = viewChildren(TrackerRemovableTagChipComponent);
  readonly #removeButtons = removeButtonsOf(this.removableChips);

  protected readonly maxLength = MAX_TAG_NAME_LENGTH;
  /** The text of the search. Material also puts the tag in it for an instant when one is picked. */
  protected readonly typed = new FormControl<string | TrackerTag>('', { nonNullable: true });
  protected readonly typedText = signal('');
  protected readonly chosen = signal<readonly string[]>([]);
  protected readonly lastChange = signal<{ readonly key: string; readonly name: string } | null>(
    null
  );

  protected readonly chips = computed(() => {
    const nameKey = this.props.areTagsRead() ? 'tags.deleted' : 'tags.unread';

    return this.chosen().map(id => ({
      id,
      nameKey,
      tag: this.props.tags().find(tag => tag.id === id),
    }));
  });

  readonly #unavailable = computed(() => [...this.chosen(), ...this.props.taken()]);
  readonly #isFull = computed(() => this.#unavailable().length >= TRACKER_MAX_FILTER_TAGS);

  /** The tags of the list: with no text, all of them but the archived ones. */
  protected readonly found = computed<readonly TrackerTag[]>(() => {
    if (this.#isFull()) {
      return [];
    }

    const unavailable = new Set(this.#unavailable());
    const tags = this.props.tags().filter(({ id }) => !unavailable.has(id));
    const text = this.typedText().trim();

    return text
      ? tagOptions(text, tags).flatMap(option => (option.kind === 'create' ? [] : option.tag))
      : tags.filter(({ archived }) => !archived);
  });
  /** What the list says when it is empty. */
  protected readonly nothingKey = computed(() => {
    if (this.#isFull()) {
      return 'fields.filterTags.full';
    }

    if (!this.props.areTagsRead()) {
      return 'fields.filterTags.unread';
    }

    return this.typedText().trim() ? 'fields.filterTags.notFound' : 'fields.filterTags.none';
  });

  constructor() {
    super();

    this.typed.valueChanges.pipe(takeUntilDestroyed()).subscribe(text => {
      if (typeof text === 'string') {
        this.typedText.set(text);
      }
    });
  }

  ngOnInit(): void {
    this.chosen.set(this.formControl.value ?? []);

    this.formControl.valueChanges
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe((ids: readonly string[] | null) => this.chosen.set(ids ?? []));
  }

  /**
   * What a picked tag leaves in the search: nothing, because it becomes a chip.
   * @param {string | TrackerTag} value The text, or the tag just picked.
   * @returns {string} The text.
   */
  protected readonly displayTyped = (value: string | TrackerTag): string =>
    typeof value === 'string' ? value : '';

  /**
   * How many expenses a tag has.
   * @param {TrackerTag} tag The tag.
   * @returns {number | null} Null while it is not known.
   */
  protected usesOf(tag: TrackerTag): number | null {
    const uses = this.props.uses();

    return uses ? (uses[tag.id] ?? 0) : null;
  }

  protected pick({ id, name }: TrackerTag): void {
    this.#setTyped('');
    this.#write([...this.chosen(), id]);
    this.lastChange.set({ key: 'fields.tags.added', name });
  }

  protected remove(event: Event, index: number): void {
    // The form field would focus the search, and a phone would open its keyboard.
    event.stopPropagation();
    this.#removeAt(index);

    afterNextRender(
      () => {
        // The list opens when the search takes the focus, and here nobody asked for it.
        this.trigger().autocompleteDisabled = true;
        focusNear(this.#removeButtons(), index, this.search());
        this.trigger().autocompleteDisabled = false;
      },
      { injector: this.#injector }
    );
  }

  /**
   * The keys that the autocomplete does not handle. Its own listener runs first.
   * @param {KeyboardEvent} event The key.
   * @returns {void}
   */
  protected onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'Enter':
        // With a text, Enter picks a tag or does nothing. Without it, it submits the form.
        if (this.typedText().trim()) {
          event.preventDefault();
        }
        break;
      case 'Escape':
        // It clears and goes no further, or it would close what the form is in.
        if (this.typedText() || this.trigger().panelOpen) {
          event.stopPropagation();
          this.#setTyped('');
          this.trigger().closePanel();
        }
        break;
      case 'Backspace':
        if (!this.search().nativeElement.value && !event.repeat && this.chosen().length) {
          this.#removeAt(this.chosen().length - 1);
        }
        break;
    }
  }

  /**
   * Leaves no text behind when the list closes. The tag with that very name goes in, and any other text
   * goes away.
   * @returns {void}
   */
  protected settle(): void {
    const key = tagNameKey(this.typedText());
    const tag = key ? this.found().find(({ name }) => tagNameKey(name) === key) : undefined;

    if (tag) {
      this.pick(tag);
    } else {
      this.#setTyped('');
    }
  }

  #setTyped(text: string): void {
    this.typed.setValue(text, { emitEvent: false });
    this.typedText.set(text);
  }

  #removeAt(index: number): void {
    const { tag, nameKey } = this.chips()[index];

    this.#write(this.chosen().filter((_id, position) => position !== index));
    this.lastChange.set({
      key: 'fields.tags.removed',
      name: tag?.name ?? this.#translate.instant(nameKey),
    });
  }

  #write(ids: readonly string[]): void {
    this.formControl.setValue(ids);
    this.formControl.markAsDirty();
  }
}
