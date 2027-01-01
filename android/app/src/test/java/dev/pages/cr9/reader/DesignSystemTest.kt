package dev.pages.cr9.reader

import androidx.compose.ui.graphics.Color
import dev.pages.cr9.reader.ui.theme.NineCrColors
import org.junit.Assert.assertEquals
import org.junit.Test

class DesignSystemTest {
    @Test
    fun darkCanvasAndAccentTokensRemainStable() {
        assertEquals(Color(0xFF0C1013), NineCrColors.Background)
        assertEquals(Color(0xFFA6D9CF), NineCrColors.Accent)
    }
}
