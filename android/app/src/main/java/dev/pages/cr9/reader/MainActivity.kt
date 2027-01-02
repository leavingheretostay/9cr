package dev.pages.cr9.reader

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.core.view.WindowCompat
import dev.pages.cr9.reader.ui.NineCrApp
import dev.pages.cr9.reader.ui.theme.NineCrTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        setContent {
            NineCrTheme {
                NineCrApp()
            }
        }
    }
}
