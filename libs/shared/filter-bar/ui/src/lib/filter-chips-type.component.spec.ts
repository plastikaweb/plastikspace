import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { FormlyFieldConfig, FormlyForm } from '@ngx-formly/core';
import { Subject } from 'rxjs';

import { FILTER_CHIPS_TYPE, FilterChipsOption } from './filter-chips-type.component';
import { provideFilterBarFormly } from './provide-filter-bar-formly';

const OPTIONS: FilterChipsOption<string>[] = [
  { value: 'ALL', label: 'All', count: 4 },
  { value: 'OPEN', label: 'Open', count: 0 },
  { value: 'DONE', label: 'Done', count: null },
];

/** A Formly form with no filter bar around it: the type is the row of chips. */
@Component({
  imports: [FormlyForm],
  template: `<formly-form [fields]="fields" [form]="form" [model]="model" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  readonly form = new FormGroup({});
  model: { state?: string } = { state: 'OPEN' };
  fields: FormlyFieldConfig[] = [
    { key: 'state', type: FILTER_CHIPS_TYPE, props: { label: 'State', options: OPTIONS } },
  ];
}

describe('FilterChipsTypeComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let page: HostComponent;

  const host = () => fixture.nativeElement as HTMLElement;
  const listbox = () => host().querySelector('mat-chip-listbox');
  const chips = () => Array.from(host().querySelectorAll('mat-chip-option'));
  const selected = () => chips().map(chip => chip.classList.contains('mat-mdc-chip-selected'));
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const choose = async (index: number) => {
    chips()[index].querySelector<HTMLElement>('button')?.click();
    await settle();
  };
  const open = async (setup?: (page: HostComponent) => void) => {
    fixture = TestBed.createComponent(HostComponent);
    page = fixture.componentInstance;
    setup?.(page);
    await settle();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideFilterBarFormly()] });
  });

  it('registers under the name a field asks for', async () => {
    await open();

    expect(FILTER_CHIPS_TYPE).toBe('filter-chips');
    expect(host().querySelector('plastik-filter-chips-type')).not.toBeNull();
  });

  it('names the group and marks the choice the field holds', async () => {
    await open();

    expect(listbox()?.getAttribute('aria-label')).toBe('State');
    expect(selected()).toEqual([false, true, false]);
  });

  it('says the figure of a choice after its label, a zero too, and none when it has none', async () => {
    await open();

    expect(chips().map(chip => chip.textContent?.trim())).toEqual(['All · 4', 'Open · 0', 'Done']);
  });

  it('marks the first choice while the field holds no value', async () => {
    await open(host => (host.model = {}));

    expect(selected()).toEqual([true, false, false]);
  });

  it('sets the field to the chip that is clicked', async () => {
    await open();
    await choose(2);

    expect(page.model).toEqual({ state: 'DONE' });
    expect(page.form.dirty).toBe(true);
    expect(selected()).toEqual([false, false, true]);
  });

  it('keeps the chosen chip chosen when it is clicked again', async () => {
    await open();
    await choose(1);

    expect(page.model).toEqual({ state: 'OPEN' });
    expect(page.form.dirty).toBe(false);
    expect(selected()).toEqual([false, true, false]);
  });

  it('draws the choices of a stream when it answers, and again with each answer', async () => {
    const options = new Subject<FilterChipsOption<string>[]>();

    await open(host => {
      host.fields = [
        {
          key: 'state',
          type: FILTER_CHIPS_TYPE,
          props: { label: 'State', options },
          expressions: { 'props.options': options },
        },
      ];
    });

    expect(chips()).toHaveLength(0);

    options.next(OPTIONS);
    await settle();

    expect(chips().map(chip => chip.textContent?.trim())).toEqual(['All · 4', 'Open · 0', 'Done']);
    expect(selected()).toEqual([false, true, false]);

    options.next([OPTIONS[0], { ...OPTIONS[1], count: 7 }, OPTIONS[2]]);
    await settle();

    expect(chips()[1].textContent?.trim()).toBe('Open · 7');
  });

  it('is disabled with its field', async () => {
    await open(host => {
      host.fields = [
        {
          key: 'state',
          type: FILTER_CHIPS_TYPE,
          props: { label: 'State', options: OPTIONS, disabled: true },
        },
      ];
    });

    expect(listbox()?.getAttribute('aria-disabled')).toBe('true');
  });
});
