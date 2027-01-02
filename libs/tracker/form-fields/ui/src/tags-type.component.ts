import { AsyncPipe } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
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
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { FormlyAttributes, FormlyValidationMessagesPipe } from '@ngx-formly/core';
import { TranslatePipe } from '@ngx-translate/core';
import { TrackerTag } from '@plastik/tracker/entities';
import {
  removeButtonsOf,
  TrackerRemovableTagChipComponent,
  TrackerTagChipComponent,
} from '@plastik/tracker/ui';
import {
  cleanTagName,
  focusNear,
  MAX_TAG_NAME_LENGTH,
  tagNameKey,
  TagOption,
  tagOptions,
} from '@plastik/tracker/util';

import { TrackerFieldType } from './field-type';
import { registerTagSettler, setHalfTypedTag } from './half-typed-tag';
import { TrackerRequiredInputDirective } from './required-input.directive';
import { TrackerTagLineComponent } from './tag-line.component';
import { TrackerTagValue } from './tracker-tag-value';

/** The most tags proposed under the field. */
const MAX_PROPOSALS = 6;

export interface TrackerTagsProps {
  /** Every tag, the archived ones too, with the most used first. */
  tags: Signal<readonly TrackerTag[]>;
  /** How many expenses each tag has, by its id. Null while it is not known. */
  uses: Signal<Readonly<Record<string, number>> | null>;
  /** What to propose while no tag has expenses. */
  starters?: readonly TrackerTagValue[];
}

/** What the live region says: a key and the name of the tag. */
interface Announcement {
  readonly key: string;
  readonly name: string;
}

/**
 * The tags of an expense or an income (`tracker-tags`): the chosen ones, a search that also creates, and
 * the most used ones a press away. Its value is a list of `TrackerTagValue`.
 *
 * It creates nothing. A tag with no `id` in the value is one that whoever saves has to write. Before
 * saving, call `settleTypedTag` with its control.
 */
