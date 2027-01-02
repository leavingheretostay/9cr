// Copyright (c) 2027 9cr. All rights reserved.
// Native Compose port of the original Hero, Home composition and NavHost.
// Source specification: web-archived/src/routes/+page.svelte,
// components/organisms/Hero.svelte, Fragments.svelte and molecules/NavHost.svelte.

package dev.pages._9cr.reader

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Collections
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.LibraryBooks
import androidx.compose.material.icons.outlined.MusicNote
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.pages._9cr.reader.ui.theme.NineCrTheme
import dev.pages._9cr.reader.ui.theme.NineCrColors

private enum class Section(val label: String) { Home("Home"), Music("Music"), Library("Library"), Museum("Museum"), Settings("Settings") }

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { NineCrTheme(dynamicColor = false) { NineCrApp() } }
    }
}

@Composable
private fun NineCrApp() {
    var selected by rememberSaveable { mutableIntStateOf(0) }
    Scaffold(containerColor = MaterialTheme.colorScheme.background, bottomBar = {
        NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
            Section.entries.forEachIndexed { index, item ->
                val icon = when (item) {
                    Section.Home -> Icons.Outlined.Home
                    Section.Music -> Icons.Outlined.MusicNote
                    Section.Library -> Icons.Outlined.LibraryBooks
                    Section.Museum -> Icons.Outlined.Collections
                    Section.Settings -> Icons.Outlined.Settings
                }
                NavigationBarItem(selected == index, { selected = index }, icon = { Icon(icon, item.label) }, label = { Text(item.label) })
            }
        }
    }) { padding ->
        AnimatedContent(targetState = Section.entries[selected], modifier = Modifier.padding(padding), transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "9cr-navigation") { section ->
            when (section) {
                Section.Home -> Home()
                Section.Music -> SimpleOriginalSection("Music", "Deedaar", "Original component: MusicPlayer.svelte")
                Section.Library -> SimpleOriginalSection("Library", "Bookshelf", "Original component: Bookshelf.svelte")
                Section.Museum -> SimpleOriginalSection("Museum", "Museum", "Original route: /museum, including its artwork and community features.")
                Section.Settings -> SimpleOriginalSection("Settings", "Appearance", "Original component: BackgroundSettings.svelte. Its theme, Material You, accent picker, card styles and background effects are the source of truth.")
            }
        }
    }
}

@Composable
private fun Home() {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 18.dp), verticalArrangement = Arrangement.spacedBy(28.dp)) {
        Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(28.dp)).background(MaterialTheme.colorScheme.surface).padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("01 / 9cr", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, letterSpacing = 1.sp)
                Text("PERSONAL INDEX · 2026", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, letterSpacing = 1.sp)
            }
            Box(Modifier.fillMaxWidth().height(1.dp).background(MaterialTheme.colorScheme.outline))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(Modifier.size(7.dp).clip(CircleShape).background(NineCrColors.Accent))
                Text("PHYSICS · POETRY · THE WEB", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, letterSpacing = 1.sp)
            }
            Text("Nasir", style = MaterialTheme.typography.displayLarge.copy(fontSize = 76.sp, lineHeight = 78.sp, letterSpacing = (-5).sp), fontWeight = FontWeight.Bold)
            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Text("Physical science at KU.", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("Drawn to silence, poetry, atoms,", style = MaterialTheme.typography.titleMedium, color = NineCrColors.Accent)
                Text("and everything they become.", style = MaterialTheme.typography.titleMedium, color = NineCrColors.Accent)
            }
            Text("Anyway, here ↓", style = MaterialTheme.typography.titleMedium, color = NineCrColors.Accent)
        }
        Text("Daily Fragments", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Medium)
        Quote("I woke up from the daydream of my twenties in a cold sweat, anxious for all the lives I hadn't lived.", "Atticus")
        Quote("The finest souls are those who gulped pain and avoided making others taste it.", "Nizariat")
        Quote("Obsession is the price I pay for my flaws.", "9cr")
        Quote("Love one another, but make not a bond of love: Let it rather be a moving sea between the shores of your souls.", "Khalil Gibran")
        Quote("Sometimes I am terrified of my intense hunger to live, because dying has always seemed like the easier option.", "Christopher Poindexter")
        Text("Music", style = MaterialTheme.typography.headlineMedium)
        Feature("Deedaar", "Original Home music player")
        Text("Recent books", style = MaterialTheme.typography.headlineMedium)
        Feature("Bookshelf", "Original Bookshelf component")
        Text("Community", style = MaterialTheme.typography.headlineMedium)
        Feature("Community preview", "Original CommunityPreview component")
        Spacer(Modifier.height(12.dp))
    }
}

@Composable
private fun Quote(text: String, author: String) {
    Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface), modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Text("“$text”", style = MaterialTheme.typography.titleMedium, lineHeight = 29.sp)
            Text("— $author", style = MaterialTheme.typography.labelMedium, color = NineCrColors.Accent)
        }
    }
}

@Composable
private fun Feature(title: String, subtitle: String) {
    Card(shape = RoundedCornerShape(20.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface), modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(title, style = MaterialTheme.typography.titleLarge)
            Text(subtitle, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun SimpleOriginalSection(title: String, feature: String, description: String) {
    Column(Modifier.fillMaxSize().padding(24.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
        Text(title, style = MaterialTheme.typography.headlineLarge)
        Feature(feature, description)
    }
}
