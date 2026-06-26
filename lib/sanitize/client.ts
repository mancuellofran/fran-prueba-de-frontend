import DOMPurify from "dompurify";
import { ALLOWED_ATTRS, ALLOWED_SCHEMES, ALLOWED_TAGS } from "./policy";

// Allow the same URL schemes as the server sanitizer plus relative URLs (so
// "/shop" and "#promo" keep working). Mirrors DOMPurify's own relative-URL
// branches but narrows the explicit scheme set to ALLOWED_SCHEMES — without this,
// DOMPurify would let tel:/ftp:/sms: through that the server strips at publish.
const ALLOWED_URI_REGEXP = new RegExp(
  `^(?:(?:${ALLOWED_SCHEMES.join("|")}):|[^a-z]|[a-z+.\\-]+(?:[^a-z+.\\-:]|$))`,
  "i"
);

// DOMPurify treats `data:` URIs in img/audio/video as safe by default, ignoring
// ALLOWED_URI_REGEXP for those tags. The server sanitizer drops them (data: is
// not in ALLOWED_SCHEMES), so without this the preview would keep a data: image
// that vanishes on publish — breaking the preview == publish guarantee. This
// hook closes that gap by stripping any data: src/href, matching the server.
let hookRegistered = false;
function ensureDataUriHook() {
  if (hookRegistered) return;
  DOMPurify.addHook("uponSanitizeAttribute", (_node, data) => {
    if (
      (data.attrName === "src" || data.attrName === "href") &&
      /^\s*data:/i.test(data.attrValue)
    ) {
      data.keepAttr = false;
    }
  });
  hookRegistered = true;
}

/**
 * Client-side HTML sanitizer for the live preview.
 *
 * Runs in the browser against the real DOM, so it uses native DOMPurify with no
 * jsdom dependency — keeping it out of any server bundle concern. This is the
 * defense-in-depth layer before dangerouslySetInnerHTML; the authoritative pass
 * still happens on the server at publish time (see lib/sanitize/server.ts). Both
 * derive from the same allowlist (lib/sanitize/policy.ts) so preview == publish.
 */
export function sanitizeHtmlClient(raw: string): string {
  // DOMPurify needs a real DOM. During SSR there is none, and the preview only
  // ever has content after a client-side generate — so returning empty on the
  // server is safe and fails closed (never renders unsanitized markup).
  if (typeof window === "undefined") return "";

  ensureDataUriHook();
  return DOMPurify.sanitize(raw, {
    ALLOWED_TAGS: [...ALLOWED_TAGS],
    ALLOWED_ATTR: [...ALLOWED_ATTRS],
    // Block javascript: and other dangerous/divergent URI schemes.
    ALLOW_UNKNOWN_PROTOCOLS: false,
    ALLOWED_URI_REGEXP,
  });
}
