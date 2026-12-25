// swift cutout.swift in.jpg out.png [ready]
// Removes the background with Apple's Vision framework, on this Mac, and prints where the face is.
// "ready" means the picture has no background already, so only the face is looked for.
import CoreImage
import Foundation
import Vision

let args = CommandLine.arguments
func fail(_ m: String) -> Never { FileHandle.standardError.write((m + "\n").data(using: .utf8)!); exit(1) }
guard args.count >= 3 else { fail("cutout.swift in out") }
guard let image = CIImage(contentsOf: URL(fileURLWithPath: args[1]), options: [.applyOrientationProperty: true]) else { fail("Can't open \(args[1])") }

let handler = VNImageRequestHandler(ciImage: image)
let cut = VNGenerateForegroundInstanceMaskRequest()
let face = VNDetectFaceRectanglesRequest()
let ready = args.count > 3
do { try handler.perform(ready ? [face] : [cut, face]) } catch { fail("Vision failed: \(error)") }
var result = image
if !ready {
  guard let found = cut.results?.first else { fail("No person found in the photo. Try one with a plainer background.") }
  result = CIImage(cvPixelBuffer: try found.generateMaskedImage(ofInstances: found.allInstances, from: handler, croppedToInstancesExtent: false))
}
let context = CIContext()
try context.writePNGRepresentation(of: result, to: URL(fileURLWithPath: args[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)

let W = image.extent.width, H = image.extent.height
let b = (face.results ?? []).max { $0.boundingBox.height < $1.boundingBox.height }?.boundingBox ?? .zero
print("{\"x\":\(b.minX * W),\"y\":\((1 - b.maxY) * H),\"w\":\(b.width * W),\"h\":\(b.height * H)}")
