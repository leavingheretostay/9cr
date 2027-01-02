// Copyright (c) 2027 9cr. All rights reserved.
// Native implementation based on web-archived/src/components/organisms/BackgroundSettings.svelte
// and web-archived/src/lib/background/preferences.ts.

package dev.pages._9cr.reader.ui.screen.settings

import android.content.Context
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.FilterChip
import androidx.compose.material3.AssistChip
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

private val backgroundChoices = listOf(
    "none" to "None", "random" to "Random", "circles" to "Circles",
    "rings" to "Rings", "mesh" to "Web", "space" to "Space",
    "shapes" to "Shapes", "snow" to "Snow", "grid" to "Grid",
    "particles" to "Particles", "lava" to "Lava lamp",
    "fireworks" to "Fireworks", "winter" to "Winter",
    "halloween" to "Halloween", "matrix" to "Matrix"
)

private fun Context.nineCrPrefs() = getSharedPreferences("9cr.appearance", Context.MODE_PRIVATE)

@Composable
fun AppearanceSettings(modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val prefs = remember { context.nineCrPrefs() }
    var theme by remember { mutableStateOf(prefs.getString("theme", "system") ?: "system") }
    var style by remember { mutableStateOf(prefs.getString("color_style", "material-you") ?: "material-you") }
    var background by remember { mutableStateOf(prefs.getString("background", "random") ?: "random") }
    var interval by remember { mutableStateOf(prefs.getString("random_interval", "launch") ?: "launch") }
    var seasonal by remember { mutableStateOf(prefs.getBoolean("seasonal", true)) }
    var outlines by remember { mutableStateOf(prefs.getBoolean("outlines", false)) }
    var blur by remember { mutableStateOf(prefs.getBoolean("blur", true)) }
    var parallax by remember { mutableStateOf(prefs.getBoolean("parallax", true)) }
    var reducedMotion by remember { mutableStateOf(prefs.getBoolean("reduced_motion", false)) }
    var speed by remember { mutableStateOf(prefs.getFloat("speed", 1f)) }
    var appColors by remember { mutableStateOf(prefs.getBoolean("app_source_colors", false)) }
    var cardStyle by remember { mutableStateOf(prefs.getString("card_style", "default") ?: "default") }

    fun save(key: String, value: Any) {
        prefs.edit().apply {
            when (value) {
                is String -> putString(key, value)
                is Boolean -> putBoolean(key, value)
                is Float -> putFloat(key, value)
            }
        }.apply()
    }

    LazyColumn(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text("Appearance", style = MaterialTheme.typography.headlineMedium)
            Text("Make 9cr feel like your own space.", color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        item {
            SettingsPanel("Theme", "Choose how 9cr follows your device or stays light or dark.") {
                ChoiceRow(listOf("system" to "System", "light" to "Light", "dark" to "Dark"), theme) {
                    theme = it; save("theme", it)
                }
            }
        }
        item {
            SettingsPanel("Colour style", "Select the visual language used across the interface.") {
                ChoiceRow(listOf("morphe" to "Morphe", "material-you" to "Material You", "monochrome" to "Monochrome"), style) {
                    style = it; save("color_style", it)
                }
                ToggleRow("Use app source colours", appColors) { appColors = it; save("app_source_colors", it) }
            }
        }
        item {
            SettingsPanel("Surface details", "Tune outlines, translucency and card treatment.") {
                ToggleRow("Outlines", outlines) { outlines = it; save("outlines", it) }
                ToggleRow("Blur effects", blur) { blur = it; save("blur", it) }
                Text("Card style", style = MaterialTheme.typography.titleSmall)
                ChoiceRow(listOf("default" to "Default", "accent" to "Accent", "gradient" to "Gradient", "solid" to "Solid"), cardStyle) {
                    cardStyle = it; save("card_style", it)
                }
            }
        }
        item {
            SettingsPanel("Background", "Choose the ambient effect shown behind your 9cr experience.") {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    backgroundChoices.chunked(3).forEach { group ->
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            group.forEach { (value, label) ->
                                FilterChip(
                                    selected = background == value,
                                    onClick = { background = value; save("background", value) },
                                    label = { Text(label) }
                                )
                            }
                        }
                    }
                }
                ToggleRow("Seasonal effects", seasonal) { seasonal = it; save("seasonal", it) }
            }
        }
        item {
            SettingsPanel("Background behaviour", "Control random rotation and motion.") {
                Text("Change random background")
                ChoiceRow(listOf("launch" to "On launch", "daily" to "Daily", "threeDays" to "Every 3 days"), interval) {
                    interval = it; save("random_interval", it)
                }
                Text("Animation speed · ${(speed * 100).toInt()}%")
                Slider(value = speed, onValueChange = { speed = it; save("speed", it) }, valueRange = 0f..2f)
                ToggleRow("Parallax", parallax) { parallax = it; save("parallax", it) }
                ToggleRow("Reduce motion", reducedMotion) { reducedMotion = it; save("reduced_motion", it) }
            }
        }
        item {
            Text(
                "Selections are saved on this device. This first native appearance milestone covers the source-defined theme, colour-style, surface, background and motion controls; accent picker and cross-device sync are not yet included.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(vertical = 8.dp)
            )
        }
    }
}

@Composable
private fun SettingsPanel(title: String, description: String, content: @Composable () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Column(
            modifier = Modifier.padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text(title, style = MaterialTheme.typography.titleLarge)
            Text(description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            content()
        }
    }
}

@Composable
private fun ChoiceRow(options: List<Pair<String, String>>, selected: String, onSelect: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        options.chunked(3).forEach { group ->
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                group.forEach { (value, label) ->
                    FilterChip(selected = selected == value, onClick = { onSelect(value) }, label = { Text(label) })
                }
            }
        }
    }
}

@Composable
private fun ToggleRow(label: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(label, modifier = Modifier.weight(1f))
        Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
}
