import { StatusVariant } from './status-variant';

/**
 * The semantic type of an alert banner: a status variant, less `neutral`, which a banner that
 * says something has no use for. The banner carries it in `data-status`, where the status binding
 * of the application's token source gives it its colors.
 */
export type AlertType = Exclude<StatusVariant, 'neutral'>;

export const ALERT_ICONS: Record<AlertType, string> = {
  // eslint-disable-next-line id-denylist -- The key is a status variant, not a vague name.
  info: 'info',
  warning: 'warning',
  success: 'check_circle',
  error: 'error',
};
