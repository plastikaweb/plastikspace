import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CapitalizePipe } from './capitalize.pipe';

@Component({
  selector: 'plastik-capitalize-host',
  imports: [CapitalizePipe],
  template: `{{ text() | capitalize }}|{{ text() | capitalize: 'ca' }}`,
})
class CapitalizeHostComponent {
  readonly text = signal<string | null | undefined>('istanbul és lluny');
}

describe('CapitalizePipe', () => {
  const paint = (text: string | null | undefined): string => {
    const fixture = TestBed.createComponent(CapitalizeHostComponent);

    fixture.componentInstance.text.set(text);
    fixture.detectChanges();

    return fixture.nativeElement.textContent;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'tr' }] });
  });

  it('takes the language of the app, or the one it is given', () => {
    expect(paint('istanbul és lluny')).toBe('İstanbul és lluny|Istanbul és lluny');
  });

  it.each([null, undefined, ''])('paints nothing for %o', text => {
    expect(paint(text)).toBe('|');
  });
});
