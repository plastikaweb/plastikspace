/**
 * The path of each screen, as the routes declare it. Every address of the app comes from here. The
 * email of a new password also links to `resetPassword`, from the template in `pb_schema.json`.
 */
export const TRACKER_PATHS = {
  expenses: 'expenses',
  more: 'more',
  tags: 'tags',
  bin: 'bin',
  settings: 'settings',
  login: 'login',
  forgotPassword: 'forgot-password',
  forgotPasswordSent: 'forgot-password-sent',
  resetPassword: 'reset-password',
} as const;

type TrackerPaths = typeof TRACKER_PATHS;

/**
 * The same screens from the root of the app, as the links and the guards use them.
 */
export const TRACKER_URLS = Object.fromEntries(
  Object.entries(TRACKER_PATHS).map(([screen, path]) => [screen, `/${path}`])
) as { readonly [Screen in keyof TrackerPaths]: `/${TrackerPaths[Screen]}` };
