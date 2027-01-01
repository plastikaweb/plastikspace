import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { TrackerTagLineComponent } from './tracker-tag-line.component';

/** What every letter takes in these tests, in pixels. */
const LETTER_PX = 10;

const THREE = ['menjar', 'casa', 'roba'];
const FOUR = [...THREE, 'salut'];

describe('the tags of a row, in one line', () => {
  let resize: (width: number) => void;

  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        readonly observe = vi.fn();
        readonly disconnect = vi.fn();

        constructor(notify: (entries: { contentRect: { width: number } }[]) => void) {
          resize = width => notify([{ contentRect: { width } }]);
        }
      }
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      measureText: (text: string) => ({ width: text.length * LETTER_PX }),
    } as unknown as RenderingContext);
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // What somebody sees of the line, without the texts for a screen reader.
  const paint = (names: string[], width?: number, letterSpacing = ''): string => {
    const fixture = TestBed.createComponent(TrackerTagLineComponent);
    const line = fixture.nativeElement as HTMLElement;

    line.style.letterSpacing = letterSpacing;
    document.body.append(line);
    fixture.componentRef.setInput('names', names);
    fixture.detectChanges();

    if (width !== undefined) {
      resize(width);
      fixture.detectChanges();
    }

    const copy = line.cloneNode(true) as HTMLElement;

    copy.querySelectorAll('.sr-only').forEach(hidden => hidden.remove());

    return copy.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  };

  it.each([
    ['all of them when they fit to the pixel', THREE, 200, 'menjar · casa · roba'],
    ['one less when a pixel is missing', THREE, 199, 'menjar · casa +1'],
    ['three at most, with room for more', FOUR, 2000, 'menjar · casa · roba +1'],
    ['three when the «+N» fits too', FOUR, 228, 'menjar · casa · roba +1'],
    ['two when the «+N» does not fit', FOUR, 227, 'menjar · casa +2'],
    ['the first one always', FOUR, 5, 'menjar +3'],
    ['three in a line that is folded away', FOUR, 0, 'menjar · casa · roba +1'],
    ['nothing without tags', [], 200, ''],
  ])('shows %s', (_, names, width, text) => {
    expect(paint(names, width)).toBe(text);
  });

  it('counts the space between the letters', () => {
    expect(paint(THREE, 219, '1px')).toBe('menjar · casa +1');
    expect(paint(THREE, 220, '1px')).toBe('menjar · casa · roba');
  });

  it('shows three until it is measured', () => {
    expect(paint(FOUR)).toBe('menjar · casa · roba +1');
  });
});
