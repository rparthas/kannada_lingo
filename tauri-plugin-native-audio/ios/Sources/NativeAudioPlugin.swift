import AVFoundation
import Foundation
import Tauri

private enum AudioError: Error {
  case message(String)

  var message: String {
    switch self {
    case .message(let msg):
      return msg
    }
  }
}

private struct PlayPhraseArgs: Decodable {
  let filePath: String
  let speed: String?
}

private struct PlayLearnerArgs: Decodable {
  let filePath: String
}

private struct RecordingResultPayload: Encodable {
  let filePath: String
  let durationMs: Int
}

private struct DeleteRecordingArgs: Decodable {
  let filePath: String
}

private struct ListRecordingsResult: Encodable {
  let files: [String]
}

class NativeAudioPlugin: Plugin {
  private var phrasePlayer: AVAudioPlayer?
  private var learnerPlayer: AVAudioPlayer?
  private var recorder: AVAudioRecorder?
  private var isStartingRecording = false
  private var interruptionCallback: ((String) -> Void)?
  private var wasRecordingBeforeInterruption = false

  private func activatePlaybackSession() throws {
    let session = AVAudioSession.sharedInstance()
    try session.setCategory(.playback, mode: .spokenAudio, options: [.duckOthers])
    try session.setActive(true)
  }

  private func activateRecordingSession() throws {
    let session = AVAudioSession.sharedInstance()
    try session.setCategory(
      .playAndRecord,
      mode: .spokenAudio,
      options: [.defaultToSpeaker, .allowBluetoothHFP],
    )
    try session.setActive(true)
  }

  private func stopPlayback() {
    phrasePlayer?.stop()
    phrasePlayer = nil
    learnerPlayer?.stop()
    learnerPlayer = nil
  }

  private func rejectIfRecording(_ invoke: Invoke) -> Bool {
    guard recorder != nil else { return false }
    invoke.reject("Stop your recording before playing audio.")
    return true
  }

  private func micDeniedMessage() -> String {
    "Microphone access is off. Open Settings → Kannada Quest and turn on Microphone, then try again."
  }

  private func ensureMicPermission(_ completion: @escaping (Result<Void, AudioError>) -> Void) {
    let session = AVAudioSession.sharedInstance()
    switch session.recordPermission {
    case .granted:
      completion(.success(()))
    case .denied:
      completion(.failure(.message(self.micDeniedMessage())))
    case .undetermined:
      session.requestRecordPermission { granted in
        DispatchQueue.main.async {
          if granted {
            completion(.success(()))
          } else {
            completion(.failure(.message(self.micDeniedMessage())))
          }
        }
      }
    @unknown default:
      completion(.failure(.message(self.micDeniedMessage())))
    }
  }

  // MARK: - Interruption Handling

  private func setupInterruptionObserver() {
    NotificationCenter.default.addObserver(
      self,
      selector: #selector(handleAudioSessionInterruption(_:)),
      name: AVAudioSession.interruptionNotification,
      object: AVAudioSession.sharedInstance()
    )
    NotificationCenter.default.addObserver(
      self,
      selector: #selector(handleRouteChange(_:)),
      name: AVAudioSession.routeChangeNotification,
      object: AVAudioSession.sharedInstance()
    )
  }

  @objc private func handleAudioSessionInterruption(_ notification: Notification) {
    guard let userInfo = notification.userInfo,
          let typeValue = userInfo[AVAudioSessionInterruptionTypeKey] as? UInt,
          let type = AVAudioSession.InterruptionType(rawValue: typeValue) else { return }

    switch type {
    case .began:
      // Interruption began (call, Siri, etc.)
      if recorder != nil {
        wasRecordingBeforeInterruption = true
        // Stop recording but preserve the file
        stopRecordingDueToInterruption(reason: "call")
      } else if phrasePlayer?.isPlaying == true || learnerPlayer?.isPlaying == true {
        // Pause playback
        pausePlaybackDueToInterruption()
        notifyInterruption("call")
      }
    case .ended:
      // Interruption ended
      if let optionsValue = userInfo[AVAudioSessionInterruptionOptionKey] as? UInt {
        let options = AVAudioSession.InterruptionOptions(rawValue: optionsValue)
        if options.contains(.shouldResume) {
          // Resume if appropriate
          if wasRecordingBeforeInterruption {
            // Don't auto-resume recording - let user decide
            wasRecordingBeforeInterruption = false
          }
        }
      }
    @unknown default:
      break
    }
  }

