// SAGI WORSHIP for Mac.
//
// A small native app that shows the SAGI WORSHIP web app
// (https://sagi-worship.vercel.app/) in its own window, so it can be
// installed from a .dmg and used without a browser. It supports what the
// web app needs: the projector output window (window.open), file pickers,
// downloads, full screen, dialogs and the usual keyboard shortcuts.
//
// Build with ./build.sh, which also makes the .dmg.

import Cocoa
import WebKit

let startURL = URL(string: "https://sagi-worship.vercel.app/")!
let appName = "SAGI WORSHIP"
let debugLog = ProcessInfo.processInfo.environment["SAGI_DEBUG"] == "1"

/// Progress messages for testing (run with SAGI_DEBUG=1); stderr is unbuffered.
func debug(_ message: String) {
  if debugLog { FileHandle.standardError.write((message + "\n").data(using: .utf8)!) }
}

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate,
  WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate
{
  /// Open windows and the web view inside each one.
  private var webViews: [NSWindow: WKWebView] = [:]

  func applicationDidFinishLaunching(_ notification: Notification) {
    buildMenu()

    let configuration = WKWebViewConfiguration()
    configuration.websiteDataStore = .default()  // keeps songs, settings and logins between launches
    configuration.mediaTypesRequiringUserActionForPlayback = []
    configuration.preferences.javaScriptCanOpenWindowsAutomatically = true
    configuration.applicationNameForUserAgent = "SagiWorshipMac/1.0"
    if #available(macOS 12.3, *) {
      configuration.preferences.isElementFullscreenEnabled = true
    }

    let webView = openWindow(configuration: configuration, size: NSSize(width: 1280, height: 800))
    webView.window?.center()
    webView.load(URLRequest(url: startURL))
    NSApp.activate(ignoringOtherApps: true)
  }

  func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
    true
  }

  // MARK: Windows

  @discardableResult
  private func openWindow(configuration: WKWebViewConfiguration, size: NSSize) -> WKWebView {
    let frame = NSRect(origin: .zero, size: size)
    let webView = WKWebView(frame: frame, configuration: configuration)
    webView.uiDelegate = self
    webView.navigationDelegate = self
    webView.autoresizingMask = [.width, .height]

    let window = NSWindow(
      contentRect: frame,
      styleMask: [.titled, .closable, .miniaturizable, .resizable],
      backing: .buffered,
      defer: false
    )
    window.title = appName
    window.contentView = webView
    window.minSize = NSSize(width: 480, height: 300)
    window.collectionBehavior.insert(.fullScreenPrimary)
    window.isReleasedWhenClosed = false
    window.delegate = self
    window.makeKeyAndOrderFront(nil)

    webViews[window] = webView
    return webView
  }

  func windowWillClose(_ notification: Notification) {
    if let window = notification.object as? NSWindow {
      webViews[window] = nil
    }
  }

  private var activeWebView: WKWebView? {
    NSApp.keyWindow.flatMap { webViews[$0] } ?? webViews.values.first
  }

  // MARK: WKUIDelegate

  /// The web app opens its projector output with window.open; give it a real window.
  func webView(
    _ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
    for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures
  ) -> WKWebView? {
    let width = windowFeatures.width?.doubleValue ?? 960
    let height = windowFeatures.height?.doubleValue ?? 540
    let child = openWindow(configuration: configuration, size: NSSize(width: width, height: height))

    if let window = child.window {
      if let x = windowFeatures.x?.doubleValue, let y = windowFeatures.y?.doubleValue,
        let primary = NSScreen.screens.first
      {
        // Web positions count from the top-left of the main screen.
        window.setFrameTopLeftPoint(NSPoint(x: x, y: primary.frame.maxY - y))
      } else if let parent = webView.window {
        window.setFrameTopLeftPoint(window.cascadeTopLeft(from: parent.frame.origin))
      }
    }
    return child
  }

  func webViewDidClose(_ webView: WKWebView) {
    webView.window?.close()
  }

  func webView(
    _ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
    initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void
  ) {
    let panel = NSOpenPanel()
    panel.allowsMultipleSelection = parameters.allowsMultipleSelection
    panel.canChooseDirectories = parameters.allowsDirectories
    panel.canChooseFiles = true
    let finish: (NSApplication.ModalResponse) -> Void = { response in
      completionHandler(response == .OK ? panel.urls : nil)
    }
    if let window = webView.window {
      panel.beginSheetModal(for: window, completionHandler: finish)
    } else {
      finish(panel.runModal())
    }
  }

  func webView(
    _ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
    initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void
  ) {
    let alert = NSAlert()
    alert.messageText = appName
    alert.informativeText = message
    alert.addButton(withTitle: "OK")
    alert.runModal()
    completionHandler()
  }

  func webView(
    _ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
    initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void
  ) {
    let alert = NSAlert()
    alert.messageText = appName
    alert.informativeText = message
    alert.addButton(withTitle: "OK")
    alert.addButton(withTitle: "Batal")
    completionHandler(alert.runModal() == .alertFirstButtonReturn)
  }

  func webView(
    _ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String,
    defaultText: String?, initiatedByFrame frame: WKFrameInfo,
    completionHandler: @escaping (String?) -> Void
  ) {
    let alert = NSAlert()
    alert.messageText = appName
    alert.informativeText = prompt
    let field = NSTextField(frame: NSRect(x: 0, y: 0, width: 280, height: 24))
    field.stringValue = defaultText ?? ""
    alert.accessoryView = field
    alert.addButton(withTitle: "OK")
    alert.addButton(withTitle: "Batal")
    alert.window.initialFirstResponder = field
    completionHandler(alert.runModal() == .alertFirstButtonReturn ? field.stringValue : nil)
  }

  // MARK: WKNavigationDelegate

  func webView(
    _ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
    decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
  ) {
    if navigationAction.shouldPerformDownload {
      decisionHandler(.download)
      return
    }
    // mailto:, tel: and similar links go to the system's default app.
    if let url = navigationAction.request.url, let scheme = url.scheme?.lowercased(),
      !["http", "https", "about", "blob", "data"].contains(scheme)
    {
      NSWorkspace.shared.open(url)
      decisionHandler(.cancel)
      return
    }
    decisionHandler(.allow)
  }

  func webView(
    _ webView: WKWebView, decidePolicyFor navigationResponse: WKNavigationResponse,
    decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void
  ) {
    decisionHandler(navigationResponse.canShowMIMEType ? .allow : .download)
  }

  func webView(
    _ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload
  ) {
    download.delegate = self
  }

  func webView(
    _ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload
  ) {
    download.delegate = self
  }

  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
    if let title = webView.title, !title.isEmpty {
      webView.window?.title = title
    }
    debug("loaded: \(webView.url?.absoluteString ?? "-") | title: \(webView.title ?? "-")")
  }

  func webView(
    _ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,
    withError error: Error
  ) {
    let nsError = error as NSError
    guard nsError.domain == NSURLErrorDomain, nsError.code != NSURLErrorCancelled else { return }
    debug("failed: \(nsError.localizedDescription)")
    webView.loadHTMLString(offlinePage, baseURL: nil)
  }

  /// Shown when the app can't reach the internet; the button tries again.
  private var offlinePage: String {
    """
    <!DOCTYPE html><html><head><meta charset="utf-8"><style>
    body{margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;
    justify-content:center;background:#1b1f24;color:#fff;font-family:-apple-system,sans-serif;text-align:center}
    p{color:#c4c4c4;max-width:420px} a{margin-top:18px;padding:10px 22px;border-radius:999px;
    background:#f2b860;color:#1b1f24;font-weight:600;text-decoration:none}
    </style></head><body>
    <h2>Tidak dapat terhubung</h2>
    <p>SAGI WORSHIP membutuhkan koneksi internet. Periksa koneksi Anda lalu coba lagi.</p>
    <a href="\(startURL.absoluteString)">Coba lagi</a>
    </body></html>
    """
  }

  // MARK: WKDownloadDelegate

  func download(
    _ download: WKDownload, decideDestinationUsing response: URLResponse,
    suggestedFilename: String, completionHandler: @escaping (URL?) -> Void
  ) {
    let panel = NSSavePanel()
    panel.nameFieldStringValue = suggestedFilename
    panel.directoryURL = FileManager.default.urls(for: .downloadsDirectory, in: .userDomainMask).first
    panel.begin { response in
      guard response == .OK, let url = panel.url else {
        completionHandler(nil)
        return
      }
      // The save panel already asked before replacing an existing file.
      try? FileManager.default.removeItem(at: url)
      completionHandler(url)
    }
  }

  func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
    let alert = NSAlert(error: error)
    alert.runModal()
  }

  // MARK: Menu

  @objc private func reloadPage(_ sender: Any?) {
    activeWebView?.reload()
  }

  private func buildMenu() {
    let mainMenu = NSMenu()

    func submenu(_ title: String, _ items: [NSMenuItem]) {
      let holder = NSMenuItem()
      let menu = NSMenu(title: title)
      items.forEach(menu.addItem)
      holder.submenu = menu
      mainMenu.addItem(holder)
    }
    func item(
      _ title: String, _ action: Selector?, _ key: String = "",
      _ modifiers: NSEvent.ModifierFlags = .command, target: AnyObject? = nil
    ) -> NSMenuItem {
      let menuItem = NSMenuItem(title: title, action: action, keyEquivalent: key)
      menuItem.keyEquivalentModifierMask = modifiers
      menuItem.target = target
      return menuItem
    }

    submenu(appName, [
      item("About \(appName)", #selector(NSApplication.orderFrontStandardAboutPanel(_:))),
      .separator(),
      item("Hide \(appName)", #selector(NSApplication.hide(_:)), "h"),
      item("Hide Others", #selector(NSApplication.hideOtherApplications(_:)), "h", [.command, .option]),
      item("Show All", #selector(NSApplication.unhideAllApplications(_:))),
      .separator(),
      item("Quit \(appName)", #selector(NSApplication.terminate(_:)), "q"),
    ])
    submenu("Edit", [
      item("Undo", Selector(("undo:")), "z"),
      item("Redo", Selector(("redo:")), "z", [.command, .shift]),
      .separator(),
      item("Cut", #selector(NSText.cut(_:)), "x"),
      item("Copy", #selector(NSText.copy(_:)), "c"),
      item("Paste", #selector(NSText.paste(_:)), "v"),
      item("Select All", #selector(NSText.selectAll(_:)), "a"),
    ])
    submenu("View", [
      item("Reload", #selector(reloadPage(_:)), "r", target: self),
      .separator(),
      item("Enter Full Screen", #selector(NSWindow.toggleFullScreen(_:)), "f", [.command, .control]),
    ])
    submenu("Window", [
      item("Minimize", #selector(NSWindow.performMiniaturize(_:)), "m"),
      item("Zoom", #selector(NSWindow.performZoom(_:))),
      item("Close", #selector(NSWindow.performClose(_:)), "w"),
    ])

    NSApp.mainMenu = mainMenu
  }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
