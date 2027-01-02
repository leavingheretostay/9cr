package dev.pages.cr9.reader.ui

import android.app.Activity
import android.content.Context
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.Book
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.Contrast
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.LibraryBooks
import androidx.compose.material.icons.outlined.MenuBook
import androidx.compose.material.icons.outlined.Palette
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowInsetsControllerCompat
import androidx.compose.ui.graphics.toArgb
import dev.pages.cr9.reader.ui.theme.NineCrColors
import dev.pages.cr9.reader.ui.theme.NineCrTheme

private enum class AppDestination(val label: String, val icon: androidx.compose.ui.graphics.vector.ImageVector) {
    Home("Home", Icons.Outlined.Home),
    Library("Library", Icons.Outlined.LibraryBooks),
    Settings("Settings", Icons.Outlined.Settings)
}

private data class AppearanceState(
    val themeMode: String,
    val colorStyle: String,
    val accentHex: String,
    val outlines: Boolean,
    val blur: Boolean,
    val background: String
)

@Composable
fun NineCrApp() {
    val context = LocalContext.current
    val preferences = remember {
        context.getSharedPreferences("9cr-native-preferences", Context.MODE_PRIVATE)
    }
    var selected by rememberSaveable { mutableStateOf(AppDestination.Home) }
    var themeMode by rememberSaveable { mutableStateOf(preferences.getString("themeMode", "system") ?: "system") }
    var colorStyle by rememberSaveable { mutableStateOf(preferences.getString("colorStyle", "material-you") ?: "material-you") }
    var accentHex by rememberSaveable { mutableStateOf(preferences.getString("accentHex", "#A6D9CF") ?: "#A6D9CF") }
    var outlines by rememberSaveable { mutableStateOf(preferences.getBoolean("outlines", true)) }
    var appSourceColorsEnabled by rememberSaveable { mutableStateOf(preferences.getBoolean("appSourceColorsEnabled", true)) }
    var cardColorStyle by rememberSaveable { mutableStateOf(preferences.getString("cardColorStyle", "default") ?: "default") }
    var blur by rememberSaveable { mutableStateOf(preferences.getBoolean("blur", true)) }
    var background by rememberSaveable { mutableStateOf(preferences.getString("background", "Random") ?: "Random") }
    var resolvedBackground by remember { mutableStateOf(if (background == "Random") listOf("Ambient", "Minimal").random() else background) }

    LaunchedEffect(background) {
        resolvedBackground = if (background == "Random") {
            listOf("Ambient", "Minimal").filterNot { it == resolvedBackground }.randomOrNull() ?: "Ambient"
        } else background
    }

    LaunchedEffect(themeMode, colorStyle, accentHex, outlines, appSourceColorsEnabled, cardColorStyle, blur, background) {
        preferences.edit()
            .putString("themeMode", themeMode)
            .putString("colorStyle", colorStyle)
            .putString("accentHex", accentHex)
            .putBoolean("outlines", outlines)
            .putBoolean("appSourceColorsEnabled", appSourceColorsEnabled)
            .putString("cardColorStyle", cardColorStyle)
            .putBoolean("blur", blur)
            .putString("background", background)
            .apply()
    }

    val customAccent = remember(accentHex) {
        runCatching { Color(android.graphics.Color.parseColor(accentHex)) }
            .getOrDefault(NineCrColors.BrandAccent)
    }

    NineCrTheme(themeMode = themeMode, colorStyle = colorStyle, customAccent = customAccent) {
        val scheme = MaterialTheme.colorScheme
        val view = LocalView.current
        val darkSystemBars = themeMode == "dark" ||
            (themeMode == "system" && androidx.compose.foundation.isSystemInDarkTheme())
        androidx.compose.runtime.SideEffect {
            val activity = view.context as? Activity
            activity?.window?.let { window ->
                window.statusBarColor = scheme.background.toArgb()
                window.navigationBarColor = scheme.surface.toArgb()
                WindowInsetsControllerCompat(window, window.decorView).apply {
                    isAppearanceLightStatusBars = !darkSystemBars
                    isAppearanceLightNavigationBars = !darkSystemBars
                }
            }
        }

        Scaffold(
            modifier = Modifier.fillMaxSize(),
            containerColor = scheme.background,
            bottomBar = {
                NavigationBar(
                    containerColor = scheme.surface,
                    contentColor = scheme.onSurface,
                    tonalElevation = 0.dp
                ) {
                    AppDestination.entries.forEach { destination ->
                        NavigationBarItem(
                            selected = selected == destination,
                            onClick = { selected = destination },
                            icon = {
                                Icon(
                                    destination.icon,
                                    contentDescription = destination.label,
                                    modifier = Modifier.size(22.dp)
                                )
                            },
                            label = { Text(destination.label) },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = scheme.onPrimaryContainer,
                                selectedTextColor = scheme.primary,
                                indicatorColor = scheme.primaryContainer,
                                unselectedIconColor = scheme.onSurfaceVariant,
                                unselectedTextColor = scheme.onSurfaceVariant
                            )
                        )
                    }
                }
            }
        ) { innerPadding ->
            AnimatedContent(
                targetState = selected,
                modifier = Modifier.padding(innerPadding).then(
                    if (resolvedBackground == "Ambient") {
                        Modifier.background(
                            Brush.radialGradient(
                                colors = listOf(scheme.primary.copy(alpha = 0.13f), scheme.background)
                            )
                        )
                    } else {
                        Modifier.background(scheme.background)
                    }
                ),
                transitionSpec = {
                    fadeIn(tween(220)).togetherWith(fadeOut(tween(140)))
                },
                label = "9cr-native-destination"
            ) { destination ->
                when (destination) {
                    AppDestination.Home -> HomeScreen(
                        onOpenLibrary = { selected = AppDestination.Library },
                        onOpenSettings = { selected = AppDestination.Settings },
                        cardColorStyle = cardColorStyle,
                        translucent = blur
                    )
                    AppDestination.Library -> LibraryScreen()
                    AppDestination.Settings -> SettingsScreen(
                        themeMode = themeMode,
                        onThemeMode = { themeMode = it },
                        colorStyle = colorStyle,
                        onColorStyle = { colorStyle = it },
                        accentHex = accentHex,
                        onAccent = { accentHex = it },
                        outlines = outlines,
                        onOutlines = { outlines = it },
                        appSourceColorsEnabled = appSourceColorsEnabled,
                        onAppSourceColors = { appSourceColorsEnabled = it },
                        cardColorStyle = cardColorStyle,
                        onCardColorStyle = { cardColorStyle = it },
                        blur = blur,
                        onBlur = { blur = it },
                        background = background,
                        onBackground = { background = it }
                    )
                }
            }
        }
    }
}

