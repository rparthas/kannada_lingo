use tauri::{command, AppHandle, Runtime};

use crate::models::*;
use crate::NativeSpeechExt;
use crate::Result;

#[command]
pub(crate) async fn is_available<R: Runtime>(
  app: AppHandle<R>,
) -> Result<SpeechRecognitionAvailability> {
  app.native_speech().is_available()
}

#[command]
pub(crate) async fn recognize<R: Runtime>(
  app: AppHandle<R>,
  request: RecognizeRequest,
) -> Result<SpeechRecognitionResult> {
  app.native_speech().recognize(request)
}
