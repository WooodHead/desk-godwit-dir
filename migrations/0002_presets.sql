CREATE TABLE budget_presets (
  id TEXT PRIMARY KEY NOT NULL,
  account_id TEXT NOT NULL,
  label TEXT NOT NULL,
  agents INTEGER NOT NULL CHECK (agents >= 1 AND agents <= 500),
  tickets INTEGER NOT NULL CHECK (tickets >= 1 AND tickets <= 100000),
  ai_resolutions INTEGER NOT NULL CHECK (ai_resolutions >= 0 AND ai_resolutions <= 50000),
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('annual', 'monthly')),
  slugs_json TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX budget_presets_account ON budget_presets(account_id, updated_at DESC);
