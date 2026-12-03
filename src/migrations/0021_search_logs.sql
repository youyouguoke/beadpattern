-- Migration 0021: Add search_logs and popular search support
CREATE TABLE IF NOT EXISTS search_logs (
  id TEXT PRIMARY KEY,
  query TEXT NOT NULL,
  filters TEXT, -- JSON
  result_count INTEGER DEFAULT 0,
  fingerprint TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_search_logs_query_created ON search_logs(query, created_at);
CREATE INDEX IF NOT EXISTS idx_search_logs_created ON search_logs(created_at);
