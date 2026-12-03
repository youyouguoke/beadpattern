-- Migration 0020: Add generation_logs table for AI generator rate limiting
CREATE TABLE IF NOT EXISTS generation_logs (
  id TEXT PRIMARY KEY,
  fingerprint TEXT NOT NULL,
  prompt TEXT NOT NULL,
  metadata TEXT, -- JSON
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_generation_logs_fingerprint_created ON generation_logs(fingerprint, created_at);
CREATE INDEX IF NOT EXISTS idx_generation_logs_created ON generation_logs(created_at);
