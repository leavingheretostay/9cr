// Copyright (c) 2027 9cr. All rights reserved.
// This file is part of the 9cr Android application.

package dev.pages._9cr.reader

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoStories
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import dev.pages._9cr.reader.ui.theme.NineCrTheme

private enum class NativeSection(val label: String) {
    Home("Home"),
    Library("Library"),
    Settings("Settings")
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            NineCrTheme {
                NativeAppShell(
                    onOpenExistingExperience = {
                        startActivity(Intent(this, LegacyWebActivity::class.java))
                    }
                )
            }
        }
    }
}

@Composable
private fun NativeAppShell(onOpenExistingExperience: () -> Unit) {
    var selectedIndex by rememberSaveable { mutableIntStateOf(0) }
    val sections = NativeSection.entries

    Scaffold(
        bottomBar = {
            NavigationBar {
                sections.forEachIndexed { index, section ->
                    val icon = when (section) {
                        NativeSection.Home -> Icons.Outlined.Home
                        NativeSection.Library -> Icons.Outlined.AutoStories
                        NativeSection.Settings -> Icons.Outlined.Settings
                    }
                    NavigationBarItem(
                        selected = selectedIndex == index,
                        onClick = { selectedIndex = index },
                        icon = { androidx.compose.material3.Icon(icon, contentDescription = section.label) },
                        label = { Text(section.label) }
                    )
                }
            }
        }
    ) { contentPadding ->
        Surface(
            modifier = Modifier.fillMaxSize(),
            color = MaterialTheme.colorScheme.background
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(contentPadding)
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 22.dp, vertical = 24.dp),
                verticalArrangement = Arrangement.spacedBy(22.dp)
            ) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Column {
                        Text(
                            text = "9cr",
                            style = MaterialTheme.typography.headlineMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "A little space to stay awhile.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }

                when (sections[selectedIndex]) {
                    NativeSection.Home -> HomeSection(onOpenExistingExperience)
                    NativeSection.Library -> LibrarySection(onOpenExistingExperience)
                    NativeSection.Settings -> SettingsSection(onOpenExistingExperience)
                }

                Spacer(modifier = Modifier.height(8.dp))
            }
        }
    }
}

@Composable
private fun HomeSection(onOpenExistingExperience: () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(18.dp)) {
        Text(
            text = "Your world, finding its way home.",
            style = MaterialTheme.typography.headlineLarge,
            fontWeight = FontWeight.SemiBold
        )
        Text(
            text = "9cr is becoming a native Android experience. Your familiar reading and creative spaces remain available while each part is rebuilt for Android.",
            style = MaterialTheme.typography.bodyLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        NativeFeatureCard(
            title = "A calmer way to read",
            description = "The native bookshelf and EPUB reader are the first major experiences being brought across."
        )
        NativeFeatureCard(
            title = "Made to feel like 9cr",
            description = "A considered interface, personal appearance controls and thoughtful motion are being built into the app."
        )
        Button(onClick = onOpenExistingExperience, modifier = Modifier.fillMaxWidth()) {
            Text("Open the current 9cr experience")
        }
        Text(
            text = "This is the native foundation. Features will move here as their Android versions are completed and tested.",
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
private fun LibrarySection(onOpenExistingExperience: () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Text("Your library", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.SemiBold)
        NativeFeatureCard(
            title = "The native bookshelf is being prepared",
            description = "Book import, covers, reading progress and the EPUB reader will be implemented here. Your existing library remains accessible in the current experience."
        )
        Button(onClick = onOpenExistingExperience, modifier = Modifier.fillMaxWidth()) {
            Text("Open existing bookshelf")
        }
    }
}

@Composable
private fun SettingsSection(onOpenExistingExperience: () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Text("Settings", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.SemiBold)
        NativeFeatureCard(
            title = "Your app, your atmosphere",
            description = "Native appearance, theme, reader and accessibility controls will be added here as the design system is completed."
        )
        Button(onClick = onOpenExistingExperience, modifier = Modifier.fillMaxWidth()) {
            Text("Open current settings")
        }
    }
}

@Composable
private fun NativeFeatureCard(title: String, description: String) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Column(
            modifier = Modifier.padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold)
            Text(
                description,
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
