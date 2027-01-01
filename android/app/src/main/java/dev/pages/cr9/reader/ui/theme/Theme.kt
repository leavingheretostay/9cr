package dev.pages.cr9.reader.ui.theme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
private val NineCrColorScheme = darkColorScheme(
    primary = NineCrColors.Accent, onPrimary = NineCrColors.Background,
    secondary = NineCrColors.AccentDeep, background = NineCrColors.Background,
    onBackground = NineCrColors.TextPrimary, surface = NineCrColors.Surface,
    onSurface = NineCrColors.TextPrimary, surfaceVariant = NineCrColors.SurfaceRaised,
    onSurfaceVariant = NineCrColors.TextSecondary, outline = NineCrColors.Outline
)
@Composable
fun NineCrTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = NineCrColorScheme, content = content)
}
