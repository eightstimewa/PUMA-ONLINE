package id.udpuma.kasir;

import android.animation.ObjectAnimator;
import android.animation.PropertyValuesHolder;
import android.animation.ValueAnimator;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Vibrator;
import android.view.KeyEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JsResult;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.ProgressBar;
import android.widget.Toast;

public class MainActivity extends Activity {

    // ============================================================
    // URL Frontend Standalone (GitHub Pages - Bebas Banner Google Apps Script)
    // Data tetap tersambung otomatis ke Google Sheets lewat REST API di index.html
    // ============================================================
    private static final String WEB_APP_URL = "https://eightstimewa.github.io/PUMA-ONLINE/";

    private WebView webView;
    private ProgressBar progressBar;
    private View nativeSplashOverlay;
    private ObjectAnimator splashLogoAnimator;
    private ValueCallback<Uri[]> fileUploadCallback;
    private static final int FILE_CHOOSER_REQUEST = 100;

    @SuppressLint({"SetJavaScriptEnabled", "WrongViewCast"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Full-screen immersive (seperti native APK)
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setFlags(
            WindowManager.LayoutParams.FLAG_FULLSCREEN,
            WindowManager.LayoutParams.FLAG_FULLSCREEN
        );

        // Keep screen on saat kasir dipakai
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        setContentView(R.layout.activity_main);

        webView = findViewById(R.id.webview);
        progressBar = findViewById(R.id.progressBar);
        nativeSplashOverlay = findViewById(R.id.nativeSplashOverlay);

        startNativeSplashAnimation();
        setupWebView();
        webView.loadUrl(WEB_APP_URL);
    }

    private void startNativeSplashAnimation() {
        if (nativeSplashOverlay == null) return;
        View logo = findViewById(R.id.splashLogoImg);
        View title = findViewById(R.id.splashTitle);
        View subtitle = findViewById(R.id.splashSubtitle);

        if (logo != null) {
            logo.setScaleX(0.75f);
            logo.setScaleY(0.75f);
            logo.setAlpha(0f);
            logo.animate().scaleX(1f).scaleY(1f).alpha(1f).setDuration(550).start();

            splashLogoAnimator = ObjectAnimator.ofPropertyValuesHolder(
                logo,
                PropertyValuesHolder.ofFloat(View.SCALE_X, 1f, 1.07f),
                PropertyValuesHolder.ofFloat(View.SCALE_Y, 1f, 1.07f)
            );
            splashLogoAnimator.setDuration(1100);
            splashLogoAnimator.setRepeatCount(ValueAnimator.INFINITE);
            splashLogoAnimator.setRepeatMode(ValueAnimator.REVERSE);
            splashLogoAnimator.setStartDelay(550);
            splashLogoAnimator.start();
        }
        if (title != null) {
            title.setTranslationY(24f);
            title.setAlpha(0f);
            title.animate().translationY(0f).alpha(1f).setStartDelay(200).setDuration(500).start();
        }
        if (subtitle != null) {
            subtitle.setTranslationY(18f);
            subtitle.setAlpha(0f);
            subtitle.animate().translationY(0f).alpha(1f).setStartDelay(350).setDuration(500).start();
        }
    }

    private void hideNativeSplashOverlay() {
        if (splashLogoAnimator != null) {
            splashLogoAnimator.cancel();
            splashLogoAnimator = null;
        }
        if (nativeSplashOverlay != null && nativeSplashOverlay.getVisibility() == View.VISIBLE) {
            nativeSplashOverlay.animate()
                .alpha(0f)
                .setDuration(380)
                .withEndAction(() -> nativeSplashOverlay.setVisibility(View.GONE))
                .start();
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void setupWebView() {
        WebSettings settings = webView.getSettings();

        // JavaScript wajib aktif
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);

        // Zoom & viewport
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);

        // Selalu muat tampilan terbaru dari server (agar update via clasp langsung tampil)
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);

        // Media
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);

        // Latar belakang WebView gelap permanen (anti kedip/blank putih)
        webView.setBackgroundColor(0xFF080C14);

        // User Agent: tetap browser normal agar API & CDN berjalan lancar
        settings.setUserAgentString(
            "Mozilla/5.0 (Linux; Android 11; Mobile) AppleWebKit/537.36 " +
            "(KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 UDPumaKasir/4.3"
        );