@Component({
  selector: 'tracker-tags-type',
  imports: [
    AsyncPipe,
    FormlyAttributes,
    FormlyValidationMessagesPipe,
    MatAutocomplete,
    MatAutocompleteTrigger,
    MatError,
    MatFormField,
    MatIcon,
    MatInput,
    MatLabel,
    MatOption,
    ReactiveFormsModule,
    TrackerRemovableTagChipComponent,
    TrackerRequiredInputDirective,
    TrackerTagChipComponent,
    TrackerTagLineComponent,
    TranslatePipe,
  ],
  templateUrl: './tags-type.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerTagsTypeComponent extends TrackerFieldType<TrackerTagsProps> implements OnInit {
  readonly #injector = inject(Injector);
  readonly #destroyRef = inject(DestroyRef);
  readonly #changeDetector = inject(ChangeDetectorRef);

  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly trigger = viewChild.required(MatAutocompleteTrigger);
  private readonly removableChips = viewChildren(TrackerRemovableTagChipComponent);
  private readonly proposalButtons = viewChildren<ElementRef<HTMLButtonElement>>('proposalButton');
  readonly #removeButtons = removeButtonsOf(this.removableChips);

  protected readonly maxLength = MAX_TAG_NAME_LENGTH;
  /** The text of the search. Material also puts the option in it for an instant when one is picked. */
  protected readonly typed = new FormControl<string | TagOption>('', { nonNullable: true });
  readonly #typedText = signal('');

  protected readonly chosen = signal<readonly TrackerTagValue[]>([]);
  readonly #chosenKeys = computed(() => new Set(this.chosen().map(({ name }) => tagNameKey(name))));

  protected readonly isPanelOpen = signal(false);
  protected readonly found = computed(() => this.#optionsFor(this.#typedText()));
  /** The tag whose name is almost the one typed. */
  protected readonly similar = computed(() => {
    const option = this.found().find(one => one.kind === 'existing' && one.isSimilar);

    return option?.kind === 'existing' ? option.tag : undefined;
  });

  readonly #lastChange = signal<Announcement | null>(null);
  protected readonly announcement = computed<Announcement | null>(() => {
    const similar = this.similar();

    return similar ? { key: 'fields.tags.similar', name: similar.name } : this.#lastChange();
  });

  /** Whether to propose the starters. Not while the uses are unknown: there may be tags in use. */
  protected readonly isStarting = computed(() => {
    const uses = this.props.uses();

    return !!uses && !this.props.tags().some(({ id }) => uses[id]);
  });

  /** What is offered under the field, with nothing already chosen. */
  protected readonly proposals = computed<readonly TrackerTagValue[]>(() => {
    const uses = this.props.uses();

    if (!uses) {
      return [];
    }

    const offered = this.isStarting()
      ? (this.props.starters ?? []).flatMap(starter => this.#starterOrTag(starter) ?? [])
      : this.props.tags().filter(({ id, archived }) => !archived && uses[id]);

    return offered
      .filter(({ name }) => !this.#chosenKeys().has(tagNameKey(name)))
      .slice(0, MAX_PROPOSALS);
  });

  #isOwnWrite = false;

  constructor() {
    super();

    this.typed.valueChanges.pipe(takeUntilDestroyed()).subscribe(text => {
      if (typeof text === 'string') {
        this.#onTyped(text);
      }
    });
  }

  ngOnInit(): void {
    this.chosen.set(this.formControl.value ?? []);
    registerTagSettler(this.formControl, () => this.#settle());

    this.formControl.valueChanges
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe((tags: readonly TrackerTagValue[] | null) => {
        this.chosen.set(tags ?? []);

        // The form has been filled again: what was half typed belonged to the one before.
        if (!this.#isOwnWrite) {
          this.#lastChange.set(null);
          this.#setTyped('');
        }
      });
  }

  /**
   * What an option leaves in the search: nothing, because it becomes a chip.
   * @param {string | TagOption} value The text, or the option just picked.
   * @returns {string} The text.
   */
  protected readonly displayTyped = (value: string | TagOption): string =>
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

  protected pick(option: TagOption): void {
    this.#setTyped('');
    this.#add(this.#valueOfOption(option));
  }

  protected propose(tag: TrackerTagValue, index: number): void {
    this.#add(tag);
    this.#focusAfterRender(this.proposalButtons, index);
  }

  protected remove(event: Event, index: number): void {
    // The form field would focus the search, and a phone would open its keyboard.
    event.stopPropagation();
    this.#removeAt(index);
    this.#focusAfterRender(this.#removeButtons, index);
  }

  /**
   * The keys that the autocomplete does not handle. Its own listener runs first.
   * @param {KeyboardEvent} event The key.
   * @returns {void}
   */
  protected onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'Enter':
        this.#onEnter(event);
        break;
      case 'Escape':
        this.#onEscape(event);
        break;
      case 'Backspace':
        if (!this.search().nativeElement.value && !event.repeat && this.chosen().length) {
          this.#removeAt(this.chosen().length - 1);
        }
        break;
    }
  }

  /**
   * With a text, Enter picks and never submits the form. Without it, it submits.
   * @param {KeyboardEvent} event The key.
   * @returns {void}
   */
  #onEnter(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing || !this.#typedText().trim()) {
      return;
    }

    event.preventDefault();
    this.#pickFirst(this.#typedText());
    this.#setTyped('');
    this.trigger().closePanel();
  }

  /**
   * With a text or the list open, Escape clears them and goes no further, or it would close the dialog.
   * @param {KeyboardEvent} event The key.
   * @returns {void}
   */
  #onEscape(event: KeyboardEvent): void {
    if (this.#typedText() || this.trigger().panelOpen) {
      event.stopPropagation();
      this.#setTyped('');
    }

    // Also with no options: the overlay is there, empty, and would take the key from the dialog.
    this.trigger().closePanel();
  }

  /**
   * Takes what was typed. A comma ends a tag, so everything before the last one is picked.
   * @param {string} text The text of the search.
   * @returns {void}
   */
  #onTyped(text: string): void {
    this.#setHalfTyped('');
    this.#lastChange.set(null);

    const names = text.split(',');
    const rest = names.pop() ?? '';

    if (!names.length) {
      this.#typedText.set(text);

      return;
    }

    names.forEach(name => this.#pickFirst(name));
    this.#setTyped(rest.trimStart());
  }

  #setTyped(text: string): void {
    this.typed.setValue(text, { emitEvent: false });
    this.#typedText.set(text);
    this.#setHalfTyped('');
  }

  #setHalfTyped(text: string): void {
    this.#isOwnWrite = true;
    setHalfTypedTag(this.formControl, text);
    this.#isOwnWrite = false;
  }

  #optionsFor(text: string): TagOption[] {
    return tagOptions(
      text,
      this.props.tags(),
      this.chosen().map(({ name }) => name)
    );
  }

  /**
   * Picks the first option of a text: the tag with that name, the one that best matches, or a new one.
   * @param {string} text The text.
   * @returns {void}
   */
  #pickFirst(text: string): void {
    const [first] = this.#optionsFor(text);

    if (first) {
      this.#add(this.#valueOfOption(first));
    }
  }

  #settle(): void {
    const name = cleanTagName(this.#typedText());
    const key = tagNameKey(name);
    const tag = this.props.tags().find(known => !known.archived && tagNameKey(known.name) === key);

    if (!name || this.#chosenKeys().has(key)) {
      this.#setTyped('');
    } else if (tag) {
      this.#setTyped('');
      this.#add(tag);
    } else {
      this.#setHalfTyped(name);

      // Without the focus, the list opens by itself when the form focuses its first error.
      if (this.search().nativeElement === document.activeElement) {
        this.trigger().openPanel();
      }
    }

    this.#changeDetector.markForCheck();
  }

  #add({ id, name, color, icon }: TrackerTagValue): void {
    this.#write([...this.chosen(), id ? { id, name, color, icon } : { name, color, icon }]);
    this.#lastChange.set({ key: 'fields.tags.added', name });
  }

  #removeAt(index: number): void {
    const { name } = this.chosen()[index];

    this.#write(this.chosen().filter((_tag, position) => position !== index));
    this.#lastChange.set({ key: 'fields.tags.removed', name });
  }

  #write(tags: readonly TrackerTagValue[]): void {
    this.#isOwnWrite = true;
    this.formControl.setValue(tags);
    this.formControl.markAsDirty();
    this.#isOwnWrite = false;
  }

  /**
   * What an option puts in the value. An archived tag goes without its `id`, so that saving brings it back.
   * @param {TagOption} option The option.
   * @returns {TrackerTagValue} The tag.
   */
  #valueOfOption(option: TagOption): TrackerTagValue {
    if (option.kind === 'existing') {
      return option.tag;
    }

    if (option.kind === 'restore') {
      const { name, color, icon } = option.tag;

      return { name, color, icon };
    }

    const key = tagNameKey(option.name);
    const starter = this.props.starters?.find(({ name }) => tagNameKey(name) === key);

    return starter ?? { name: option.name, color: '', icon: '' };
  }

  /**
   * A starter, or the tag that already has its name.
   * @param {TrackerTagValue} starter The starter.
   * @returns {TrackerTagValue | null} Null when that tag is archived: somebody did not want it.
   */
  #starterOrTag(starter: TrackerTagValue): TrackerTagValue | null {
    const key = tagNameKey(starter.name);
    const tag = this.props.tags().find(({ name }) => tagNameKey(name) === key);

    return tag?.archived ? null : (tag ?? starter);
  }

  /**
   * Keeps the focus near a button that has just gone: on the one in its place, or on the search.
   * @param {Signal<readonly ElementRef<HTMLElement>[]>} buttons The buttons it was one of.
   * @param {number} index Its position.
   * @returns {void}
   */
  #focusAfterRender(buttons: Signal<readonly ElementRef<HTMLElement>[]>, index: number): void {
    afterNextRender(() => focusNear(buttons(), index, this.search()), {
      injector: this.#injector,
    });
  }
}
