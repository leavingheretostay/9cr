package dev.pages.cr9.reader
import dev.pages.cr9.reader.ui.theme.NineCrColors
import org.junit.Assert.assertEquals
import org.junit.Test
class DesignSystemTest {
    @Test fun darkCanvasAndAccentTokensRemainStable() {
        assertEquals(0xFF0C1013.toInt(), NineCrColors.Background.value.toLong().toInt())
        assertEquals(0xFFA6D9CF.toInt(), NineCrColors.Accent.value.toLong().toInt())
    }
}
