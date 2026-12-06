use rusqlite::Connection;

pub const LATEST_VERSION: i32 = 5;

const MIGRATION_001: &str = include_str!("../../migrations/001_initial.sql");
const MIGRATION_002: &str = include_str!("../../migrations/002_item_repetitions.sql");
const MIGRATION_003: &str = include_str!("../../migrations/003_audio_tts_source.sql");
const MIGRATION_004: &str = include_str!("../../migrations/004_speaking_attempts.sql");
const MIGRATION_005: &str = include_str!("../../migrations/005_speaking_evaluation.sql");

pub fn run(conn: &Connection) -> Result<(), String> {
    let current: i32 = conn
        .query_row(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='schema_migrations'",
            [],
            |_| Ok(()),
        )
        .ok()
        .and_then(|_| {
            conn.query_row(
                "SELECT COALESCE(MAX(version), 0) FROM schema_migrations",
                [],
                |row| row.get(0),
            )
            .ok()
        })
        .unwrap_or(0);

    if current < 1 {
        conn.execute_batch(MIGRATION_001)
            .map_err(|e| format!("migration 001 failed: {e}"))?;
        conn.execute(
            "INSERT OR IGNORE INTO schema_migrations (version) VALUES (1)",
            [],
        )
        .map_err(|e| e.to_string())?;
    }

    if current < 2 {
        conn.execute_batch(MIGRATION_002)
            .map_err(|e| format!("migration 002 failed: {e}"))?;
        conn.execute(
            "INSERT OR IGNORE INTO schema_migrations (version) VALUES (2)",
            [],
        )
        .map_err(|e| e.to_string())?;
    }

    if current < 3 {
        conn.execute_batch(MIGRATION_003)
            .map_err(|e| format!("migration 003 failed: {e}"))?;
        conn.execute(
            "INSERT OR IGNORE INTO schema_migrations (version) VALUES (3)",
            [],
        )
        .map_err(|e| e.to_string())?;
    }

    if current < 4 {
        conn.execute_batch(MIGRATION_004)
            .map_err(|e| format!("migration 004 failed: {e}"))?;
        conn.execute(
            "INSERT OR IGNORE INTO schema_migrations (version) VALUES (4)",
            [],
        )
        .map_err(|e| e.to_string())?;
    }

    if current < 5 {
        conn.execute_batch(MIGRATION_005)
            .map_err(|e| format!("migration 005 failed: {e}"))?;
        conn.execute(
            "INSERT OR IGNORE INTO schema_migrations (version) VALUES (5)",
            [],
        )
        .map_err(|e| e.to_string())?;
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use rusqlite::Connection;

    #[test]
    fn migrations_apply_idempotently() {
        let conn = Connection::open_in_memory().unwrap();
        run(&conn).unwrap();
        run(&conn).unwrap();
        let count: i64 = conn
            .query_row("SELECT COUNT(*) FROM learning_items", [], |r| r.get(0))
            .unwrap();
        assert_eq!(count, 0);
    }

    #[test]
    fn migration_005_adds_speaking_evaluation_columns() {
        let conn = Connection::open_in_memory().unwrap();
        run(&conn).unwrap();
        let mut stmt = conn
            .prepare("PRAGMA table_info(speaking_attempts)")
            .unwrap();
        let columns: Vec<String> = stmt
            .query_map([], |row| row.get::<_, String>(1))
            .unwrap()
            .map(|row| row.unwrap())
            .collect();
        assert!(columns.contains(&"status".to_string()));
        assert!(columns.contains(&"evaluation_json".to_string()));
    }
}