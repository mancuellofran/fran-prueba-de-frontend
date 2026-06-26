import sanitizeHtmlLib from "sanitize-html";
import { ALLOWED_ATTRS, ALLOWED_SCHEMES, ALLOWED_TAGS } from "./policy";

/**
 * Server-side HTML sanitizer for AI-generated landing pages.
 *
 * The model output is rendered with dangerouslySetInnerHTML and persisted to the
 * live store, so it must never carry executable content. This runs on the server
 * at publish time — the source of truth for what reaches the storefront.
 *
 * sanitize-html is used here (not DOMPurify) because it has no jsdom dependency
 * and stays out of the browser bundle. The client preview sanitizes separately
 * with native DOMPurify (see lib/sanitize/client.ts) — both derive from the same
 * allowlist (lib/sanitize/policy.ts) so preview and publish match.
 */
export function sanitizeHtml(raw: string): string {
  return sanitizeHtmlLib(raw, {
    allowedTags: [...ALLOWED_TAGS],
    // Flat allowlist (same attrs on every tag) to mirror the client sanitizer.
    allowedAttributes: { "*": [...ALLOWED_ATTRS] },
    allowedSchemes: [...ALLOWED_SCHEMES],
    // Drop the contents of these entirely, not just the tags.
    nonTextTags: ["style", "script", "textarea", "option", "noscript"],
  });
}
