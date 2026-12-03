-- Migration 0022: Add newsletter_logs for rate limiting and audit
CREATE TABLE IF NOT EXISTS newsletter_logs (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  fingerprint TEXT NOT NULL,
  metadata TEXT, -- JSON
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_newsletter_logs_fingerprint_created ON newsletter_logs(fingerprint, created_at);
CREATE INDEX IF NOT EXISTS idx_newsletter_logs_email ON newsletter_logs(email);
CREATE INDEX IF NOT EXISTS idx_newsletter_logs_created ON newsletter_logs(created_at);
