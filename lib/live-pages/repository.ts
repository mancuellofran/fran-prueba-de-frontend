import { getPublicClient } from "../supabase/public";
import { getServiceClient } from "../supabase/server";
import type { Database } from "../supabase/database.types";
import type { LivePage, NewLivePage } from "./types";

/**
 * Data-access layer for `live_pages`.
 *
 * This is the only module that talks to the database. Server actions depend on
 * it instead of on Supabase directly, so query shape and table details stay in
 * one place. Privilege boundary: writes go exclusively through the service-role
 * client; reads go through the anon client, exercising the RLS public-read
 * policy (least privilege — the service-role key is used only where it must be).
 */

const TABLE = "live_pages";
const HISTORY_LIMIT = 20;

const COLUMNS = "id, html, prompt, published_at, source_version_id";

// Derived from the generated schema, not hand-written: if a column is renamed,
// removed or retyped in the DB, toLivePage stops compiling — the cast is gone.
type LivePageRow = Database["public"]["Tables"]["live_pages"]["Row"];

function toLivePage(row: LivePageRow): LivePage {
  return {
    id: row.id,
    html: row.html,
    prompt: row.prompt,
    publishedAt: row.published_at,
    sourceVersionId: row.source_version_id,
  };
}

/** Insert a new published version. `published_at` is left to the DB default. */
export async function insertLivePage(page: NewLivePage): Promise<LivePage> {
  const { data, error } = await getServiceClient()
    .from(TABLE)
    .insert({
      html: page.html,
      prompt: page.prompt,
      source_version_id: page.sourceVersionId ?? null,
    })
    .select(COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return toLivePage(data);
}

/** Most recent versions first, deterministic via id tie-break. */
export async function listRecentLivePages(): Promise<LivePage[]> {
  const { data, error } = await getPublicClient()
    .from(TABLE)
    .select(COLUMNS)
    .order("published_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(HISTORY_LIMIT);

  if (error) throw new Error(error.message);
  return data.map(toLivePage);
}

/**
 * The page currently live in the storefront (newest published row).
 *
 * Reads through the PUBLIC (anon) client on purpose: this is the customer-facing
 * read path, gated by the RLS public-read policy. Writes stay exclusive to the
 * service role. Returns null when nothing has been published yet.
 */
export async function getStorefrontPage(): Promise<LivePage | null> {
  const { data, error } = await getPublicClient()
    .from(TABLE)
    .select(COLUMNS)
    .order("published_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? toLivePage(data) : null;
}

/** Fetch a single version by id, or null if it does not exist. */
export async function getLivePageById(id: number): Promise<LivePage | null> {
  const { data, error } = await getPublicClient()
    .from(TABLE)
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? toLivePage(data) : null;
}
