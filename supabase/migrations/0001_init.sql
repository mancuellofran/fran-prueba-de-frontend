CREATE TABLE live_pages (
  id           BIGSERIAL PRIMARY KEY,
  html         TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