@Composable
private fun HomeScreen(
    onOpenLibrary: () -> Unit,
    onOpenSettings: () -> Unit,
    cardColorStyle: String,
    translucent: Boolean
) {
    val scheme = MaterialTheme.colorScheme
    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp).padding(top = 22.dp, bottom = 28.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween) {
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text("9cr", color = scheme.onBackground, fontSize = 25.sp,
                    fontWeight = FontWeight.Bold, letterSpacing = 2.2.sp)
                Text("A little space to slow down.", color = scheme.onSurfaceVariant,
                    style = MaterialTheme.typography.bodySmall)
            }
            IconButton(onClick = onOpenSettings) {
                Icon(Icons.Outlined.Settings, contentDescription = "Settings", tint = scheme.onSurfaceVariant)
            }
        }
        HomeCard(cardColorStyle, translucent) {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text("YOUR OWN READING RITUAL", color = scheme.primary,
                    style = MaterialTheme.typography.labelSmall, letterSpacing = 1.4.sp, fontWeight = FontWeight.SemiBold)
                Text("A quieter place\nto read.", color = scheme.onSurface,
                    fontSize = 34.sp, lineHeight = 39.sp, fontWeight = FontWeight.Medium)
                Text("Bring your books together, find your rhythm, and return whenever you need a little quiet.",
                    color = scheme.onSurfaceVariant, style = MaterialTheme.typography.bodyMedium, lineHeight = 23.sp)
                Button(onClick = onOpenLibrary, shape = RoundedCornerShape(50),
                    colors = ButtonDefaults.buttonColors(containerColor = scheme.primary, contentColor = scheme.onPrimary)) {
                    Text("Explore your library", fontWeight = FontWeight.SemiBold)
                }
            }
        }
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            SectionHeading("Your reading space", "OPEN LIBRARY", onOpenLibrary)
            HomeCard(cardColorStyle, translucent) {
                Column(verticalArrangement = Arrangement.spacedBy(18.dp)) {
                    FeatureRow("Continue where you left off",
                        "Your latest book and reading progress will appear here.", Icons.Outlined.MenuBook)
                    FeatureRow("A library that travels with you",
                        "Keep your reading collection organised in one calm place.", Icons.Outlined.LibraryBooks)
                }
            }
        }
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("From the Museum", color = scheme.onSurface, style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold)
            HomeCard(cardColorStyle, translucent) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Box(modifier = Modifier.size(48.dp).clip(RoundedCornerShape(16.dp)).background(scheme.primaryContainer),
                        contentAlignment = Alignment.Center) {
                        Icon(Icons.Outlined.Palette, contentDescription = null, tint = scheme.onPrimaryContainer)
                    }
                    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text("A small gallery of shared things", color = scheme.onSurface, fontWeight = FontWeight.SemiBold)
                        Text("Art, fragments and moments worth keeping.", color = scheme.onSurfaceVariant,
                            style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }
        Text("Made for unhurried reading.", color = scheme.onSurfaceVariant,
            style = MaterialTheme.typography.labelMedium, letterSpacing = 0.4.sp)
    }
}

