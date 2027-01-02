package dev.pages.cr9.reader

import androidx.compose.ui.graphics.Color
import dev.pages.cr9.reader.ui.theme.NineCrColors
import org.junit.Assert.assertEquals
import org.junit.Test

class DesignSystemTest {
    @Test
    fun darkCanvasAndAccentTokensRemainStable() {
        assertEquals(Color(0xFF1A1C1E), NineCrColors.DarkBackground)
        assertEquals(Color(0xFFA6D9CF), NineCrColors.BrandAccent)
    }

    @Test
    fun lightAndDarkSurfaceRolesStayDistinct() {
        assertEquals(Color(0xFFF4F3F7), NineCrColors.LightSurfaceLow)
        assertEquals(Color(0xFF1A1C1E), NineCrColors.DarkSurfaceLow)
        assertEquals(Color(0xFFDFE2EB), NineCrColors.LightSurfaceVariant)
        assertEquals(Color(0xFF43474E), NineCrColors.DarkSurfaceVariant)
    }
}
