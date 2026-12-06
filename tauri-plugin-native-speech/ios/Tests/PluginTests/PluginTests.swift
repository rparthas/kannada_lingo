import XCTest
@testable import tauri-plugin-native-speech

final class PluginTests: XCTestCase {
    func testPluginExists() {
        let plugin = NativeSpeechPlugin()
        XCTAssertTrue(plugin is Plugin)
    }
}
