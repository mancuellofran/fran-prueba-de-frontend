import { beforeEach, describe, expect, test, vi } from "vitest";
import type { LivePage, NewLivePage } from "../lib/live-pages/types";

// Controllable repository mocks so the actions can be tested without a database.
const insertSpy = vi.fn<(p: NewLivePage) => Promise<LivePage>>();
const listSpy = vi.fn<() => Promise<LivePage[]>>();
const getByIdSpy = vi.fn<(id: number) => Promise<LivePage | null>>();

vi.mock("../lib/live-pages/repository", () => ({
  insertLivePage: (p: NewLivePage) => insertSpy(p),
  listRecentLivePages: () => listSpy(),
  getLivePageById: (id: number) => getByIdSpy(id),
}));

import { generatePage, getHistory, publishPage, restoreVersion } from "../app/actions";

function fakePage(overrides: Partial<LivePage> = {}): LivePage {
  return {
    id: 1,
    html: "<section><p>Hi</p></section>",
    prompt: "promo",
    publishedAt: "2026-06-25T12:00:00.000Z",
    sourceVersionId: null,
    ...overrides,
  };
}

beforeEach(() => {
  insertSpy.mockReset();
  listSpy.mockReset();
  getByIdSpy.mockReset();
  // Default insert echoes what it was given.
  insertSpy.mockImplementation((p) =>
    Promise.resolve(fakePage({ html: p.html, prompt: p.prompt, sourceVersionId: p.sourceVersionId ?? null }))
  );
});

describe("generatePage", () => {
  test("propagates the model failure so the UI can show an error", async () => {
    // "oops" falls in the stub's deterministic ~10% failure bucket.
    await expect(generatePage("oops")).rejects.toThrow();
  });
});

describe("publishPage", () => {
  test("persists sanitized HTML, never the raw payload", async () => {
    const malicious = '<section><img src="x" onerror="alert(1)"><p>Hi</p></section>';
    const res = await publishPage(malicious, "promo");

    expect(res.ok).toBe(true);
    expect(insertSpy).toHaveBeenCalledTimes(1);
    const persisted = insertSpy.mock.calls[0][0];
    expect(persisted.html).not.toContain("onerror");
    expect(persisted.html).not.toContain("alert(1)");
    expect(persisted.html).toContain("<p>Hi</p>");
    expect(persisted.prompt).toBe("promo");
  });

  test("returns a friendly error when the write fails", async () => {
    insertSpy.mockRejectedValueOnce(new Error("db down"));
    const res = await publishPage("<p>x</p>", "promo");
    expect(res.ok).toBe(false);
  });
});

describe("getHistory", () => {
  test("returns an error result when the repository throws", async () => {
    listSpy.mockRejectedValueOnce(new Error("db down"));
    const res = await getHistory();
    expect(res.ok).toBe(false);
  });
});

describe("restoreVersion", () => {
  test("re-publishes a sanitized copy and records the source version", async () => {
    getByIdSpy.mockResolvedValueOnce(
      fakePage({ id: 7, html: '<section><img src="x" onerror="alert(1)"><p>Old</p></section>', prompt: "old promo" })
    );

    const res = await restoreVersion(7);

    expect(res.ok).toBe(true);
    const persisted = insertSpy.mock.calls[0][0];
    expect(persisted.html).not.toContain("onerror");
    expect(persisted.html).toContain("<p>Old</p>");
    expect(persisted.prompt).toBe("old promo");
    expect(persisted.sourceVersionId).toBe(7);
  });

  test("returns an error result when the source version does not exist", async () => {
    getByIdSpy.mockResolvedValueOnce(null);
    const res = await restoreVersion(999);
    expect(res.ok).toBe(false);
    expect(insertSpy).not.toHaveBeenCalled();
  });
});