@Composable
private fun HomeCard(cardStyle: String, translucent: Boolean, content: @Composable () -> Unit) {
    val scheme = MaterialTheme.colorScheme
    val shape = RoundedCornerShape(26.dp)
    val brush = when (cardStyle.lowercase()) {
        "accent" -> Brush.linearGradient(listOf(scheme.primaryContainer, scheme.surfaceVariant))
        "gradient" -> Brush.linearGradient(listOf(scheme.primaryContainer, scheme.tertiaryContainer))
        "solid" -> Brush.linearGradient(listOf(scheme.primary, scheme.primary))
        "glass" -> Brush.linearGradient(listOf(scheme.primary.copy(alpha = 0.18f), scheme.surface.copy(alpha = 0.72f)))
        else -> Brush.linearGradient(listOf(scheme.surfaceVariant, scheme.surface))
    }
    Surface(modifier = Modifier.fillMaxWidth(), color = Color.Transparent, shape = shape,
        border = BorderStroke(1.dp, scheme.outlineVariant.copy(alpha = if (translucent) 0.28f else 0.48f))) {
        Box(modifier = Modifier.fillMaxWidth().background(brush, shape).padding(20.dp)) { content() }
    }
}
@Composable
private fun LibraryScreen() {
    val scheme = MaterialTheme.colorScheme
    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState())
            .padding(horizontal = 22.dp).padding(top = 30.dp, bottom = 28.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        Text("Library", color = scheme.onBackground, fontSize = 30.sp, fontWeight = FontWeight.SemiBold)
        Text("Everything you choose to keep close.", color = scheme.onSurfaceVariant,
            style = MaterialTheme.typography.bodyMedium)
        Surface(
            modifier = Modifier.fillMaxWidth(),
            color = scheme.surfaceVariant,
            shape = RoundedCornerShape(26.dp),
            border = BorderStroke(1.dp, scheme.outlineVariant.copy(alpha = 0.55f))
        ) {
            Column(
                modifier = Modifier.padding(horizontal = 24.dp, vertical = 36.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Box(
                    modifier = Modifier.size(62.dp).clip(CircleShape).background(scheme.primaryContainer),
                    contentAlignment = Alignment.Center
                ) { Icon(Icons.Outlined.Book, contentDescription = null,
                    tint = scheme.onPrimaryContainer, modifier = Modifier.size(27.dp)) }
                Text("Your library is waiting", color = scheme.onSurface,
                    style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold)
                Text(
                    "The native book-import and reading flow is being built separately from the website. Your existing web library remains available at 9cr.pages.dev.",
                    color = scheme.onSurfaceVariant, style = MaterialTheme.typography.bodyMedium,
                    lineHeight = 22.sp
                )
                Text("LOCAL-FIRST · PRIVATE BY DESIGN", color = scheme.primary,
                    style = MaterialTheme.typography.labelSmall, letterSpacing = 1.1.sp)
            }
        }
    }
}

