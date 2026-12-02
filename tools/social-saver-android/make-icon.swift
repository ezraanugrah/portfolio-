// Draws the Social Saver launcher icon (the site's app/icon.svg: a pink
// rounded square with a download arrow) at every Android screen density.
// Usage: make-icon <res-folder>

import AppKit

let resFolder = URL(fileURLWithPath: CommandLine.arguments[1])
let densities: [(folder: String, pixels: Int)] = [
  ("mipmap-mdpi", 48), ("mipmap-hdpi", 72), ("mipmap-xhdpi", 96),
  ("mipmap-xxhdpi", 144), ("mipmap-xxxhdpi", 192),
]
let pink = NSColor(srgbRed: 0xEC / 255, green: 0x48 / 255, blue: 0x99 / 255, alpha: 1)
let ink = NSColor(srgbRed: 0x09 / 255, green: 0x09 / 255, blue: 0x0B / 255, alpha: 1)

for (folder, pixels) in densities {
  let rep = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: pixels, pixelsHigh: pixels, bitsPerSample: 8,
    samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB,
    bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)

  // The SVG is drawn on a 64x64 grid with y going down; AppKit's y goes up.
  let unit = CGFloat(pixels) / 64
  func point(_ x: CGFloat, _ y: CGFloat) -> NSPoint { NSPoint(x: x * unit, y: (64 - y) * unit) }

  pink.setFill()
  NSBezierPath(roundedRect: NSRect(x: 0, y: 0, width: 64 * unit, height: 64 * unit),
               xRadius: 16 * unit, yRadius: 16 * unit).fill()

  let arrow = NSBezierPath()
  arrow.move(to: point(32, 16)); arrow.line(to: point(32, 40))
  arrow.move(to: point(23, 31)); arrow.line(to: point(32, 40)); arrow.line(to: point(41, 31))
  arrow.move(to: point(20, 47)); arrow.line(to: point(44, 47))
  arrow.lineWidth = 5 * unit
  arrow.lineCapStyle = .round
  arrow.lineJoinStyle = .round
  ink.setStroke()
  arrow.stroke()

  NSGraphicsContext.restoreGraphicsState()

  let dir = resFolder.appendingPathComponent(folder)
  try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
  try rep.representation(using: .png, properties: [:])!.write(to: dir.appendingPathComponent("ic_launcher.png"))
}
