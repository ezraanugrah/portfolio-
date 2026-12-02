package com.ezraanugrah.socialsaver;

import android.app.Activity;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Social Saver for Android: the Social Saver website
 * (https://save-vid-six.vercel.app/) in its own app window.
 *
 * Besides showing the site, it makes the site's downloads work inside the
 * app, which a plain WebView doesn't do:
 *  - original videos and photos (normal links) go to Android's Download Manager;
 *  - MP3 and PNG files the site builds in the browser (blob: links) and the
 *    ZIP of a carousel (a form POST) are saved to the Download folder;
 *  - the site's "Paste" button reads the phone's clipboard.
 */
public class MainActivity extends Activity {
    static final String HOME = "https://save-vid-six.vercel.app/";
    static final String HOST = "save-vid-six.vercel.app";
    static final int BACKGROUND = 0xFF09090B;

    private WebView web;
    private FrameLayout root;
    private View fullscreenView;
    private WebChromeClient.CustomViewCallback fullscreenCallback;

    /** Runs in every page: routes browser-made files, the ZIP post and Paste through the app. */
    private static final String BRIDGE_JS = "(function(){"
        + "if (window.__socialSaverApp) return; window.__socialSaverApp = true;"
        + "function save(href, name){"
        + "  fetch(href).then(function(r){ return r.blob(); }).then(function(blob){"
        + "    var reader = new FileReader();"
        + "    reader.onload = function(){ var d = String(reader.result);"
        + "      SocialSaverApp.saveBase64(d.slice(d.indexOf(',') + 1), name || 'social-saver', blob.type || 'application/octet-stream'); };"
        + "    reader.readAsDataURL(blob);"
        + "  }).catch(function(e){ SocialSaverApp.toast('Gagal menyimpan file'); });"
        + "}"
        + "var click = HTMLAnchorElement.prototype.click;"
        + "HTMLAnchorElement.prototype.click = function(){"
        + "  if (this.href && this.href.indexOf('blob:') === 0) { save(this.href, this.download); return; }"
        + "  return click.apply(this, arguments);"
        + "};"
        + "document.addEventListener('click', function(e){"
        + "  var a = e.target && e.target.closest ? e.target.closest('a[href^=\"blob:\"]') : null;"
        + "  if (a) { e.preventDefault(); save(a.href, a.download); }"
        + "}, true);"
        + "var submit = HTMLFormElement.prototype.submit;"
        + "HTMLFormElement.prototype.submit = function(){"
        + "  if (String(this.method).toLowerCase() === 'post' && /\\/api\\/zip/.test(this.action)) {"
        + "    var field = this.elements.namedItem('name');"
        + "    SocialSaverApp.postDownload(this.action, new URLSearchParams(new FormData(this)).toString(),"
        + "      ((field && field.value) || 'social-saver') + '.zip');"
        + "    return;"
        + "  }"
        + "  return submit.apply(this, arguments);"
        + "};"
        + "try {"
        + "  var readText = function(){ return Promise.resolve(SocialSaverApp.readClipboard()); };"
        + "  if (navigator.clipboard) navigator.clipboard.readText = readText;"
        + "  else Object.defineProperty(navigator, 'clipboard', { value: { readText: readText } });"
        + "} catch (e) {}"
        + "})();";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        root = new FrameLayout(this);
        root.setBackgroundColor(BACKGROUND);
        web = new WebView(this);
        web.setBackgroundColor(BACKGROUND);
        root.addView(web, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUserAgentString(settings.getUserAgentString() + " SocialSaverAndroid/1.0");

        web.addJavascriptInterface(new Bridge(), "SocialSaverApp");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        web.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition,
                                        String mimeType, long contentLength) {
                // blob: and data: files are saved by BRIDGE_JS instead.
                if (url.startsWith("http")) enqueueDownload(url, userAgent, contentDisposition, mimeType);
            }
        });

        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(HOME);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        if (fullscreenView != null) {
            new Chrome().onHideCustomView();
        } else if (web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    // ---- Pages and links ----

    private class Client extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!request.isForMainFrame() || HOST.equals(url.getHost())) return false;
            openOutside(url); // other sites and apps (Instagram, mail...) open outside
            return true;
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            view.evaluateJavascript(BRIDGE_JS, null);
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (request.isForMainFrame()) {
                view.loadDataWithBaseURL(null, offlinePage(), "text/html", "utf-8", null);
            }
        }
    }

    private void openOutside(Uri url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, url));
        } catch (ActivityNotFoundException e) {
            toast("Tidak ada aplikasi untuk membuka tautan ini");
        }
    }

    private static String offlinePage() {
        return "<!DOCTYPE html><html><head><meta name='viewport' content='width=device-width,initial-scale=1'>"
            + "<style>body{margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;"
            + "justify-content:center;background:#09090b;color:#fff;font-family:sans-serif;text-align:center;padding:0 24px}"
            + "p{color:#a1a1aa}a{margin-top:16px;padding:12px 24px;border-radius:999px;background:#ec4899;"
            + "color:#09090b;font-weight:700;text-decoration:none}</style></head><body>"
            + "<h2>Tidak dapat terhubung</h2><p>Social Saver membutuhkan koneksi internet. "
            + "Periksa koneksi Anda lalu coba lagi.</p><a href='" + HOME + "'>Coba lagi</a></body></html>";
    }

    // ---- Full-screen video ----

    private class Chrome extends WebChromeClient {
        @Override
        public void onShowCustomView(View view, CustomViewCallback callback) {
            if (fullscreenView != null) {
                callback.onCustomViewHidden();
                return;
            }
            fullscreenView = view;
            fullscreenCallback = callback;
            root.addView(view, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            web.setVisibility(View.GONE);
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }

        @Override
        public void onHideCustomView() {
            if (fullscreenView == null) return;
            root.removeView(fullscreenView);
            fullscreenView = null;
            web.setVisibility(View.VISIBLE);
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);
            if (fullscreenCallback != null) fullscreenCallback.onCustomViewHidden();
            fullscreenCallback = null;
        }
    }

    // ---- Downloads ----

    /** Normal links (original videos and photos): Android's Download Manager fetches them. */
    private void enqueueDownload(String url, String userAgent, String contentDisposition, String mimeType) {
        String name = URLUtil.guessFileName(url, contentDisposition, mimeType);
        DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
        request.setMimeType(mimeType);
        request.addRequestHeader("User-Agent", userAgent);
        String cookies = CookieManager.getInstance().getCookie(url);
        if (cookies != null) request.addRequestHeader("Cookie", cookies);
        request.setTitle(name);
        request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
        if (Build.VERSION.SDK_INT >= 29) {
            request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name);
        } else {
            // Older Android: the app's own folder, which needs no storage permission.
            request.setDestinationInExternalFilesDir(this, Environment.DIRECTORY_DOWNLOADS, name);
        }
        ((DownloadManager) getSystemService(DOWNLOAD_SERVICE)).enqueue(request);
        toast("Mengunduh " + name);
    }

    /** Saves a file into Download (Android 10+) or the app's own Download folder. */
    private String saveToDownloads(String name, String mimeType, InputStream in) throws IOException {
        if (Build.VERSION.SDK_INT >= 29) {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Downloads.DISPLAY_NAME, name);
            values.put(MediaStore.Downloads.MIME_TYPE, mimeType);
            values.put(MediaStore.Downloads.IS_PENDING, 1);
            Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (uri == null) throw new IOException("Download folder unavailable");
            try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                copy(in, out);
            }
            values.clear();
            values.put(MediaStore.Downloads.IS_PENDING, 0);
            getContentResolver().update(uri, values, null, null);
            return "Download";
        }
        File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
        if (dir == null) throw new IOException("Storage unavailable");
        dir.mkdirs();
        try (OutputStream out = new FileOutputStream(new File(dir, name))) {
            copy(in, out);
        }
        return dir.getAbsolutePath();
    }

    private static void copy(InputStream in, OutputStream out) throws IOException {
        byte[] buffer = new byte[64 * 1024];
        int read;
        while ((read = in.read(buffer)) != -1) out.write(buffer, 0, read);
    }

    private void toast(final String message) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Toast.makeText(MainActivity.this, message, Toast.LENGTH_SHORT).show();
            }
        });
    }

    /** Methods the page script calls (see BRIDGE_JS). */
    private class Bridge {
        @JavascriptInterface
        public void saveBase64(String base64, String name, String mimeType) {
            try {
                byte[] data = Base64.decode(base64, Base64.DEFAULT);
                String where = saveToDownloads(name, mimeType, new ByteArrayInputStream(data));
                toast(name + " disimpan di " + where);
            } catch (Exception e) {
                toast("Gagal menyimpan " + name);
            }
        }

        /** The carousel ZIP is a form POST, so the app sends it itself and streams the answer to a file. */
        @JavascriptInterface
        public void postDownload(final String url, final String body, final String fallbackName) {
            toast("Mengunduh " + fallbackName);
            new Thread(new Runnable() {
                @Override
                public void run() {
                    HttpURLConnection connection = null;
                    try {
                        connection = (HttpURLConnection) new URL(url).openConnection();
                        connection.setRequestMethod("POST");
                        connection.setDoOutput(true);
                        connection.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
                        try (OutputStream out = connection.getOutputStream()) {
                            out.write(body.getBytes("UTF-8"));
                        }
                        if (connection.getResponseCode() != 200) {
                            toast("ZIP tidak bisa dibuat (HTTP " + connection.getResponseCode() + ")");
                            return;
                        }
                        String name = URLUtil.guessFileName(url,
                            connection.getHeaderField("Content-Disposition"), "application/zip");
                        if (!name.toLowerCase().endsWith(".zip")) name = fallbackName;
                        try (InputStream in = connection.getInputStream()) {
                            String where = saveToDownloads(name, "application/zip", in);
                            toast(name + " disimpan di " + where);
                        }
                    } catch (Exception e) {
                        toast("Gagal mengunduh ZIP");
                    } finally {
                        if (connection != null) connection.disconnect();
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public String readClipboard() {
            ClipboardManager clipboard = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            if (clipboard == null || !clipboard.hasPrimaryClip()) return "";
            ClipData clip = clipboard.getPrimaryClip();
            if (clip == null || clip.getItemCount() == 0) return "";
            CharSequence text = clip.getItemAt(0).coerceToText(MainActivity.this);
            return text == null ? "" : text.toString();
        }

        @JavascriptInterface
        public void toast(String message) {
            MainActivity.this.toast(message);
        }
    }
}
