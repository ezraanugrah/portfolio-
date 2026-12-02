// Turns the square SAGI WORSHIP icon into a macOS-style rounded icon set.
// Usage: make-icon <source.png> <output.iconset>
// The result is turned into AppIcon.icns with `iconutil` (see build.sh).

import AppKit

let arguments = CommandLine.arguments
guard arguments.count == 3, let source = NSImage(contentsOfFile: arguments[1]) else {
  FileHandle.standardError.write("usage: make-icon <source.png> <output.iconset>\n".data(using: .utf8)!)
  exit(1)
}
let outputDirectory = URL(fileURLWithPath: arguments[2])
try FileManager.default.createDirectory(at: outputDirectory, withIntermediateDirectories: true)

let sizes: [(name: String, pixels: Int)] = [
  ("16x16", 16), ("16x16@2x", 32), ("32x32", 32), ("32x32@2x", 64),
  ("128x128", 128), ("128x128@2x", 256), ("256x256", 256), ("256x256@2x", 512),
  ("512x512", 512), ("512x512@2x", 1024),
]

for (name, pixels) in sizes {
  let rep = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: pixels, pixelsHigh: pixels, bitsPerSample: 8,
    samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB,
    bytesPerRow: 0, bitsPerPixel: 0)!
  rep.size = NSSize(width: pixels, height: pixels)

  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  NSGraphicsContext.current?.imageInterpolation = .high

  // Apple's icon grid: the shape fills 80% of the canvas with ~22% rounded corners.
  let side = CGFloat(pixels)
  let body = NSRect(x: side * 0.1, y: side * 0.1, width: side * 0.8, height: side * 0.8)
  let radius = body.width * 0.2237
  NSBezierPath(roundedRect: body, xRadius: radius, yRadius: radius).addClip()
  source.draw(in: body, from: .zero, operation: .sourceOver, fraction: 1)

  NSGraphicsContext.restoreGraphicsState()

  let png = rep.representation(using: .png, properties: [:])!
  try png.write(to: outputDirectory.appendingPathComponent("icon_\(name).png"))
}
