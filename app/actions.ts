"use server";
import { generateHtml } from "../lib/llm_stub";
import { sanitizeHtml } from "../lib/sanitize/server";
import {
  getLivePageById,
  insertLivePage,
  listRecentLivePages,
} from "../lib/live-pages/repository";
import type { ActionResult, LivePage } from "../lib/live-pages/types";

/**
 * Generate landing-page HTML from a prompt.
 * Signature and return type are intentionally unchanged (the smoke test depends
 * on a raw string containing "<section>"). Sanitization happens at publish time.
 */
export async function generatePage(prompt: string): Promise<string> {
  return await generateHtml(prompt);
}

/**
 * Publish a version to the live store. Sanitizes on the server (source of truth)
 * before persisting through the trusted service-role path.
 */
export async function publishPage(
  html: string,
  prompt: string
): Promise<ActionResult<LivePage>> {
  try {
    const safeHtml = sanitizeHtml(html);
    const page = await insertLivePage({ html: safeHtml, prompt });
    return { ok: true, data: page };
  } catch {
    return { ok: false, error: "No se pudo publicar. Probá de nuevo." };
  }
}

/** Recent published versions for the history / rollback list. */
export async function getHistory(): Promise<ActionResult<LivePage[]>> {
  try {
    const pages = await listRecentLivePages();
    return { ok: true, data: pages };
  } catch {
    return { ok: false, error: "No se pudo cargar el historial." };
  }
}

/**
 * Roll back to a previous version by re-publishing a sanitized copy of it as a
 * new row, keeping the audit trail (source_version_id) intact.
 */
export async function restoreVersion(id: number): Promise<ActionResult<LivePage>> {
  try {
    const source = await getLivePageById(id);
    if (!source) {
      return { ok: false, error: "Esa versión ya no existe." };
    }
    const page = await insertLivePage({
      html: sanitizeHtml(source.html),
      prompt: source.prompt,
      sourceVersionId: source.id,
    });
    return { ok: true, data: page };
  } catch {
    return { ok: false, error: "No se pudo restaurar la versión. Probá de nuevo." };
  }
}
