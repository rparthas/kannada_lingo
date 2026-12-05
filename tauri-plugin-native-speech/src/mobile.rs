use serde::de::DeserializeOwned;
use tauri::{
  plugin::{PluginApi, PluginHandle},
  AppHandle, Runtime,
};

use crate::models::*;

#[cfg(target_os = "ios")]
tauri::ios_plugin_binding!(init_plugin_native_speech);

pub fn init<R: Runtime, C: DeserializeOwned>(
  _app: &AppHandle<R>,
  api: PluginApi<R, C>,
) -> crate::Result<NativeSpeech<R>> {
  #[cfg(target_os = "android")]
  let handle = api.register_android_plugin("", "NativeSpeechPlugin")?;
  #[cfg(target_os = "ios")]
  let handle = api.register_ios_plugin(init_plugin_native_speech)?;
  Ok(NativeSpeech(handle))
}

/// Access to the native-speech APIs.
pub struct NativeSpeech<R: Runtime>(PluginHandle<R>);

impl<R: Runtime> NativeSpeech<R> {
  pub fn is_available(&self) -> crate::Result<SpeechRecognitionAvailability> {
    self
      .0
      .run_mobile_plugin("isAvailable", ())
      .map_err(Into::into)
  }

  pub fn recognize(&self, request: RecognizeRequest) -> crate::Result<SpeechRecognitionResult> {
    self.0
      .run_mobile_plugin("recognize", request)
      .map_err(Into::into)
  }
}
