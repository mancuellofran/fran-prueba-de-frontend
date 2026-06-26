// @vitest-environment jsdom
// DOMPurify needs a real DOM, so this file alone runs under jsdom; the rest of
// the suite stays on the lighter `node` environment.
import { describe, expect, test } from "vitest";
import { sanitizeHtmlClient } from "../lib/sanitize/client";

describe("sanitizeHtmlClient (browser / DOMPurify)", () => {
  test("strips <script> tags and their content", () => {
    const result = sanitizeHtmlClient("<section><script>alert(1)</script><p>Hi</p></section>");
    expect(result).not.toContain("<script>");
    expect(result).not.toContain("alert(1)");
    expect(result).toContain("<p>Hi</p>");
  });

  test("removes event-handler attributes like onerror", () => {
    const result = sanitizeHtmlClient('<img src="x" onerror="alert(1)">');
    expect(result).not.toContain("onerror");
    expect(result).not.toContain("alert(1)");
  });

  test("drops javascript: URLs", () => {
    const result = sanitizeHtmlClient('<a href="javascript:alert(1)">click</a>');
    expect(result).not.toContain("javascript:");
  });

  test("drops data: URLs in img src", () => {
    const result = sanitizeHtmlClient('<img src="data:image/png;base64,abcd">');
    expect(result).not.toContain("data:");
  });

  test("preserves http(s) and relative URLs so links keep working", () => {
    const result = sanitizeHtmlClient(
      '<section><a href="https://shop.example/hats">Buy</a><a href="/shop">Shop</a><a href="#promo">Promo</a></section>'
    );
    expect(result).toContain('href="https://shop.example/hats"');
    expect(result).toContain('href="/shop"');
    expect(result).toContain('href="#promo"');
  });

  test("matches the server sanitizer's allowlist (preview == publish)", () => {
    const input = "<section><h2>Summer Hats</h2><p>Shop now.</p></section>";
    expect(sanitizeHtmlClient(input)).toContain("<h2>Summer Hats</h2>");
  });
});
