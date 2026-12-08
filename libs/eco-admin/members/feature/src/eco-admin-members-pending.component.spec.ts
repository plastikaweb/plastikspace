import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { axe } from 'vitest-axe';

import { EcoAdminMembersPendingComponent } from './eco-admin-members-pending.component';

describe('EcoAdminMembersPendingComponent', () => {
  it('says the section is still to come, under a second-level heading', async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });

    const fixture = TestBed.createComponent(EcoAdminMembersPendingComponent);
    const host: HTMLElement = fixture.nativeElement;

    fixture.detectChanges();

    expect(host.querySelector('h2')?.textContent).toContain('shell.placeholder.title');
    expect(host.querySelector('p')?.textContent).toContain('shell.placeholder.body');
    expect(host.querySelector('mat-icon')?.getAttribute('aria-hidden')).toBe('true');
    expect(await axe(host)).toHaveNoViolations();
  });
});
