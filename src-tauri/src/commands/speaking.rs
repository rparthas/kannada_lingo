use crate::db::DbState;
use serde::{Deserialize, Serialize};
use tauri::State;
use uuid::Uuid;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RecordSpeakingAttemptInput {
    pub learning_item_id: String,
    pub session_id: String,
    #[serde(default)]
    pub take_id: Option<String>,
    pub self_rating: i32,
    pub revealed_text: String,
    pub transcript: Option<String>,
    pub confidence: Option<f64>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeakingAttemptRow {
    pub id: String,
    pub learning_item_id: String,
    pub session_id: String,
    pub take_id: Option<String>,
    pub self_rating: i32,
    pub revealed_text: String,
    pub transcript: Option<String>,
    pub confidence: Option<f64>,
    pub attempted_at: String,
}

#[tauri::command]
pub fn record_speaking_attempt(
    state: State<DbState>,
    input: RecordSpeakingAttemptInput,
) -> Result<(), String> {
    crate::db::with_conn(&state, |conn| {
        conn.execute(
            "INSERT INTO speaking_attempts (id, learning_item_id, session_id, take_id, self_rating, revealed_text, transcript, confidence, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, datetime('now'))",
            (
                &Uuid::new_v4().to_string(),
                &input.learning_item_id,
                &input.session_id,
                input.take_id.as_deref().unwrap_or(""),
                &input.self_rating,
                &input.revealed_text,
                input.transcript.as_deref().unwrap_or(""),
                input.confidence,
            ),
        )
        .map_err(|e| e.to_string())?;
        Ok(())
    })
}

#[tauri::command]
pub fn list_speaking_attempts(
    state: State<DbState>,
    learning_item_id: String,
) -> Result<Vec<SpeakingAttemptRow>, String> {
    crate::db::with_conn(&state, |conn| {
        let mut stmt = conn
            .prepare(
                "SELECT id, learning_item_id, session_id, take_id, self_rating, revealed_text, transcript, confidence, attempted_at
             FROM speaking_attempts
             WHERE learning_item_id = ?1
             ORDER BY created_at DESC",
            )
            .map_err(|e| e.to_string())?;
        let rows = stmt
            .query_map([&learning_item_id], |row| {
                Ok(SpeakingAttemptRow {
                    id: row.get(0)?,
                    learning_item_id: row.get(1)?,
                    session_id: row.get(2)?,
                    take_id: row.get(3)?,
                    self_rating: row.get(4)?,
                    revealed_text: row.get(5)?,
                    transcript: row.get(6)?,
                    confidence: row.get(7)?,
                    attempted_at: row.get(8)?,
                })
            })
            .map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for row in rows {
            out.push(row.map_err(|e| e.to_string())?);
        }
        Ok(out)
    })
}
