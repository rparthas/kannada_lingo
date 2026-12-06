CREATE TABLE IF NOT EXISTS speaking_attempts (
    id TEXT PRIMARY KEY,
    learning_item_id TEXT NOT NULL REFERENCES learning_items(id),
    session_id TEXT NOT NULL,
    take_id TEXT,
    self_rating INTEGER NOT NULL,
    revealed_text TEXT NOT NULL DEFAULT '',
    transcript TEXT,
    confidence REAL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_speaking_attempts_learning_item ON speaking_attempts(learning_item_id);
