use tauri::{plugin::{Builder, TauriPlugin}, Manager, Runtime};

pub use models::*;

#[cfg(desktop)]
mod desktop;
#[cfg(mobile)]
mod mobile;

mod commands;
mod error;
mod models;

pub use error::{Error, Result};

#[cfg(desktop)]
use desktop::NativeSpeech;
#[cfg(mobile)]
use mobile::NativeSpeech;

/// Extensions to [`tauri::App`], [`tauri::AppHandle`] and [`tauri::Window`] to access the native-speech APIs.
pub trait NativeSpeechExt<R: Runtime> {
  fn native_speech(&self) -> &NativeSpeech<R>;
}

impl<R: Runtime, T: Manager<R>> crate::NativeSpeechExt<R> for T {
  fn native_speech(&self) -> &NativeSpeech<R> {
    self.state::<NativeSpeech<R>>().inner()
  }
}

/// Initializes the plugin.
pub fn init<R: Runtime>() -> TauriPlugin<R> {
  Builder::new("native-speech")
    .invoke_handler(tauri::generate_handler![
      commands::is_available,
      commands::recognize,
    ])
    .setup(|app, api| {
      #[cfg(mobile)]
      let native_speech = mobile::init(app, api)?;
      #[cfg(desktop)]
      let native_speech = desktop::init(app, api)?;
      app.manage(native_speech);
      Ok(())
    })
    .build()
}
