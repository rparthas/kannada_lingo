use crate::db::DbState;
use rusqlite::Connection;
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
    pub status: Option<String>,
    pub evaluation_json: Option<String>,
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
    pub status: Option<String>,
    pub evaluation_json: Option<String>,
    pub attempted_at: String,
}

fn insert_speaking_attempt_row(
    conn: &Connection,
    input: &RecordSpeakingAttemptInput,
) -> Result<(), String> {
    conn.execute(
        "INSERT INTO speaking_attempts (id, learning_item_id, session_id, take_id, self_rating, revealed_text, transcript, confidence, status, evaluation_json, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, datetime('now'))",
        (
            &Uuid::new_v4().to_string(),
            &input.learning_item_id,
            &input.session_id,
            input.take_id.as_deref(),
            &input.self_rating,
            &input.revealed_text,
            input.transcript.as_deref(),
            input.confidence,
            input.status.as_deref(),
            input.evaluation_json.as_deref(),
        ),
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

fn list_speaking_attempt_rows(
    conn: &Connection,
    learning_item_id: &str,
) -> Result<Vec<SpeakingAttemptRow>, String> {
    let mut stmt = conn
        .prepare(
            "SELECT id, learning_item_id, session_id, take_id, self_rating, revealed_text, transcript, confidence, status, evaluation_json, created_at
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
                status: row.get(8)?,
                evaluation_json: row.get(9)?,
                attempted_at: row.get(10)?,
            })
        })
        .map_err(|e| e.to_string())?;
    let mut out = Vec::new();
    for row in rows {
        out.push(row.map_err(|e| e.to_string())?);
    }
    Ok(out)
}

#[tauri::command]
pub fn record_speaking_attempt(
    state: State<DbState>,
    input: RecordSpeakingAttemptInput,
) -> Result<(), String> {
    crate::db::with_conn(&state, |conn| insert_speaking_attempt_row(conn, &input))
}

#[tauri::command]
pub fn list_speaking_attempts(
    state: State<DbState>,
    learning_item_id: String,
) -> Result<Vec<SpeakingAttemptRow>, String> {
    crate::db::with_conn(&state, |conn| list_speaking_attempt_rows(conn, &learning_item_id))
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::db::migrations;
  use rusqlite::Connection;

  fn migrated_conn() -> Connection {
    let conn = Connection::open_in_memory().unwrap();
    migrations::run(&conn).unwrap();
    // speaking_attempts.learning_item_id references learning_items(id).
    conn.execute(
      "INSERT INTO learning_items (id, kannada_text, transliteration, english_meaning)
       VALUES ('item-1', 'ಧನ್ಯವಾದ', 'dhanyavāda', 'Thank you')",
      [],
    )
    .unwrap();
    conn
  }

  #[test]
  fn speaking_attempt_round_trips_transcript_confidence_status_and_json() {
    let conn = migrated_conn();
    let input = RecordSpeakingAttemptInput {
      learning_item_id: "item-1".to_string(),
      session_id: "session-1".to_string(),
      take_id: Some("take-1".to_string()),
      self_rating: 4,
      revealed_text: "ಧನ್ಯವಾದ".to_string(),
      transcript: Some("ಧನ್ಯವಾದ".to_string()),
      confidence: Some(0.9),
      status: Some("match".to_string()),
      evaluation_json: Some(
        r#"{"status":"match","transcript":"ಧನ್ಯವಾದ","confidence":0.9}"#.to_string(),
      ),
    };
    insert_speaking_attempt_row(&conn, &input).unwrap();

    let rows = list_speaking_attempt_rows(&conn, "item-1").unwrap();
    assert_eq!(rows.len(), 1);
    let row = &rows[0];
    assert_eq!(row.take_id.as_deref(), Some("take-1"));
    assert_eq!(row.transcript.as_deref(), Some("ಧನ್ಯವಾದ"));
    assert_eq!(row.confidence, Some(0.9));
    assert_eq!(row.status.as_deref(), Some("match"));
    assert_eq!(
      row.evaluation_json.as_deref(),
      Some(r#"{"status":"match","transcript":"ಧನ್ಯವಾದ","confidence":0.9}"#)
    );
  }

  #[test]
  fn speaking_attempt_round_trips_nullable_evaluation_fields() {
    let conn = migrated_conn();
    let input = RecordSpeakingAttemptInput {
      learning_item_id: "item-1".to_string(),
      session_id: "session-1".to_string(),
      take_id: None,
      self_rating: 1,
      revealed_text: String::new(),
      transcript: None,
      confidence: None,
      status: None,
      evaluation_json: None,
    };
    insert_speaking_attempt_row(&conn, &input).unwrap();

    let rows = list_speaking_attempt_rows(&conn, "item-1").unwrap();
    assert_eq!(rows.len(), 1);
    assert_eq!(rows[0].status, None);
    assert_eq!(rows[0].evaluation_json, None);
    assert_eq!(rows[0].take_id, None);
    assert_eq!(rows[0].transcript, None);
  }
}
