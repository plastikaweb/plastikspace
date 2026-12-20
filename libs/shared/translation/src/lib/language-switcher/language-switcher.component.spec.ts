import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { LanguageSwitcherComponent } from './language-switcher.component';

describe('LanguageSwitcherComponent', () => {
  let component: LanguageSwitcherComponent;
  let fixture: ComponentFixture<LanguageSwitcherComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LanguageSwitcherComponent],
      providers: [provideZonelessChangeDetection(), provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(LanguageSwitcherComponent);
    component = fixture.componentInstance;

    // Set required inputs
    fixture.componentRef.setInput('languages', ['ca', 'es']);
    fixture.componentRef.setInput('current', 'ca');

    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the language icon', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const icon = compiled.querySelector('mat-icon');

    expect(icon?.textContent).toContain('language');
  });

  it('should tell which language of the menu is chosen', async () => {
    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();

    const items = Array.from(document.querySelectorAll('[mat-menu-item]'));

    expect(items.map(element => element.getAttribute('role'))).toEqual(
      Array(2).fill('menuitemradio')
    );
    expect(items.map(element => element.getAttribute('aria-checked'))).toEqual(['true', 'false']);
    expect(document.querySelector('[role="menu"]')?.getAttribute('aria-label')).toBe(
      'shared.translation.selectLanguage'
    );
  });

  it('should emit languageChange when a language is selected', () => {
    const emitSpy = vi.spyOn(component.languageChange, 'emit');

    component.onSelect('es');
    expect(emitSpy).toHaveBeenCalledWith('es');
  });

  it('should not emit languageChange if the same language is selected', () => {
    const emitSpy = vi.spyOn(component.languageChange, 'emit');

    component.onSelect('ca');
    expect(emitSpy).not.toHaveBeenCalled();
  });
});
