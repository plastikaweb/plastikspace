/**
 * The variants of the design system for whatever shows a state: a chip, a banner, a notification,
 * a label. Presentation only, never a domain state: a consumer maps its own states onto them
 * (`ORDER_STATUS_CONFIG` and `ecoStatusChipMaps` in `libs/eco/entities` do it for the eco domain).
 * `neutral` carries no weight, `info` is blue, `success` green, `warning` amber (attention) and
 * `error` red (a failure, something destructive).
 *
 * The colors of a variant are bound in one place, the status binding of the application's token
 * source (eco: `libs/eco/styles/src/_eco_tokens.css`). An element that carries
 * `data-status="<variant>"` gets the fill, the text and the edge of that variant in `--status-bg`,
 * `--status-fg` and `--status-edge`, and in `--status-ink` the text to show it with on a plain
 * surface, with no fill under it. A component sets the attribute and paints with those four: it
 * never names a variant in its styles, so no two components can show one state in two colors.
 */
export const STATUS_VARIANTS = ['neutral', 'info', 'success', 'warning', 'error'] as const;

/** One of {@link STATUS_VARIANTS}. */
export type StatusVariant = (typeof STATUS_VARIANTS)[number];
