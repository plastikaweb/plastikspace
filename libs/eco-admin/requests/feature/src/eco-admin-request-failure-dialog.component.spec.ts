import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { provideTranslateService } from '@ngx-translate/core';
import type { EcoAdminRequestWriteResult } from '@plastik/eco-admin/requests/data-access';
import { axe } from 'vitest-axe';

import {
  EcoAdminRequestFailureDialogComponent,
  EcoAdminRequestWriteAction,
} from './eco-admin-request-failure-dialog.component';

describe('EcoAdminRequestFailureDialogComponent', () => {
  let fixture: ComponentFixture<EcoAdminRequestFailureDialogComponent>;
  let host: HTMLElement;

  const render = (
    result: EcoAdminRequestWriteResult,
    action: EcoAdminRequestWriteAction = 'reply',
    canGoBack = true
  ) => {
    fixture.componentRef.setInput('result', result);
    fixture.componentRef.setInput('action', action);
    fixture.componentRef.setInput('canGoBack', canGoBack);
    fixture.detectChanges();
  };
  const buttons = () =>
    Array.from(host.querySelectorAll('button')).map(button => button.textContent?.trim());

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [EcoAdminRequestFailureDialogComponent],
      providers: [
        provideTranslateService(),
        { provide: MatDialogRef, useValue: { close: vi.fn() } },
      ],
    });

    fixture = TestBed.createComponent(EcoAdminRequestFailureDialogComponent);
    host = fixture.nativeElement;
  });

  it('says why the write failed and offers the way back to what was written', () => {
    render('mailDown');

    expect(host.querySelector('h2')?.textContent).toContain('requests.failure.title.reply');
    expect(host.textContent).toContain('requests.failure.body.mailDown');
    expect(host.textContent).toContain('requests.failure.kept');
    expect(buttons()).toEqual(['requests.failure.close', 'requests.failure.back.reply']);
  });

  it('names the dismissal when that is what failed', () => {
    render('needsReason', 'dismiss');

    expect(host.querySelector('h2')?.textContent).toContain('requests.failure.title.dismiss');
    expect(buttons()).toContain('requests.failure.back.dismiss');
  });

  it('offers no second send when the mail went out', () => {
    render('sentNotSaved');

    expect(host.querySelector('h2')?.textContent).toContain('requests.failure.title.sentNotSaved');
    expect(host.textContent).not.toContain('requests.failure.kept');
    expect(buttons()).toEqual(['requests.failure.ok']);
  });

  it('has its own title when nobody knows whether the write landed', () => {
    render('unconfirmed');

    expect(host.querySelector('h2')?.textContent).toContain('requests.failure.title.unconfirmed');
    expect(buttons()).toContain('requests.failure.back.reply');
  });

  it('offers no way back once the session is closed, and still says the text is kept', () => {
    render('mailDown', 'reply', false);

    expect(host.textContent).toContain('requests.failure.kept');
    expect(buttons()).toEqual(['requests.failure.ok']);
  });

  it('has no accessibility violations', async () => {
    render('tooMany');

    expect(await axe(host)).toHaveNoViolations();
  });
});
