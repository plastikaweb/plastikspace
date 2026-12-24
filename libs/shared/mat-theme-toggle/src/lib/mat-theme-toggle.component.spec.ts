import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { MatThemeToggleComponent } from './mat-theme-toggle.component';
import { MatThemeToggleService } from './mat-theme-toggle.service';

describe('MatThemeToggleComponent', () => {
  let component: MatThemeToggleComponent;
  let fixture: ComponentFixture<MatThemeToggleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatThemeToggleComponent],
      providers: [provideTranslateService(), provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(MatThemeToggleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should tell which theme of the menu is chosen', async () => {
    const service = TestBed.inject(MatThemeToggleService);

    service.setTheme('dark');
    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();

    const items = Array.from(document.querySelectorAll('[mat-menu-item]'));
    const chosen = service.getThemes().map(theme => String(theme.id === 'dark'));

    expect(items.map(element => element.getAttribute('role'))).toEqual(
      items.map(() => 'menuitemradio')
    );
    expect(items.map(element => element.getAttribute('aria-checked'))).toEqual(chosen);
    expect(document.querySelector('[role="menu"]')?.getAttribute('aria-label')).toBe(
      'common.theme.toggleAriaLabel'
    );
  });
});