@Composable
private fun SettingsScreen(
    themeMode: String,
    onThemeMode: (String) -> Unit,
    colorStyle: String,
    onColorStyle: (String) -> Unit,
    accentHex: String,
    onAccent: (String) -> Unit,
    outlines: Boolean,
    onOutlines: (Boolean) -> Unit,
    appSourceColorsEnabled: Boolean,
    onAppSourceColors: (Boolean) -> Unit,
    cardColorStyle: String,
    onCardColorStyle: (String) -> Unit,
    blur: Boolean,
    onBlur: (Boolean) -> Unit,
    background: String,
    onBackground: (String) -> Unit
) {
    val scheme = MaterialTheme.colorScheme
    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp).padding(top = 28.dp, bottom = 30.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text("Settings", color = scheme.onBackground, fontSize = 30.sp,
                fontWeight = FontWeight.SemiBold)
            Text("Make your reading space feel like yours.", color = scheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodyMedium)
        }
        SettingsGroup("Theme mode", "Choose how 9cr follows your device.", outlines, blur) {
            OptionRow(listOf("System", "Light", "Dark"), themeMode.replaceFirstChar { it.uppercase() }) {
                onThemeMode(it.lowercase())
            }
        }
        SettingsGroup("Colour style", "Use 9cr colours, your wallpaper palette, or a neutral interface.", outlines, blur) {
            OptionRow(listOf("9cr", "Material You", "Monochrome"), when (colorStyle) {
                "material-you" -> "Material You"
                "monochrome" -> "Monochrome"
                else -> "9cr"
            }) {
                onColorStyle(when (it) {
                    "Material You" -> "material-you"
                    "Monochrome" -> "monochrome"
                    else -> "9cr"
                })
            }
            Text("Card appearance", color = scheme.onSurface, style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.SemiBold)
            OptionRow(listOf("Soft", "Tinted", "Gradient", "Glossy"),
                when (cardColorStyle) {
                    "accent" -> "Tinted"
                    "gradient" -> "Gradient"
                    "glass" -> "Glossy"
                    else -> "Soft"
                }) {
                onCardColorStyle(when (it) {
                    "Tinted" -> "accent"
                    "Gradient" -> "gradient"
                    "Glossy" -> "glass"
                    else -> "default"
                })
            }
            CardColorPreview(cardColorStyle, appSourceColorsEnabled)
        }
        SettingsGroup("Accent colour", "The selected colour is applied to interactive elements.", outlines, blur) {
            AccentGrid(selected = accentHex, onSelect = onAccent,
                enabled = colorStyle == "9cr")
            if (colorStyle != "9cr") {
                Text("Accent selection is available in the 9cr colour style.",
                    color = scheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall)
            }
        }
        SettingsGroup("App and source colours", "Keep each app and source recognisable across your library.", outlines, blur) {
            ToggleSetting("Use app/source colours", "Use each app's own colour instead of the 9cr accent.",
                appSourceColorsEnabled, onAppSourceColors)
        }
        SettingsGroup("Effects", "Fine-tune the visual treatment and backdrop.", outlines, blur) {
            ToggleSetting("Show outlines", "Use subtle edges to separate cards and panels.",
                outlines, onOutlines)
            SettingDivider()
            ToggleSetting("Translucent surfaces", "Let the ambient colour softly show through panels.",
                blur, onBlur)
            SettingDivider()
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Background animation", color = MaterialTheme.colorScheme.onSurface,
                    style = MaterialTheme.typography.titleSmall)
                OptionRow(listOf("Random", "Ambient", "Minimal", "Off"), background) { onBackground(it) }
            }
        }
        SettingsGroup("Reading experience", "Controls for the native reader will live here.", outlines, blur) {
            FeatureRow("Typography", "Font family, size, line spacing and margins.", Icons.Outlined.MenuBook)
            SettingDivider()
            FeatureRow("Page movement", "Scrolling, page turns and reading comfort.", Icons.Outlined.AutoAwesome)
        }
        Text("9cr · Native Android", color = scheme.onSurfaceVariant,
            style = MaterialTheme.typography.labelSmall)
    }
}

