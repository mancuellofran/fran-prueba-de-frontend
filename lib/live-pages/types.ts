/**
 * Domain types for the live storefront pages.
 */

/** A published version of the storefront landing page. */
export interface LivePage {
  id: number;
  html: string;
  prompt: string | null;
  /** ISO timestamp set by the database default. */
  publishedAt: string;
  /** id of the version this one was restored from, if any. */
  sourceVersionId: number | null;
}

/** A row to insert when publishing a new version. */
export interface NewLivePage {
  html: string;
  prompt: string | null;
  sourceVersionId?: number | null;
}

/**
 * Result wrapper so server actions never throw across the server/client boundary.
 * The UI switches on `ok` to render success or a friendly error banner.
 */
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };
