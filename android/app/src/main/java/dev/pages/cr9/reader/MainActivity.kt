package dev.pages.cr9.reader

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.core.view.WindowCompat
import dev.pages.cr9.reader.ui.NineCrApp

/**
 * Native Compose entry point. The Android application owns its UI and navigation;
 * the website remains a separate SvelteKit experience.
 */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, true)
        setContent {
            NineCrApp()
        }
    }
}
