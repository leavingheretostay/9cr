// Copyright (c) 2027 9cr. All rights reserved.
// This file is part of the 9cr Android application.

package dev.pages._9cr.reader.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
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

private val NineCrLightScheme = lightColorScheme(
    primary = Color(0xFF356B63),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFC0EDE3),
    onPrimaryContainer = Color(0xFF00201B),
    secondary = Color(0xFF4B635D),
    onSecondary = Color(0xFFFFFFFF),
    background = Color(0xFFF6F8F7),
    onBackground = Color(0xFF171D1B),
    surface = Color(0xFFFFFFFF),
    onSurface = Color(0xFF171D1B),
    surfaceVariant = Color(0xFFE0E8E5),
    onSurfaceVariant = Color(0xFF414A46),
    outline = Color(0xFF707A75)
)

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
