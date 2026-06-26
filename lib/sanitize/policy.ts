/**
 * Single source of truth for the HTML sanitization allowlist.
 *
 * Both sanitizers derive from this so the client preview and the server publish
 * pass behave identically — what the founder previews is what lands in the live
 * store. The dangerous parts (scripts, event handlers, javascript: URLs) are
 * blocked by both libraries regardless of this list.
 */

export const ALLOWED_TAGS = [
  "section",
  "div",
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "span",
  "strong",
  "em",
  "b",
  "i",
  "u",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "button",
  "br",
  "hr",
  "figure",
  "figcaption",
] as const;

// Inert presentational/link attributes. Applied uniformly to every tag so the
// two sanitizers cannot diverge on per-tag attribute rules.
export const ALLOWED_ATTRS = [
  "href",
  "title",
  "src",
  "alt",
  "width",
  "height",
  "class",
] as const;

// Safe URL schemes only — javascript:, data: and the like are rejected.
export const ALLOWED_SCHEMES = ["http", "https", "mailto"] as const;
