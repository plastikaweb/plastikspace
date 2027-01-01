import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { axe } from 'vitest-axe';

import { TrackerStaleNoticeComponent } from './tracker-stale-notice.component';

describe('TrackerStaleNoticeComponent', () => {
  let fixture: ComponentFixture<TrackerStaleNoticeComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });

    fixture = TestBed.createComponent(TrackerStaleNoticeComponent);
    fixture.componentRef.setInput('text', 'These may be old');
    fixture.detectChanges();
  });

  it('says what is old, in the color of a warning', () => {
    const host: HTMLElement = fixture.nativeElement;

    expect(host.querySelector('p')?.textContent).toBe('These may be old');
    expect(host.getAttribute('data-status')).toBe('warning');
  });

  it('asks to try again', () => {
    const retried = vi.fn();

    fixture.componentInstance.retried.subscribe(retried);
    fixture.nativeElement.querySelector('button').click();

    expect(retried).toHaveBeenCalledOnce();
  });

  it('has no accessibility violations', async () => {
    expect(await axe(fixture.nativeElement)).toHaveNoViolations();
  });
});
