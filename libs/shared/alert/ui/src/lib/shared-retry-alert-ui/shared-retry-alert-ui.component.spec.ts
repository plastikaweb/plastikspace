import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { axe } from 'vitest-axe';
import { SharedRetryAlertUiComponent } from './shared-retry-alert-ui.component';

describe('SharedRetryAlertUiComponent', () => {
  let fixture: ComponentFixture<SharedRetryAlertUiComponent>;
  let host: HTMLElement;
  let content: HTMLElement;
  let endRetry: () => void;
  const retry = vi.fn();

  const button = (): HTMLButtonElement | null => host.querySelector('button');
  const status = (): string | undefined =>
    host.querySelector('[role="status"]')?.textContent?.trim();

  /**
   * Presses the button, with the focus on it, as a person does.
   */
  function pressRetry(): void {
    button()?.focus();
    button()?.click();
    // What a store does when the new request starts: the failure of the one before is forgotten.
    fixture.componentRef.setInput('hasFailed', false);
    fixture.detectChanges();
  }

  /**
   * Ends the request that the button started.
   * @param {boolean} hasFailed - Whether it failed again.
   */
  async function settle(hasFailed: boolean): Promise<void> {
    fixture.componentRef.setInput('hasFailed', hasFailed);
    endRetry();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => {
    retry.mockReset().mockImplementation(() => new Promise<void>(resolve => (endRetry = resolve)));
    TestBed.configureTestingModule({
      imports: [SharedRetryAlertUiComponent],
      providers: [provideTranslateService()],
    });
    fixture = TestBed.createComponent(SharedRetryAlertUiComponent);
    host = fixture.nativeElement;
    content = document.createElement('section');
    content.tabIndex = -1;
    document.body.append(host, content);
    fixture.componentRef.setInput('focusTarget', content);
    fixture.componentRef.setInput('hasFailed', true);
    fixture.componentRef.setInput('retry', retry);
    fixture.componentRef.setInput('errorText', 'Could not load');
    fixture.componentRef.setInput('retryingText', 'Loading again');
    fixture.componentRef.setInput('loadedText', 'Loaded');
    fixture.componentRef.setInput('retryLabel', 'Try again');
    fixture.detectChanges();
  });

  afterEach(() => content.remove());

  it('says what failed, in an alert, with a button to try again', async () => {
    expect(host.querySelector('[role="alert"]')?.textContent).toContain('Could not load');
    expect(button()?.textContent).toContain('Try again');
    expect(await axe(host)).toHaveNoViolations();
  });

  it('shows nothing while nothing has failed', () => {
    fixture.componentRef.setInput('hasFailed', false);
    fixture.detectChanges();

    expect(host.textContent?.trim()).toBe('');
    expect(host.classList).toContain('sr-only');
  });

  it('says that it is loading again, and does not ask twice', async () => {
    pressRetry();
    button()?.click();

    expect(retry).toHaveBeenCalledTimes(1);
    expect(host.textContent).toContain('Loading again');
    expect(button()?.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(button());
    await settle(false);
  });

  it('says that it failed again, and keeps the focus on the button', async () => {
    pressRetry();
    await settle(true);

    expect(host.textContent).toContain('Could not load');
    expect(document.activeElement).toBe(button());

    pressRetry();
    expect(retry).toHaveBeenCalledTimes(2);
    await settle(false);
  });

  it('gives the focus to the content and says that it loaded when the retry works', async () => {
    pressRetry();
    await settle(false);

    expect(button()).toBeNull();
    expect(document.activeElement).toBe(content);
    expect(status()).toBe('Loaded');
  });

  it('leaves the focus where the person moved it, and says that it loaded all the same', async () => {
    pressRetry();
    button()?.blur();
    await settle(false);

    expect(document.activeElement).toBe(document.body);
    expect(status()).toBe('Loaded');
  });

  it('keeps the status region in the page, empty until a retry works', async () => {
    expect(status()).toBe('');

    pressRetry();
    expect(status()).toBe('');

    await settle(true);
    expect(status()).toBe('');
  });

  it('does nothing when the person left the page while it loaded', async () => {
    pressRetry();
    fixture.destroy();
    endRetry();
    // A failure here would be an unhandled rejection, and Vitest fails the run for it.
    await new Promise(resolve => setTimeout(resolve));

    expect(document.activeElement).not.toBe(content);
  });
});
