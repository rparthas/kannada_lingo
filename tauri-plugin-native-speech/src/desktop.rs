use serde::de::DeserializeOwned;
use tauri::{plugin::PluginApi, AppHandle, Runtime};

use crate::error::{Error, Result};
use crate::models::{RecognizeRequest, SpeechRecognitionAvailability, SpeechRecognitionResult};

pub fn init<R: Runtime, C: DeserializeOwned>(
  app: &AppHandle<R>,
  _api: PluginApi<R, C>,
) -> crate::Result<NativeSpeech<R>> {
  Ok(NativeSpeech(app.clone()))
}

/// Desktop stub — on-device speech recognition is not available on desktop builds.
pub struct NativeSpeech<R: Runtime>(AppHandle<R>);

impl<R: Runtime> NativeSpeech<R> {
  pub fn is_available(&self) -> Result<SpeechRecognitionAvailability> {
    Err(Error::UnsupportedPlatform)
  }

  pub fn recognize(&self, _request: RecognizeRequest) -> Result<SpeechRecognitionResult> {
    Err(Error::UnsupportedPlatform)
  }
}