        // WebViewClient: handle navigation internal
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                // Buka WhatsApp/tel/external di browser sistem
                if (url.startsWith("whatsapp://") || url.startsWith("tel:") ||
                    url.startsWith("mailto:") || url.startsWith("intent://")) {
                    try {
                        Intent intent = Intent.parseUri(url, Intent.URI_INTENT_SCHEME);
                        startActivity(intent);
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Aplikasi tidak ditemukan", Toast.LENGTH_SHORT).show();
                    }
                    return true;
                }
                // Link WA web — buka di WebView
                if (url.contains("web.whatsapp.com") || url.contains("api.whatsapp.com")) {
                    view.loadUrl(url);
                    return true;
                }
                // Semua URL lain tetap di WebView
                return false;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                progressBar.setVisibility(View.GONE);
                // Tunggu sejenak agar frame gelap & splash/PIN tergambar sempurna sebelum native splash memudar
                view.postDelayed(new Runnable() {
                    @Override
                    public void run() {
                        hideNativeSplashOverlay();
                    }
                }, 250);
                // Inject CSS tambahan agar terasa seperti aplikasi native murni
                view.evaluateJavascript(
                    "(function() {" +
                    "  document.documentElement.style.backgroundColor = '#080c14';" +
                    "  document.body.style.backgroundColor = '#080c14';" +
                    "  var style = document.createElement('style');" +
                    "  style.textContent = 'body { -webkit-user-select: none; } " +
                    "  ::-webkit-scrollbar { display: none; }';" +
                    "  document.head.appendChild(style);" +
                    "})();", null
                );
            }

            @Override
            public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
                hideNativeSplashOverlay();
                // Load halaman offline jika koneksi putus
                webView.loadUrl("about:blank");
                webView.evaluateJavascript(
                    "document.write('<div style=\"font-family:sans-serif;text-align:center;padding:40px;\">" +
                    "<h2 style=\\\"color:#E11D48\\\">Tidak Ada Koneksi</h2>" +
                    "<p>Pastikan HP terhubung ke internet untuk menggunakan UD. PUMA Kasir.</p>" +
                    "<button onclick=\\\"location.reload()\\\" style=\\\"padding:12px 24px;background:#E11D48;color:white;border:none;border-radius:12px;font-size:16px\\\">Coba Lagi</button>" +
                    "</div>');", null
                );
            }
        });

        // WebChromeClient: handle JS alerts, file upload, kamera
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                if (newProgress < 100) {
                    progressBar.setVisibility(View.VISIBLE);
                    progressBar.setProgress(newProgress);
                } else {
                    progressBar.setVisibility(View.GONE);
                }
            }

            @Override
            public boolean onJsAlert(WebView view, String url, String message, JsResult result) {
                Toast.makeText(MainActivity.this, message, Toast.LENGTH_LONG).show();
                result.confirm();
                return true;
            }

            @Override
            public boolean onJsConfirm(WebView view, String url, String message, JsResult result) {
                // Forward ke default dialog
                return super.onJsConfirm(view, url, message, result);
            }

            @Override
            public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> filePathCallback,
                                              FileChooserParams fileChooserParams) {
                fileUploadCallback = filePathCallback;
                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("image/*");
                startActivityForResult(Intent.createChooser(intent, "Pilih Foto Material"), FILE_CHOOSER_REQUEST);
                return true;
            }

            @Override
            public void onPermissionRequest(PermissionRequest request) {
                request.grant(request.getResources());
            }

            @Override
            public boolean onConsoleMessage(ConsoleMessage consoleMessage) {
                // Suppress console noise di production APK
                return true;
            }
        });

        // Hapus scroll glow effect
        webView.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        webView.setScrollBarStyle(WebView.SCROLLBARS_OUTSIDE_OVERLAY);
        webView.setScrollbarFadingEnabled(true);

        // Hardware acceleration
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQUEST) {
            if (fileUploadCallback != null) {
                Uri[] results = null;
                if (resultCode == Activity.RESULT_OK && data != null) {
                    results = new Uri[]{data.getData()};
                }
                fileUploadCallback.onReceiveValue(results);
                fileUploadCallback = null;
            }
        }
    }

    // Handle tombol back: navigasi WebView dulu, baru keluar
    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && webView.canGoBack()) {
            webView.goBack();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onResume() {
        super.onResume();
        webView.onResume();
        webView.resumeTimers();
    }

    @Override
    protected void onPause() {
        super.onPause();
        webView.onPause();
        webView.pauseTimers();
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (splashLogoAnimator != null) {
            splashLogoAnimator.cancel();
            splashLogoAnimator = null;
        }
        webView.destroy();
    }
}

