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
 * The screen that lists the sections with no place on the bottom bar.
 */
export const TRACKER_MORE_PATH = '/mes';

/**
 * The navigation of the app, in its order. A section enters with its line here and its route in
 * `app.routes.ts`, and not before it exists.
 */
export const TRACKER_NAV: readonly TrackerNavEntry[] = [
  { path: '/despeses', icon: 'receipt_long', labelKey: 'nav.expenses', shownOn: 'both' },
  { path: TRACKER_MORE_PATH, icon: 'more_horiz', labelKey: 'nav.more', shownOn: 'bottom' },
  { path: '/etiquetes', icon: 'sell', labelKey: 'nav.tags', shownOn: 'side' },
  {
    path: '/ajustos',
    icon: 'settings',
    labelKey: 'nav.settings',
    shownOn: 'side',
    startsGroup: true,
  },
];

/**
 * The sections that a narrow screen reaches through «Més».
 */
export const TRACKER_SECTIONS_UNDER_MORE = TRACKER_NAV.filter(entry => entry.shownOn === 'side');
