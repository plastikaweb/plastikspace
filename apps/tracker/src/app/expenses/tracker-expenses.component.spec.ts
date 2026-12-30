import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { axe } from 'vitest-axe';

import { TrackerExpensesComponent } from './tracker-expenses.component';

describe('TrackerExpensesComponent', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrackerExpensesComponent],
      providers: [provideTranslateService()],
    }).compileComponents();

    const fixture = TestBed.createComponent(TrackerExpensesComponent);

    fixture.detectChanges();
    host = fixture.nativeElement;
  });

  it('says that the section is not built yet, under the heading of the shell', () => {
    expect(host.querySelector('h1')).toBeNull();
    expect(host.querySelector('h2')?.textContent?.trim()).toBe('expenses.provisional.title');
    expect(host.textContent).toContain('expenses.provisional.body');
  });

  it('has no accessibility violations', async () => {
    expect(await axe(host)).toHaveNoViolations();
  });
});
