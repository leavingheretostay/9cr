package dev.pages.cr9.reader.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext

private val NineCrDarkScheme = darkColorScheme(
    primary = NineCrColors.Accent,
    onPrimary = NineCrColors.Background,
    secondary = NineCrColors.AccentDeep,
    background = NineCrColors.Background,
    onBackground = NineCrColors.TextPrimary,
    surface = NineCrColors.Surface,
    onSurface = NineCrColors.TextPrimary,
    surfaceVariant = NineCrColors.SurfaceRaised,
    onSurfaceVariant = NineCrColors.TextSecondary,
    outline = NineCrColors.Outline
)

private val NineCrLightScheme = lightColorScheme()

@Composable
fun NineCrTheme(
    dynamicColor: Boolean = true,
    content: @Composable () -> Unit
) {
    val context = LocalContext.current
    val darkTheme = isSystemInDarkTheme()
    val colors = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && darkTheme ->
            dynamicDarkColorScheme(context)
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ->
            dynamicLightColorScheme(context)
        darkTheme -> NineCrDarkScheme
        else -> NineCrLightScheme
    }
    MaterialTheme(colorScheme = colors, content = content)
}
