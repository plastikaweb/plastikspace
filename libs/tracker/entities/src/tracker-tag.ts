import { BasePocketBaseEntityNameless } from '@plastik/core/entities';

/** A record of `tags`. */
export interface TrackerTag extends BasePocketBaseEntityNameless {
  owner: string;
  name: string;
  /** The name of a color of the tracker's palette, or empty. */
  color: string;
  /** The name of a Material Symbols icon, or empty. */
  icon: string;
  /** An archived tag is no longer offered, and its expenses keep it. */
  archived: boolean;
}