@Composable
private fun SettingsGroup(title: String, description: String, outlines: Boolean, translucent: Boolean, content: @Composable () -> Unit) {
    val scheme = MaterialTheme.colorScheme
    Surface(
        modifier = Modifier.fillMaxWidth(),
        color = scheme.surfaceVariant.copy(alpha = if (translucent) 0.70f else 1f),
        shape = RoundedCornerShape(24.dp),
        border = BorderStroke(
            if (outlines) 1.dp else 0.dp,
            if (outlines) scheme.outlineVariant.copy(alpha = 0.55f) else Color.Transparent
        )
    ) {
        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(13.dp)) {
            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Text(title, color = scheme.onSurface, style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold)
                Text(description, color = scheme.onSurfaceVariant,
                    style = MaterialTheme.typography.bodySmall, lineHeight = 18.sp)
            }
            content()
        }
    }
}

@Composable
private fun OptionRow(options: List<String>, selected: String, onSelected: (String) -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(7.dp)
    ) {
        options.forEach { option ->
            val isSelected = option == selected
            val scheme = MaterialTheme.colorScheme
            Surface(
                modifier = Modifier.weight(1f).height(48.dp)
                    .clip(RoundedCornerShape(15.dp))
                    .clickable { onSelected(option) },
                color = if (isSelected) scheme.primaryContainer else scheme.surface,
                shape = RoundedCornerShape(15.dp),
                border = BorderStroke(
                    if (isSelected) 1.4.dp else 1.dp,
                    if (isSelected) scheme.primary.copy(alpha = 0.72f) else scheme.outlineVariant.copy(alpha = 0.45f)
                )
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Text(option, color = if (isSelected) scheme.onPrimaryContainer else scheme.onSurfaceVariant,
                        style = MaterialTheme.typography.labelMedium, fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Medium,
                        maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
            }
        }
    }
}

@Composable
private fun AccentGrid(selected: String, onSelect: (String) -> Unit, enabled: Boolean) {
    val scheme = MaterialTheme.colorScheme
    val colors = listOf(
        "#A6D9CF", "#8AB4F8", "#B39DDB", "#E6A6C7",
        "#E7B98A", "#9CCB9A", "#78C8C2", "#B0BEC5"
    )
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        colors.chunked(4).forEach { rowColors ->
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                rowColors.forEach { hex ->
                    val color = Color(android.graphics.Color.parseColor(hex))
                    val active = selected.equals(hex, ignoreCase = true)
                    Box(
                        modifier = Modifier.size(42.dp).clip(CircleShape)
                            .background(if (enabled) color else color.copy(alpha = 0.35f))
                            .clickable(enabled = enabled) { onSelect(hex) },
                        contentAlignment = Alignment.Center
                    ) {
                        if (active) Icon(Icons.Outlined.Check, contentDescription = "Selected accent",
                            tint = if (hex == "#E7B98A" || hex == "#E6A6C7") Color(0xFF252525) else Color.White)
                        if (active) Box(Modifier.matchParentSize().padding(2.dp)
                            .clip(CircleShape).background(Color.Transparent))
                    }
                }
            }
        }
        Text(if (enabled) "Selected: $selected" else "Wallpaper or monochrome colours are currently in control.",
            color = scheme.onSurfaceVariant, style = MaterialTheme.typography.labelSmall)
    }
}

