import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatTooltip } from '@angular/material/tooltip';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { expect, vi } from 'vitest';
import { axe } from 'vitest-axe';
import * as axeMatchers from 'vitest-axe/matchers';
import { BreadcrumbItem, EcoStoreBreadcrumbsComponent } from './eco-store-breadcrumbs.component';

/**
 * Extend Vitest matchers with axe matchers for accessibility testing.
 * This ensures that `toHaveNoViolations()` is available on `expect()`.
 */
expect.extend(axeMatchers);

describe('EcoStoreBreadcrumbsComponent', () => {
  let component: EcoStoreBreadcrumbsComponent;
  let fixture: ComponentFixture<EcoStoreBreadcrumbsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EcoStoreBreadcrumbsComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: '**', children: [] }]),
        provideTranslateService(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EcoStoreBreadcrumbsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a list item for each breadcrumb item', async () => {
    const items: BreadcrumbItem[] = [
      { label: 'Home', routerLink: ['/'] },
      { label: 'Products', routerLink: ['/botiga'] },
      { label: 'Detail' },
    ];

    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();
    await fixture.whenStable();

    const listItems = fixture.debugElement.queryAll(By.css('li'));

    // +1 for the back button li
    expect(listItems.length).toBe(items.length + 1);
  });

  it('should render a link for items with routerLink', async () => {
    const items: BreadcrumbItem[] = [{ label: 'Home', routerLink: ['/'] }];

    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();
    await fixture.whenStable();

    const link = fixture.debugElement.query(By.css('a'));

    expect(link).toBeTruthy();
    expect(link.nativeElement.textContent).toContain('Home');
  });

  it('should render a span (no link) for the current page item', async () => {
    const items: BreadcrumbItem[] = [{ label: 'Current page' }];

    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();
    await fixture.whenStable();

    const span = fixture.debugElement.query(By.css('li > span'));

    expect(span).toBeTruthy();
    expect(span.nativeElement.textContent.trim()).toBe('Current page');
  });

  it('should render a skeleton placeholder when item.loading is true', async () => {
    const items: BreadcrumbItem[] = [{ loading: true, skeletonWidth: '4rem' }];

    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();
    await fixture.whenStable();

    const skeleton = fixture.debugElement.query(By.css('[aria-hidden="true"].animate-pulse'));

    expect(skeleton).toBeTruthy();
  });

  it('should emit goBack when the back button is clicked', async () => {
    fixture.componentRef.setInput('backAriaLabel', 'Go back');
    fixture.detectChanges();
    await fixture.whenStable();

    const goBackSpy = vi.spyOn(component.goBack, 'emit');
    const button = fixture.debugElement.query(By.css('button[matIconButton]'));

    button.nativeElement.click();

    expect(goBackSpy).toHaveBeenCalledOnce();
  });

  it('should mirror the back button aria-label with a matching matTooltip', async () => {
    const label = 'Tornar enrere';

    fixture.componentRef.setInput('backAriaLabel', label);
    fixture.detectChanges();
    await fixture.whenStable();

    const button = fixture.debugElement.query(By.css('button[matIconButton]'));
    const ariaLabel = button.nativeElement.getAttribute('aria-label');
    const tooltipMessage = button.injector.get(MatTooltip).message;

    expect(tooltipMessage).toBe(ariaLabel);
    expect(tooltipMessage).toBe(label);
  });

  it('should name the navigation landmark', () => {
    const nav = fixture.debugElement.query(By.css('nav'));

    expect(nav.nativeElement.getAttribute('aria-label')).toBe('common.a11y.breadcrumbsNavigation');
  });

  describe('current page', () => {
    const currentPageTexts = async (url: string, items: BreadcrumbItem[]): Promise<string[]> => {
      await TestBed.inject(Router).navigateByUrl(url);
      fixture.componentRef.setInput('items', items);
      await fixture.whenStable();

      return fixture.debugElement
        .queryAll(By.css('[aria-current="page"]'))
        .map(element => element.nativeElement.textContent.trim());
    };

    it('should mark the last item when it is plain text', async () => {
      const marked = await currentPageTexts('/botiga/oli/oli-verge', [
        { label: 'Botiga', routerLink: ['/botiga'] },
        { label: 'Oli', routerLink: ['/botiga', 'oli'] },
        { label: 'Oli verge' },
      ]);

      expect(marked).toEqual(['Oli verge']);
    });

    it('should mark the link that points at the page on screen, whatever its query', async () => {
      const marked = await currentPageTexts('/botiga?page=2', [
        { label: 'Inici', routerLink: ['/'] },
        { label: 'Botiga', routerLink: ['/botiga'] },
      ]);

      expect(marked).toEqual(['Botiga']);
    });

    it('should not mark a last link that points at another page', async () => {
      const marked = await currentPageTexts('/comandes/abc123', [
        { label: 'Comandes', routerLink: ['/comandes'] },
      ]);

      expect(marked).toEqual([]);
    });
  });

  it('should have no accessibility violations', async () => {
    const items: BreadcrumbItem[] = [{ label: 'Home', routerLink: ['/'] }, { label: 'Detail' }];

    fixture.componentRef.setInput('items', items);
    fixture.componentRef.setInput('backAriaLabel', 'Go back');
    fixture.detectChanges();
    await fixture.whenStable();

    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  }, 10000);
});
