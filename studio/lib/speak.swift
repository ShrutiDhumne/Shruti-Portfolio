// Reads lines aloud with this Mac's own voices. Run with `swift speak.swift list.json`
// (it has to be interpreted: a compiled copy can't see the natural voices).
// list.json: [{ "voice": "com.apple…", "text": "…", "out": "/path/line.caf", "rate": 0.5 }]
import AVFoundation
struct Line: Decodable { let voice: String; let text: String; let out: String; let rate: Float }
let lines = try! JSONDecoder().decode([Line].self, from: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1])))
let voices = AVSpeechSynthesisVoice.speechVoices()
for line in lines {
  guard let voice = voices.first(where: { $0.identifier == line.voice }) else { print("MISSING \(line.voice)"); exit(2) }
  let said = AVSpeechUtterance(string: line.text)
  said.voice = voice; said.rate = line.rate
  let mouth = AVSpeechSynthesizer(); var file: AVAudioFile?; var done = false
  mouth.write(said) { buffer in
    guard let part = buffer as? AVAudioPCMBuffer else { return }
    if part.frameLength == 0 { done = true; return }
    if file == nil { file = try! AVAudioFile(forWriting: URL(fileURLWithPath: line.out), settings: part.format.settings, commonFormat: part.format.commonFormat, interleaved: part.format.isInterleaved) }
    try! file!.write(from: part)
  }
  let began = Date(); while !done && Date().timeIntervalSince(began) < 25 { RunLoop.current.run(until: Date().addingTimeInterval(0.03)) }
  print(done ? "ok" : "TIMEOUT", line.text)
}