@Composable
private fun CardColorPreview(cardStyle: String, appSourceColorsEnabled: Boolean) {
    val scheme = MaterialTheme.colorScheme
    val previewModifier = when (cardStyle.lowercase()) {
        "accent" -> Modifier.background(scheme.primaryContainer)
        "gradient" -> Modifier.background(
            Brush.horizontalGradient(listOf(scheme.primaryContainer, scheme.tertiaryContainer))
        )
        "solid" -> Modifier.background(scheme.primary)
        "glass" -> Modifier.background(
            Brush.linearGradient(listOf(scheme.primary.copy(alpha = 0.18f), scheme.surface.copy(alpha = 0.72f)))
        )
        else -> Modifier.background(scheme.surface)
    }
    val foreground = if (cardStyle == "solid") scheme.onPrimary else scheme.onSurface
    Row(
        modifier = Modifier.fillMaxWidth().height(76.dp)
            .clip(RoundedCornerShape(18.dp)).then(previewModifier).padding(horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Box(
            modifier = Modifier.size(42.dp).clip(RoundedCornerShape(13.dp))
                .background(if (appSourceColorsEnabled) Color(0xFFFFE3E0) else scheme.surface.copy(alpha = 0.22f)),
            contentAlignment = Alignment.Center
        ) {
            Text("▶", color = if (appSourceColorsEnabled) Color(0xFFB3261E) else foreground,
                fontSize = 17.sp, fontWeight = FontWeight.Bold)
        }
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text("YouTube", color = foreground, fontWeight = FontWeight.SemiBold)
            Text(
                if (appSourceColorsEnabled) "Original source colour" else "9cr accent colour",
                color = foreground.copy(alpha = 0.76f),
                style = MaterialTheme.typography.bodySmall
            )
        }
    }
}

@Composable
private fun ToggleSetting(title: String, description: String, checked: Boolean, onChecked: (Boolean) -> Unit) {
    val scheme = MaterialTheme.colorScheme
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, color = scheme.onSurface, style = MaterialTheme.typography.titleSmall)
            Text(description, color = scheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall)
        }
        Switch(checked = checked, onCheckedChange = onChecked)
    }
}

@Composable
private fun SettingDivider() {
    androidx.compose.material3.HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.35f))
}

@Composable
private fun SectionHeading(title: String, action: String, onAction: () -> Unit) {
    val scheme = MaterialTheme.colorScheme
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(title, color = scheme.onSurface, style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.SemiBold)
        TextButton(onClick = onAction) {
            Text(action, color = scheme.primary, style = MaterialTheme.typography.labelSmall,
                letterSpacing = 0.6.sp)
        }
    }
}

@Composable
private fun FeatureRow(title: String, detail: String, icon: androidx.compose.ui.graphics.vector.ImageVector) {
    val scheme = MaterialTheme.colorScheme
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(13.dp)
    ) {
        Box(
            modifier = Modifier.size(42.dp).clip(RoundedCornerShape(14.dp))
                .background(scheme.primaryContainer),
            contentAlignment = Alignment.Center
        ) { Icon(icon, contentDescription = null, tint = scheme.onPrimaryContainer, modifier = Modifier.size(21.dp)) }
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(title, color = scheme.onSurface, fontWeight = FontWeight.Medium,
                maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(detail, color = scheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall,
                lineHeight = 18.sp)
        }
    }
}
