import { ComponentRef, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { SortConfig, SortMenuOptions } from '@plastik/core/entities';
import { SortSelectorComponent } from './sort-selector.component';

describe('SortSelectorComponent', () => {
  let component: SortSelectorComponent;
  let fixture: ComponentFixture<SortSelectorComponent>;
  let componentRef: ComponentRef<SortSelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SortSelectorComponent],
      providers: [provideZonelessChangeDetection(), provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(SortSelectorComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;

    const options: SortMenuOptions = {
      name: [
        { id: 1, direction: 'asc', icon: 'arrow_upward' },
        { id: 2, direction: 'desc', icon: 'arrow_downward' },
      ],
      created: [
        { id: 3, direction: 'asc', icon: 'arrow_upward' },
        { id: 4, direction: 'desc', icon: 'arrow_downward' },
      ],
    };
    const current: SortConfig = { active: 'name', direction: 'asc' } as const;

    componentRef.setInput('options', options);
    componentRef.setInput('currentSort', current);
    componentRef.setInput('translationPrefix', 'products.sort');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render trigger text with current sort', () => {
    // We target the desktop button specifically using its Tailwind class.
    // Note: in JSDOM the classes are present as strings.
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button.md\\:flex\\!');

    expect(button).toBeTruthy();
    const text = button.textContent || '';

    expect(text).toContain('products.sort.label');
    expect(text).toContain('products.sort.nameAsc');
  });

  it('should tell which option of the menu is chosen', async () => {
    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();

    const items = Array.from(document.querySelectorAll('[mat-menu-item]'));

    expect(items.map(element => element.getAttribute('role'))).toEqual(
      Array(4).fill('menuitemradio')
    );
    expect(items.map(element => element.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'false',
      'false',
    ]);
    expect(document.querySelector('[role="menu"]')?.getAttribute('aria-label')).toBe(
      'products.sort.label'
    );
  });

  it('should emit sortChange on manual change', () => {
    const emitted: SortConfig[] = [];
    const sub = component.sortChange.subscribe(v => emitted.push(v));

    component.onSortChange({ active: 'name', direction: 'desc' });
    expect(emitted[0]).toEqual({ active: 'name', direction: 'desc' });

    sub.unsubscribe();
  });
});
