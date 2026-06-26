import { describe, expect, test } from "vitest";
import { sanitizeHtml } from "../lib/sanitize/server";

describe("sanitizeHtml (server)", () => {
  test("strips <script> tags and their content", () => {
    const result = sanitizeHtml('<section><script>alert(1)</script><p>Hi</p></section>');
    expect(result).not.toContain("<script>");
    expect(result).not.toContain("alert(1)");
    expect(result).toContain("<p>Hi</p>");
  });

  test("removes event-handler attributes like onerror", () => {
    const result = sanitizeHtml('<img src="x" onerror="alert(1)">');
    expect(result).not.toContain("onerror");
    expect(result).not.toContain("alert(1)");
  });

  test("drops javascript: URLs", () => {
    const result = sanitizeHtml('<a href="javascript:alert(1)">click</a>');
    expect(result).not.toContain("javascript:");
  });

  test("drops data: URLs in img src", () => {
    // A common vector in AI-generated HTML — base64 payloads smuggled via data URIs.
    const result = sanitizeHtml('<img src="data:image/png;base64,abcd">');
    expect(result).not.toContain("data:");
  });

  test("preserves legitimate marketing markup", () => {
    const input =
      '<section><h2>Summer Hats</h2><p>Shop now.</p><a href="https://shop.example/hats">Buy</a></section>';
    const result = sanitizeHtml(input);
    expect(result).toContain("<h2>Summer Hats</h2>");
    expect(result).toContain("Shop now.");
    expect(result).toContain('href="https://shop.example/hats"');
  });
});
