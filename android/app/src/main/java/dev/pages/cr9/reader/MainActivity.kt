package dev.pages.cr9.reader

import android.content.Intent
import android.graphics.Color as AndroidColor
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.compose.setContent
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.ui.graphics.toArgb
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebMessageCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import dev.pages.cr9.reader.ui.NineCrApp
import dev.pages.cr9.reader.ui.theme.NineCrTheme
import org.json.JSONObject

private const val NINECR_URL = "https://9cr.pages.dev/"
private const val NINECR_HOST = "9cr.pages.dev"
private const val NINECR_ORIGIN = "https://9cr.pages.dev"

class MainActivity : ComponentActivity() {
    private lateinit var webView: WebView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, true)
        window.statusBarColor = AndroidColor.WHITE
        window.navigationBarColor = AndroidColor.WHITE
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

        installOriginRestrictedBridge()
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

    private fun installOriginRestrictedBridge() {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            // The website retains its normal Material 3 fallback if this WebView provider
            // does not support origin-restricted messaging.
            return
        }

        WebViewCompat.addWebMessageListener(
            webView,
            "Android9cr",
            setOf(NINECR_ORIGIN),
            WebViewCompat.WebMessageListener { _, message: WebMessageCompat, sourceOrigin: Uri, isMainFrame: Boolean, replyProxy: JavaScriptReplyProxy ->
                // The origin allow-list is enforced by WebView; require the top-level frame too.
                if (isMainFrame && sourceOrigin.scheme == "https" && sourceOrigin.host == NINECR_HOST) {
                    handleBridgeMessage(message.data, replyProxy)
                }
            }
        )
    }

    private fun handleBridgeMessage(rawMessage: String, replyProxy: JavaScriptReplyProxy) {
        val request = try {
            JSONObject(rawMessage)
        } catch (_: Exception) {
            return
        }

        when (request.optString("type")) {
            "getMaterialYouPalette" -> {
                val darkMode = request.optBoolean("darkMode")
                val response = JSONObject()
                    .put("type", "materialYouPalette")
                    .put("requestId", request.optString("requestId"))
                    .put("darkMode", darkMode)
                    .put("palette", createMaterialYouPalette(darkMode))
                replyProxy.postMessage(response.toString())
            }

            "setSystemBarColors" -> {
                val surface = request.optString("surfaceHex")
                val useLightIcons = request.optBoolean("useLightIcons")
                if (surface.matches(Regex("^#[0-9A-Fa-f]{6}$"))) {
                    runOnUiThread { applySystemBarColors(surface, useLightIcons) }
                }
            }
        }
    }

    private fun createMaterialYouPalette(darkMode: Boolean): JSONObject {
        val palette = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            if (darkMode) dynamicDarkColorScheme(this)
            else dynamicLightColorScheme(this)
        } else null

        val result = JSONObject()
        if (palette != null) {
            result.put("primary", palette.primary.toHex())
            result.put("onPrimary", palette.onPrimary.toHex())
            result.put("primaryContainer", palette.primaryContainer.toHex())
            result.put("onPrimaryContainer", palette.onPrimaryContainer.toHex())
            result.put("secondary", palette.secondary.toHex())
            result.put("onSecondary", palette.onSecondary.toHex())
            result.put("secondaryContainer", palette.secondaryContainer.toHex())
            result.put("onSecondaryContainer", palette.onSecondaryContainer.toHex())
            result.put("tertiary", palette.tertiary.toHex())
            result.put("onTertiary", palette.onTertiary.toHex())
            result.put("tertiaryContainer", palette.tertiaryContainer.toHex())
            result.put("onTertiaryContainer", palette.onTertiaryContainer.toHex())
            result.put("background", palette.background.toHex())
            result.put("onBackground", palette.onBackground.toHex())
            result.put("surface", palette.surface.toHex())
            result.put("onSurface", palette.onSurface.toHex())
            result.put("surfaceVariant", palette.surfaceVariant.toHex())
            result.put("onSurfaceVariant", palette.onSurfaceVariant.toHex())
            result.put("surfaceContainerLowest", palette.surfaceContainerLowest.toHex())
            result.put("surfaceContainerLow", palette.surfaceContainerLow.toHex())
            result.put("surfaceContainer", palette.surfaceContainer.toHex())
            result.put("surfaceContainerHigh", palette.surfaceContainerHigh.toHex())
            result.put("surfaceContainerHighest", palette.surfaceContainerHighest.toHex())
            result.put("surfaceBright", palette.surfaceBright.toHex())
            result.put("surfaceDim", palette.surfaceDim.toHex())
            result.put("surfaceTint", palette.surfaceTint.toHex())
            result.put("inverseSurface", palette.inverseSurface.toHex())
            result.put("inverseOnSurface", palette.inverseOnSurface.toHex())
            result.put("inversePrimary", palette.inversePrimary.toHex())
            result.put("outline", palette.outline.toHex())
            result.put("outlineVariant", palette.outlineVariant.toHex())
            result.put("error", palette.error.toHex())
            result.put("errorContainer", palette.errorContainer.toHex())
            result.put("onError", palette.onError.toHex())
            result.put("onErrorContainer", palette.onErrorContainer.toHex())
            result.put("scrim", palette.scrim.toHex())
            result.put("source", "android-wallpaper-dynamic")
        } else {
            val surface = if (darkMode) "#141218" else "#FFFBFE"
            val onSurface = if (darkMode) "#E6E0E9" else "#1D1B20"
            val surfaceVariant = if (darkMode) "#49454F" else "#E7E0EC"
            val onSurfaceVariant = if (darkMode) "#CAC4D0" else "#49454F"
            result.put("primary", if (darkMode) "#D0BCFF" else "#6750A4")
            result.put("onPrimary", if (darkMode) "#381E72" else "#FFFFFF")
            result.put("primaryContainer", if (darkMode) "#4F378B" else "#EADDFF")
            result.put("onPrimaryContainer", if (darkMode) "#EADDFF" else "#21005D")
            result.put("secondary", if (darkMode) "#CCC2DC" else "#625B71")
            result.put("onSecondary", if (darkMode) "#332D41" else "#FFFFFF")
            result.put("secondaryContainer", if (darkMode) "#4A4458" else "#E8DEF8")
            result.put("onSecondaryContainer", if (darkMode) "#E8DEF8" else "#1D192B")
            result.put("tertiary", if (darkMode) "#EFB8C8" else "#7D5260")
            result.put("onTertiary", if (darkMode) "#492532" else "#FFFFFF")
            result.put("tertiaryContainer", if (darkMode) "#633B48" else "#FFD8E4")
            result.put("onTertiaryContainer", if (darkMode) "#FFD8E4" else "#31111D")
            result.put("background", surface)
            result.put("onBackground", onSurface)
            result.put("surface", surface)
            result.put("onSurface", onSurface)
            result.put("surfaceVariant", surfaceVariant)
            result.put("onSurfaceVariant", onSurfaceVariant)
            result.put("surfaceContainerLowest", if (darkMode) "#0F0D13" else "#FFFFFF")
            result.put("surfaceContainerLow", if (darkMode) "#1D1B20" else "#F7F2FA")
            result.put("surfaceContainer", if (darkMode) "#211F26" else "#F3EDF7")
            result.put("surfaceContainerHigh", if (darkMode) "#2B2930" else "#ECE6F0")
            result.put("surfaceContainerHighest", if (darkMode) "#36343B" else "#E6E0E9")
            result.put("surfaceBright", if (darkMode) "#3B383F" else "#FFFBFE")
            result.put("surfaceDim", if (darkMode) "#141218" else "#DED8E1")
            result.put("surfaceTint", if (darkMode) "#D0BCFF" else "#6750A4")
            result.put("inverseSurface", if (darkMode) "#E6E0E9" else "#313033")
            result.put("inverseOnSurface", if (darkMode) "#322F35" else "#F4EFF7")
            result.put("inversePrimary", if (darkMode) "#6750A4" else "#D0BCFF")
            result.put("outline", if (darkMode) "#938F99" else "#79747E")
            result.put("outlineVariant", if (darkMode) "#49454F" else "#CAC4D0")
            result.put("error", if (darkMode) "#F2B8B5" else "#B3261E")
            result.put("errorContainer", if (darkMode) "#8C1D18" else "#F9DEDC")
            result.put("onError", if (darkMode) "#601410" else "#FFFFFF")
            result.put("onErrorContainer", if (darkMode) "#F9DEDC" else "#410E0B")
            result.put("scrim", "#000000")
            result.put("source", "material3-fallback")
        }
        return result
    }

    private fun applySystemBarColors(surfaceHex: String, useLightIcons: Boolean) {
        val color = AndroidColor.parseColor(surfaceHex)
        window.statusBarColor = color
        window.navigationBarColor = color
        WindowInsetsControllerCompat(window, window.decorView).apply {
            isAppearanceLightStatusBars = useLightIcons
            isAppearanceLightNavigationBars = useLightIcons
        }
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
            if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
                WebViewCompat.removeWebMessageListener(webView, "Android9cr")
            }
            webView.stopLoading()
            webView.destroy()
        }
        super.onDestroy()
    }
}

private fun androidx.compose.ui.graphics.Color.toHex(): String =
    String.format("#%06X", 0xFFFFFF and toArgb())
