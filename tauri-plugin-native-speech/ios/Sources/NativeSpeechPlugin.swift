import Foundation
import Speech
import Tauri

// The Rust side registers this plugin symbol via
// `tauri::ios_plugin_binding!(init_plugin_native_speech)`.

private struct RecognizeArgs: Decodable {
  let phrase: String
  let language: String?
}

private struct AvailabilityPayload: Encodable {
  let available: Bool
  let reason: String?
}

private struct RecognitionResultPayload: Encodable {
  let transcript: String
  let confidence: Double?
  let status: String
  let errorCode: String?
}

private class NativeSpeechPlugin: Plugin {
  // Cancels in-flight recognition tasks so repeated start/stop cycles
  // never leak the audio engine.
  private var activeTask: SFSpeechRecognitionTask?

  // MARK: - Plugin commands

  @objc public func isAvailable(_ invoke: Invoke) throws {
    let status = SFSpeechRecognizer.authorizationStatus()
    switch status {
    case .denied:
      invoke.resolve(AvailabilityPayload(available: false, reason: "permission_denied"))
    case .restricted:
      invoke.resolve(AvailabilityPayload(available: false, reason: "on_device_unavailable"))
    default:
      let locale = Locale(identifier: "kn-IN")
      guard let recognizer = SFSpeechRecognizer(locale: locale),
        recognizer.supportsOnDeviceRecognition else {
        invoke.resolve(AvailabilityPayload(available: false, reason: "on_device_unavailable"))
        return
      }
      invoke.resolve(AvailabilityPayload(available: true, reason: nil))
    }
  }

  @objc public func recognize(_ invoke: Invoke) throws {
    let args = try invoke.parseArgs(RecognizeArgs.self)
    SFSpeechRecognizer.requestAuthorization { status in
      DispatchQueue.main.async {
        switch status {
        case .authorized:
          self.startRecognition(invoke, phrase: args.phrase, language: args.language)
        case .denied:
          self.resolveResult(invoke, payload: RecognitionResultPayload(
            transcript: "",
            confidence: nil,
            status: "unavailable",
            errorCode: "permission_denied"
          ))
        default:
          self.resolveResult(invoke, payload: RecognitionResultPayload(
            transcript: "",
            confidence: nil,
            status: "unavailable",
            errorCode: "on_device_unavailable"
          ))
        }
      }
    }
  }

  // MARK: - Recognition

  private func startRecognition(_ invoke: Invoke, phrase: String, language: String?) {
    // Never leave a previous task running: cancel it so start/stop
    // cycles do not accumulate audio engines.
    cancelActiveTask()

    let localeIdentifier = language ?? "kn-IN"
    let locale = Locale(identifier: localeIdentifier)
    guard let recognizer = SFSpeechRecognizer(locale: locale),
      recognizer.supportsOnDeviceRecognition else {
      resolveResult(invoke, payload: RecognitionResultPayload(
        transcript: "",
        confidence: nil,
        status: "unavailable",
        errorCode: "on_device_unavailable"
      ))
      return
    }

    let request = SFSpeechAudioBufferRecognitionRequest()
    request.shouldReportPartialResults = false
    let task = recognizer.recognitionTask(with: request) { [weak self] result, error in
      DispatchQueue.main.async {
        guard let self = self else { return }
        self.activeTask = nil
        if let error = error {
          self.resolveResult(invoke, payload: RecognitionResultPayload(
            transcript: "",
            confidence: nil,
            status: "unavailable",
            errorCode: "on_device_unavailable"
          ))
          return
        }
        guard let result = result else {
          self.resolveResult(invoke, payload: RecognitionResultPayload(
            transcript: "",
            confidence: nil,
            status: "unavailable",
            errorCode: "no_speech_detected"
          ))
          return
        }
        let best = result.bestTranscription
        self.resolveResult(invoke, payload: RecognitionResultPayload(
          transcript: best.formattedString,
          confidence: nil,
          status: "recognized",
          errorCode: nil
        ))
      }
    }
    activeTask = task
  }

  private func cancelActiveTask() {
    if let task = activeTask {
      task.cancel()
      activeTask = nil
    }
  }

  private func resolveResult(_ invoke: Invoke, payload: RecognitionResultPayload) {
    // Resolve on the main queue, matching the Tauri Invoke contract.
    DispatchQueue.main.async {
      invoke.resolve(payload)
    }
  }
}

@_cdecl("init_plugin_native_speech")
public func initPlugin() -> Plugin {
  return NativeSpeechPlugin()
}