  @objc private func handleRouteChange(_ notification: Notification) {
    guard let userInfo = notification.userInfo,
          let reasonValue = userInfo[AVAudioSessionRouteChangeReasonKey] as? UInt,
          let reason = AVAudioSession.RouteChangeReason(rawValue: reasonValue) else { return }

    switch reason {
    case .oldDeviceUnavailable:
      // Headphones unplugged or Bluetooth disconnected
      if recorder != nil {
        // Recording in progress - stop and preserve
        stopRecordingDueToInterruption(reason: "headphoneUnplug")
      } else if phrasePlayer?.isPlaying == true || learnerPlayer?.isPlaying == true {
        // Pause playback instead of blasting through speaker
        pausePlaybackDueToInterruption()
        notifyInterruption("headphoneUnplug")
      }
    case .newDeviceAvailable:
      // Headphones plugged in - could resume if paused due to unplug
      break
    default:
      break
    }
  }

  private func stopRecordingDueToInterruption(reason: String) {
    guard let recorder = recorder else { return }
    let recordedSeconds = recorder.currentTime
    recorder.stop()
    self.recorder = nil
    let durationMs = Int(recordedSeconds * 1000)

    // Return partial recording to caller via callback
    let _payload = RecordingResultPayload(
      filePath: recorder.url.path,
      durationMs: max(durationMs, 0),
    )
    // Notify JS that recording stopped due to interruption
    notifyInterruption(reason)

    // Store the partial recording path for the JS layer to retrieve
    UserDefaults.standard.set(recorder.url.path, forKey: "lastInterruptedRecordingPath")
    UserDefaults.standard.set(durationMs, forKey: "lastInterruptedRecordingDuration")
  }

  private func pausePlaybackDueToInterruption() {
    phrasePlayer?.pause()
    learnerPlayer?.pause()
  }

  private func notifyInterruption(_ reason: String) {
    interruptionCallback?(reason)
    // Also emit event to JS
    trigger("audioInterruption", data: ["reason": reason])
  }

  // MARK: - Plugin Commands

  @objc public func playPhrase(_ invoke: Invoke) throws {
    if rejectIfRecording(invoke) { return }
    let args = try invoke.parseArgs(PlayPhraseArgs.self)
    let url = URL(fileURLWithPath: args.filePath)
    guard FileManager.default.fileExists(atPath: url.path) else {
      invoke.reject("Audio file is missing. Rebuild and reinstall the app.")
      return
    }
    do {
      stopPlayback()
      try activatePlaybackSession()
    } catch {
      invoke.reject("Could not prepare audio playback: \(error.localizedDescription)")
      return
    }
    let player = try AVAudioPlayer(contentsOf: url)
    player.enableRate = true
    let speed = args.speed ?? "normal"
    player.rate = speed == "slow" ? 0.82 : 1.0
    player.prepareToPlay()
    phrasePlayer = player
    if !player.play() {
      invoke.reject("Could not start playback.")
      return
    }
    invoke.resolve()
  }

  @objc public func pausePlayback(_ invoke: Invoke) throws {
    stopPlayback()
    invoke.resolve()
  }

