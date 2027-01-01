import { TRACKER_URLS } from '@plastik/tracker/entities';

/**
 * An entry of the main navigation. Its label is also the heading of its screen.
 */
interface TrackerNavEntry {
  readonly path: string;
  readonly icon: string;
  readonly labelKey: string;
  /** Where it shows: on the side bar of a wide screen, on the bottom one of the others, or on both. */
  readonly shownOn: 'side' | 'bottom' | 'both';
  /** Whether the side bar leaves a gap before it. */
  readonly startsGroup?: boolean;
}

/**
 * The navigation of the app, in its order. A section enters with its line here, its path in
 * `TRACKER_PATHS` and its route in `app.routes.ts`, and not before it exists.
 */
export const TRACKER_NAV: readonly TrackerNavEntry[] = [
  { path: TRACKER_URLS.expenses, icon: 'receipt_long', labelKey: 'nav.expenses', shownOn: 'both' },
  { path: TRACKER_URLS.more, icon: 'more_horiz', labelKey: 'nav.more', shownOn: 'bottom' },
  { path: TRACKER_URLS.tags, icon: 'sell', labelKey: 'nav.tags', shownOn: 'side' },
  {
    path: TRACKER_URLS.bin,
    icon: 'delete',
    labelKey: 'nav.bin',
    shownOn: 'side',
    startsGroup: true,
  },
  { path: TRACKER_URLS.settings, icon: 'settings', labelKey: 'nav.settings', shownOn: 'side' },
];

/**
 * The sections that a narrow screen reaches through «Més».
 */
export const TRACKER_SECTIONS_UNDER_MORE = TRACKER_NAV.filter(entry => entry.shownOn === 'side');
