-- Rollback support + Row-Level Security for live_pages.
--
-- Rollback model: append-only. The live page is always the most recently
-- published row (ORDER BY published_at DESC, id DESC). Restoring an old version
-- re-inserts a copy as a new row, so history stays immutable and auditable.

-- 1. Audit columns -----------------------------------------------------------
-- prompt: nullable on purpose — pre-existing rows have none; new publishes fill it.
ALTER TABLE live_pages ADD COLUMN IF NOT EXISTS prompt TEXT;
-- source_version_id: plain BIGINT (no FK) recording which version a restore came from.
ALTER TABLE live_pages ADD COLUMN IF NOT EXISTS source_version_id BIGINT;

-- Tie-broken ordering index for "latest published" and history queries.
CREATE INDEX IF NOT EXISTS live_pages_published_idx
  ON live_pages (published_at DESC, id DESC);

-- 2. Row-Level Security ------------------------------------------------------
-- ENABLE is mandatory first: creating policies without it is a silent no-op and
-- the anon key would still be able to write to the live store.
ALTER TABLE live_pages ENABLE ROW LEVEL SECURITY;

-- Public read: the customer-facing storefront reads the live page with the anon
-- key, so SELECT is allowed for everyone.
DROP POLICY IF EXISTS live_pages_public_read ON live_pages;
CREATE POLICY live_pages_public_read
  ON live_pages
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- No INSERT/UPDATE/DELETE policy is granted to client roles, so all writes from
-- anon/authenticated are denied by default. The service-role key bypasses RLS
-- and is the only write path — used exclusively by server actions, never shipped
-- to the browser.

-- 3. Table privileges --------------------------------------------------------
-- RLS is only evaluated AFTER table-level GRANTs, so the grants below are what
-- actually make access work. Declared explicitly so the migration is portable
-- and does not depend on a project's implicit default privileges.
--
-- Storefront (anon/authenticated): read-only, gated further by the SELECT policy.
GRANT SELECT ON TABLE live_pages TO anon, authenticated;
-- Server actions (service_role): read + append only. No UPDATE/DELETE keeps the
-- history immutable even for the app — rollback re-publishes, never mutates.
GRANT SELECT, INSERT ON TABLE live_pages TO service_role;
GRANT USAGE, SELECT ON SEQUENCE live_pages_id_seq TO service_role;
