// Apple Vision foreground-instance masks, fully on-device (macOS 14+).
// Usage: swift vision_mask.swift <input image> <output dir>
// Writes <name>_inst<N>.png (one soft mask per instance) and <name>_all.png, at the input's pixel size.
import Foundation
import Vision
import CoreImage
import AppKit

let args = CommandLine.arguments
guard args.count == 3 else { print("usage: vision_mask.swift <image> <outdir>"); exit(2) }
let inURL = URL(fileURLWithPath: args[1])
let outDir = URL(fileURLWithPath: args[2])
let name = inURL.deletingPathExtension().lastPathComponent
guard let ci = CIImage(contentsOf: inURL) else { print("cannot read image"); exit(1) }
let ctx = CIContext()
let handler = VNImageRequestHandler(ciImage: ci, options: [:])
let req = VNGenerateForegroundInstanceMaskRequest()
do { try handler.perform([req]) } catch { print("vision failed: \(error)"); exit(1) }
guard let obs = req.results?.first else { print("no foreground found"); exit(1) }

func write(_ instances: IndexSet, _ suffix: String) throws {
  let buf = try obs.generateScaledMaskForImage(forInstances: instances, from: handler)
  let mask = CIImage(cvPixelBuffer: buf)
  let url = outDir.appendingPathComponent("\(name)_\(suffix).png")
  try ctx.writePNGRepresentation(of: mask, to: url, format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
  print(url.path)
}
do {
  try write(obs.allInstances, "all")
  for i in obs.allInstances { try write(IndexSet(integer: i), "inst\(i)") }
} catch { print("mask failed: \(error)"); exit(1) }