  @objc public func startRecording(_ invoke: Invoke) throws {
    guard recorder == nil, !isStartingRecording else {
      invoke.reject("A recording is already in progress.")
      return
    }
    isStartingRecording = true
    ensureMicPermission { result in
      defer { self.isStartingRecording = false }
      switch result {
      case .failure(let error):
        invoke.reject(error.message)
      case .success:
        do {
          self.stopPlayback()
          try self.activateRecordingSession()
          let dir = try self.learnerRecordingDirectory()
          let fileName = "\(UUID().uuidString).m4a"
          let fileURL = dir.appendingPathComponent(fileName)
          let settings: [String: Any] = [
            AVFormatIDKey: Int(kAudioFormatMPEG4AAC),
            AVSampleRateKey: 44_100,
            AVNumberOfChannelsKey: 1,
            AVEncoderAudioQualityKey: AVAudioQuality.high.rawValue,
          ]
          let recorder = try AVAudioRecorder(url: fileURL, settings: settings)
          recorder.prepareToRecord()
          self.recorder = recorder
          if !recorder.record() {
            invoke.reject("Could not start recording.")
            return
          }
          invoke.resolve()
        } catch {
          invoke.reject("Could not start recording: \(error.localizedDescription)")
        }
      }
    }
  }

  @objc public func stopRecording(_ invoke: Invoke) throws {
    guard let recorder = recorder else {
      invoke.reject("No recording in progress.")
      return
    }
    let recordedSeconds = recorder.currentTime
    recorder.stop()
    self.recorder = nil
    let durationMs = Int(recordedSeconds * 1000)

    // Discard zero-duration recordings
    if durationMs <= 0 {
      try? FileManager.default.removeItem(at: recorder.url)
      invoke.reject("Recording too short, discarded")
      return
    }

    let payload = RecordingResultPayload(
      filePath: recorder.url.path,
      durationMs: max(durationMs, 0),
    )
    invoke.resolve(payload)
  }

  @objc public func playLearnerRecording(_ invoke: Invoke) throws {
    if rejectIfRecording(invoke) { return }
    let args = try invoke.parseArgs(PlayLearnerArgs.self)
    let url = URL(fileURLWithPath: args.filePath)
    guard FileManager.default.fileExists(atPath: url.path) else {
      invoke.reject("Recording file is missing.")
      return
    }
    do {
      stopPlayback()
      try activatePlaybackSession()
    } catch {
      invoke.reject("Could not prepare audio playback: \(error.localizedDescription)")
      return
    }
    let player = try AVAudioPlayer(contentsOf: url)
    player.prepareToPlay()
    learnerPlayer = player
    if !player.play() {
      invoke.reject("Could not play your recording.")
      return
    }
    invoke.resolve()
  }

  @objc public func deleteRecording(_ invoke: Invoke) throws {
    let args = try invoke.parseArgs(DeleteRecordingArgs.self)
    let url = URL(fileURLWithPath: args.filePath)
    if FileManager.default.fileExists(atPath: url.path) {
      try FileManager.default.removeItem(at: url)
    }
    invoke.resolve()
  }

  @objc public func listRecordings(_ invoke: Invoke) throws {
    let dir = try learnerRecordingDirectory()
    let files = try FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil)
      .filter { $0.pathExtension == "m4a" }
      .map { $0.path }
      .sorted()
    let payload = ListRecordingsResult(files: files)
    invoke.resolve(payload)
  }

  @objc public func registerInterruptionHandler(_ invoke: Invoke) throws {
    setupInterruptionObserver()
    invoke.resolve()
  }

  @objc public func getInterruptedRecording(_ invoke: Invoke) throws {
    if let path = UserDefaults.standard.string(forKey: "lastInterruptedRecordingPath"),
       let duration = UserDefaults.standard.object(forKey: "lastInterruptedRecordingDuration") as? Int {
      let payload = RecordingResultPayload(filePath: path, durationMs: duration)
      invoke.resolve(payload)
      // Clear after retrieval
      UserDefaults.standard.removeObject(forKey: "lastInterruptedRecordingPath")
      UserDefaults.standard.removeObject(forKey: "lastInterruptedRecordingDuration")
    } else {
      invoke.reject("No interrupted recording available")
    }
  }

  // MARK: - Helpers

  private func learnerRecordingDirectory() throws -> URL {
    let docs = try FileManager.default.url(
      for: .documentDirectory,
      in: .userDomainMask,
      appropriateFor: nil,
      create: true,
    )
    let dir = docs.appendingPathComponent("learner_recordings", isDirectory: true)
    try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
    return dir
  }
}

@_cdecl("init_plugin_native_audio")
public func initPlugin() -> Plugin {
  return NativeAudioPlugin()
}