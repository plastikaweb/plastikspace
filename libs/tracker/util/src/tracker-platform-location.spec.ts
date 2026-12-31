import { Location, PlatformLocation } from '@angular/common';
import { TestBed } from '@angular/core/testing';

import { TrackerPlatformLocation } from './tracker-platform-location';

describe('TrackerPlatformLocation', () => {
  let heard: ReturnType<typeof vi.fn>;

  const move = (state: unknown): void => {
    window.dispatchEvent(new PopStateEvent('popstate', { state }));
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: PlatformLocation, useExisting: TrackerPlatformLocation }],
    });
    heard = vi.fn();
    TestBed.inject(Location).subscribe(event => heard(event.state));
  });

  it('lets Angular hear every move while nobody keeps any', () => {
    move('screen');

    expect(heard).toHaveBeenCalledExactlyOnceWith('screen');
  });

  it('keeps from Angular only the moves that somebody asked for, though they asked later', () => {
    const isKept = vi.fn((event: { state: unknown }) => event.state === 'sheet');

    TestBed.inject(TrackerPlatformLocation).keepMoves(isKept);
    move('sheet');
    move('screen');

    expect(isKept).toHaveBeenCalledTimes(2);
    expect(heard).toHaveBeenCalledExactlyOnceWith('screen');
  });
});
