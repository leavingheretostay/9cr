package dev.pages.cr9.reader

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color as AndroidColor
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.ui.graphics.toArgb
import org.json.JSONObject

private const val NINECR_URL = "https://9cr.pages.dev/"
private const val NINECR_HOST = "9cr.pages.dev"

class MainActivity : ComponentActivity() {
    private lateinit var webView: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, true)
        window.statusBarColor = AndroidColor.rgb(255, 255, 255)
        window.navigationBarColor = AndroidColor.rgb(255, 255, 255)
        WindowInsetsControllerCompat(window, window.decorView).apply {
            isAppearanceLightStatusBars = true
            isAppearanceLightNavigationBars = true
        }

        webView = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            settings.javaScriptCanOpenWindowsAutomatically = false
            settings.setSupportMultipleWindows(false)
            settings.mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
            addJavascriptInterface(NineCrAndroidBridge(), "Android9cr")
            webChromeClient = WebChromeClient()
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    val uri = request.url
                    if (uri.scheme == "https" && uri.host == NINECR_HOST) return false
                    if (uri.scheme == "https" || uri.scheme == "http") {
                        startActivity(Intent(Intent.ACTION_VIEW, uri))
                        return true
                    }
                    return true
                }

                override fun onPageFinished(view: WebView, url: String) {
                    super.onPageFinished(view, url)
                    if (Uri.parse(url).host == NINECR_HOST) {
                        view.evaluateJavascript(
                            "window.dispatchEvent(new Event('9cr:native-bridge-ready'));",
                            null
                        )
                    }
                }
            }
        }
        setContentView(webView)
        if (savedInstanceState == null) {
            webView.loadUrl(NINECR_URL)
        } else {
            webView.restoreState(savedInstanceState)
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (::webView.isInitialized && webView.canGoBack()) webView.goBack()
                else finish()
            }
        })
    }

    override fun onResume() {
        super.onResume()
        if (::webView.isInitialized) {
            webView.evaluateJavascript("window.dispatchEvent(new Event('9cr:native-bridge-ready'));", null)
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        if (::webView.isInitialized) webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    override fun onDestroy() {
        if (::webView.isInitialized) {
            webView.removeJavascriptInterface("Android9cr")
            webView.stopLoading()
            webView.destroy()
        }
        super.onDestroy()
    }

    private inner class NineCrAndroidBridge {
        @JavascriptInterface
        fun getMaterialYouPalette(darkMode: Boolean): String {
            val palette = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                if (darkMode) dynamicDarkColorScheme(this@MainActivity)
                else dynamicLightColorScheme(this@MainActivity)
            } else null

            val result = JSONObject()
            if (palette != null) {
                result.put("primary", palette.primary.toHex())
                result.put("onPrimary", palette.onPrimary.toHex())
                result.put("primaryContainer", palette.primaryContainer.toHex())
                result.put("onPrimaryContainer", palette.onPrimaryContainer.toHex())
                result.put("secondary", palette.secondary.toHex())
                result.put("tertiary", palette.tertiary.toHex())
                result.put("background", palette.background.toHex())
                result.put("onBackground", palette.onBackground.toHex())
                result.put("surface", palette.surface.toHex())
                result.put("onSurface", palette.onSurface.toHex())
                result.put("surfaceVariant", palette.surfaceVariant.toHex())
                result.put("onSurfaceVariant", palette.onSurfaceVariant.toHex())
                result.put("outline", palette.outline.toHex())
                result.put("outlineVariant", palette.outlineVariant.toHex())
                result.put("error", palette.error.toHex())
                result.put("source", "android-wallpaper-dynamic")
            } else {
                result.put("primary", "#6750A4")
                result.put("onPrimary", "#FFFFFF")
                result.put("primaryContainer", "#EADDFF")
                result.put("onPrimaryContainer", "#21005D")
                result.put("secondary", "#625B71")
                result.put("tertiary", "#7D5260")
                result.put("background", if (darkMode) "#141218" else "#FFFBFE")
                result.put("onBackground", if (darkMode) "#E6E0E9" else "#1D1B20")
                result.put("surface", if (darkMode) "#141218" else "#FFFBFE")
                result.put("onSurface", if (darkMode) "#E6E0E9" else "#1D1B20")
                result.put("surfaceVariant", if (darkMode) "#49454F" else "#E7E0EC")
                result.put("onSurfaceVariant", if (darkMode) "#CAC4D0" else "#49454F")
                result.put("outline", if (darkMode) "#938F99" else "#79747E")
                result.put("outlineVariant", if (darkMode) "#49454F" else "#CAC4D0")
                result.put("error", if (darkMode) "#F2B8B5" else "#B3261E")
                result.put("source", "material3-fallback")
            }
            return result.toString()
        }

        @JavascriptInterface
        fun setSystemBarColors(surfaceHex: String, useLightIcons: Boolean) {
            runOnUiThread {
                val safeHex = if (surfaceHex.matches(Regex("^#[0-9A-Fa-f]{6}$"))) surfaceHex else "#FFFFFF"
                val color = AndroidColor.parseColor(safeHex)
                window.statusBarColor = color
                window.navigationBarColor = color
                WindowInsetsControllerCompat(window, window.decorView).apply {
                    isAppearanceLightStatusBars = useLightIcons
                    isAppearanceLightNavigationBars = useLightIcons
                }
            }
        }
    }
}

private fun androidx.compose.ui.graphics.Color.toHex(): String =
    String.format("#%06X", 0xFFFFFF and toArgb())
