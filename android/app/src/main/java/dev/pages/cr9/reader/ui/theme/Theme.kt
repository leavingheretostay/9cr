package dev.pages.cr9.reader.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.platform.LocalContext

@Composable
fun NineCrTheme(
    themeMode: String = "system",
    colorStyle: String = "9cr",
    customAccent: Color = NineCrColors.BrandAccent,
    content: @Composable () -> Unit
) {
    val context = LocalContext.current
    val darkTheme = when (themeMode) {
        "light" -> false
        "dark" -> true
        else -> isSystemInDarkTheme()
    }
    val dynamicSupported = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
    val base = when {
        colorStyle == "material-you" && dynamicSupported && darkTheme -> dynamicDarkColorScheme(context)
        colorStyle == "material-you" && dynamicSupported -> dynamicLightColorScheme(context)
        darkTheme -> darkColorScheme(
            primary = NineCrColors.DarkAccent,
            onPrimary = NineCrColors.DarkBackground,
            primaryContainer = Color(0xFF004884),
            onPrimaryContainer = Color(0xFFD4E3FF),
            secondary = Color(0xFFBCC7DB),
            onSecondary = Color(0xFF263141),
            tertiary = Color(0xFFD9BDE3),
            background = NineCrColors.DarkBackground,
            onBackground = NineCrColors.DarkTextPrimary,
            surface = NineCrColors.DarkSurface,
            onSurface = NineCrColors.DarkTextPrimary,
            surfaceVariant = NineCrColors.DarkSurfaceVariant,
            onSurfaceVariant = NineCrColors.DarkTextSecondary,
            outline = NineCrColors.DarkOutline,
            outlineVariant = NineCrColors.DarkOutlineVariant,
            error = Color(0xFFFFB4AB)
        )
        else -> lightColorScheme(
            primary = NineCrColors.LightAccent,
            onPrimary = Color.White,
            primaryContainer = Color(0xFFD4E3FF),
            onPrimaryContainer = Color(0xFF001C39),
            secondary = Color(0xFF545F71),
            onSecondary = Color.White,
            tertiary = Color(0xFF6D5677),
            background = NineCrColors.LightBackground,
            onBackground = NineCrColors.LightTextPrimary,
            surface = NineCrColors.LightSurface,
            onSurface = NineCrColors.LightTextPrimary,
            surfaceVariant = NineCrColors.LightSurfaceVariant,
            onSurfaceVariant = NineCrColors.LightTextSecondary,
            outline = NineCrColors.LightOutline,
            outlineVariant = NineCrColors.LightOutlineVariant,
            error = Color(0xFFBA1A1A)
        )
    }
    val scheme = when (colorStyle) {
        "monochrome" -> if (darkTheme) base.copy(
            primary = Color(0xFFC8CED8),
            onPrimary = Color(0xFF29313A),
            primaryContainer = Color(0xFF3E4650),
            onPrimaryContainer = Color(0xFFE3E8EF),
            secondary = Color(0xFFC4C9D8),
            tertiary = Color(0xFFC8CBD3),
            surface = Color(0xFF131418),
            background = Color(0xFF0B0C10),
            surfaceVariant = Color(0xFF444852),
            outlineVariant = Color(0xFF444852)
        ) else base.copy(
            primary = Color(0xFF565E68),
            onPrimary = Color.White,
            primaryContainer = Color(0xFFDDE3EA),
            onPrimaryContainer = Color(0xFF141B22),
            secondary = Color(0xFF5B6170),
            tertiary = Color(0xFF60616A),
            surface = Color.White,
            background = Color(0xFFF7F8FC),
            surfaceVariant = Color(0xFFE7EAF1),
            outlineVariant = Color(0xFFC5C9D2)
        )
        "9cr" -> base.copy(
            primary = customAccent,
            onPrimary = if (customAccent.luminance() > 0.5f) Color(0xFF101418) else Color.White,
            primaryContainer = customAccent.copy(alpha = 0.22f),
            onPrimaryContainer = if (darkTheme) NineCrColors.DarkTextPrimary else NineCrColors.LightTextPrimary,
            surfaceTint = customAccent
        )
        else -> base
    }
    MaterialTheme(colorScheme = scheme, content = content)
}
