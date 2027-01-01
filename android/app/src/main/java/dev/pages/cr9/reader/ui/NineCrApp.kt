package dev.pages.cr9.reader.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.animation.using
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.LibraryBooks
import androidx.compose.material.icons.outlined.MenuBook
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.pages.cr9.reader.ui.theme.NineCrColors

private enum class AppDestination(val label: String, val icon: ImageVector) {
    Home("Home", Icons.Outlined.Home),
    Library("Library", Icons.Outlined.LibraryBooks),
    Settings("Settings", Icons.Outlined.Settings)
}

@Composable
fun NineCrApp() {
    var selected by rememberSaveable { mutableStateOf(AppDestination.Home) }
    Scaffold(
        modifier = Modifier.fillMaxSize(),
        containerColor = NineCrColors.Background,
        bottomBar = {
            NavigationBar(containerColor = NineCrColors.Surface,
                contentColor = NineCrColors.TextPrimary, tonalElevation = 0.dp) {
                AppDestination.entries.forEach { destination ->
                    NavigationBarItem(
                        selected = selected == destination,
                        onClick = { selected = destination },
                        icon = { Icon(destination.icon, contentDescription = destination.label,
                            modifier = Modifier.size(22.dp)) },
                        label = { Text(destination.label) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = NineCrColors.Background,
                            selectedTextColor = NineCrColors.Accent,
                            indicatorColor = NineCrColors.Accent,
                            unselectedIconColor = NineCrColors.TextSecondary,
                            unselectedTextColor = NineCrColors.TextSecondary
                        )
                    )
                }
            }
        }
    ) { innerPadding ->
        AnimatedContent(
            targetState = selected,
            modifier = Modifier.padding(innerPadding),
            transitionSpec = {
                fadeIn(tween(180)).togetherWith(fadeOut(tween(120)))
                    .using(SizeTransform(clip = false))
            },
            label = "9cr-destination"
        ) { destination ->
            when (destination) {
                AppDestination.Home -> HomeScreen(onOpenLibrary = { selected = AppDestination.Library })
                AppDestination.Library -> LibraryScreen()
                AppDestination.Settings -> SettingsScreen()
            }
        }
    }
}

@Composable
private fun HomeScreen(onOpenLibrary: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState())
            .padding(horizontal = 22.dp).padding(top = 26.dp, bottom = 30.dp),
        verticalArrangement = Arrangement.spacedBy(26.dp)
    ) {
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween) {
            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Text("9CR", color = NineCrColors.TextPrimary, fontSize = 25.sp,
                    fontWeight = FontWeight.Bold, letterSpacing = 3.sp)
                Text("A little space to slow down.", color = NineCrColors.TextSecondary,
                    style = MaterialTheme.typography.bodySmall)
            }
            Box(modifier = Modifier.size(42.dp).clip(CircleShape).background(NineCrColors.SurfaceRaised),
                contentAlignment = Alignment.Center) {
                Icon(Icons.Outlined.MenuBook, contentDescription = null,
                    tint = NineCrColors.Accent, modifier = Modifier.size(20.dp))
            }
        }
        HeroCard(onOpenLibrary)
        Column(verticalArrangement = Arrangement.spacedBy(13.dp)) {
            SectionHeading("Your reading space", "OPEN LIBRARY", onOpenLibrary)
            FeatureRow("Continue where you left off", "Your reading progress will live here.",
                Icons.Outlined.MenuBook)
            FeatureRow("A library that travels with you",
                "Local books and offline reading are part of the plan.", Icons.Outlined.LibraryBooks)
        }
        Text("Made for unhurried reading.", color = NineCrColors.TextSecondary,
            style = MaterialTheme.typography.labelMedium, letterSpacing = 0.4.sp)
    }
}

@Composable
private fun HeroCard(onOpenLibrary: () -> Unit) {
    Box(modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(28.dp))
        .background(Brush.linearGradient(listOf(Color(0xFF243B3B),
            Color(0xFF18272C), Color(0xFF172027)))).padding(24.dp)) {
        Column(verticalArrangement = Arrangement.spacedBy(15.dp)) {
            Text("YOUR OWN READING RITUAL", color = NineCrColors.Accent,
                style = MaterialTheme.typography.labelSmall, letterSpacing = 1.8.sp,
                fontWeight = FontWeight.SemiBold)
            Text("A quieter place\nto read.", color = NineCrColors.TextPrimary,
                fontSize = 34.sp, lineHeight = 40.sp, fontWeight = FontWeight.Medium)
            Text("Bring your books together, find your rhythm, and return whenever you need a little quiet.",
                color = NineCrColors.TextSecondary, style = MaterialTheme.typography.bodyMedium,
                lineHeight = 23.sp)
            Button(onClick = onOpenLibrary, shape = RoundedCornerShape(50),
                colors = ButtonDefaults.buttonColors(containerColor = NineCrColors.Accent,
                    contentColor = NineCrColors.Background)) {
                Text("Explore your library", fontWeight = FontWeight.SemiBold)
            }
        }
    }
}

@Composable
private fun LibraryScreen() {
    Column(modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState())
        .padding(horizontal = 22.dp).padding(top = 30.dp, bottom = 28.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)) {
        Text("Library", color = NineCrColors.TextPrimary, fontSize = 30.sp,
            fontWeight = FontWeight.SemiBold)
        Text("Everything you choose to keep close.", color = NineCrColors.TextSecondary,
            style = MaterialTheme.typography.bodyMedium)
        Surface(modifier = Modifier.fillMaxWidth(), color = NineCrColors.Surface,
            shape = RoundedCornerShape(26.dp), border = BorderStroke(1.dp, NineCrColors.Outline)) {
            Column(modifier = Modifier.padding(horizontal = 24.dp, vertical = 34.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(modifier = Modifier.size(62.dp).clip(CircleShape)
                    .background(NineCrColors.SurfaceRaised), contentAlignment = Alignment.Center) {
                    Icon(Icons.Outlined.MenuBook, contentDescription = null,
                        tint = NineCrColors.Accent, modifier = Modifier.size(27.dp))
                }
                Text("Your library is waiting", color = NineCrColors.TextPrimary,
                    style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold)
                Text("The native library and book-import flow will be built here next. Your existing web library stays untouched while we bring the experience across carefully.",
                    color = NineCrColors.TextSecondary, style = MaterialTheme.typography.bodyMedium,
                    lineHeight = 22.sp)
                Text("LOCAL-FIRST · PRIVATE BY DESIGN", color = NineCrColors.Accent,
                    style = MaterialTheme.typography.labelSmall, letterSpacing = 1.1.sp)
            }
        }
    }
}

@Composable
private fun SettingsScreen() {
    Column(modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState())
        .padding(horizontal = 22.dp).padding(top = 30.dp, bottom = 28.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)) {
        Text("Settings", color = NineCrColors.TextPrimary, fontSize = 30.sp,
            fontWeight = FontWeight.SemiBold)
        Text("Make the reading space feel like yours.", color = NineCrColors.TextSecondary,
            style = MaterialTheme.typography.bodyMedium)
        FeatureRow("Appearance", "Theme and colour preferences will be shared across the app.",
            Icons.Outlined.Settings)
        FeatureRow("Reading experience", "Typography, page movement and reading comfort.",
            Icons.Outlined.MenuBook)
        FeatureRow("Privacy and storage", "Local books, backups and your data controls.",
            Icons.Outlined.LibraryBooks)
        Text("Native foundation · 0.1.0", color = NineCrColors.TextSecondary,
            style = MaterialTheme.typography.labelSmall)
    }
}

@Composable
private fun SectionHeading(title: String, action: String, onAction: () -> Unit) {
    Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween) {
        Text(title, color = NineCrColors.TextPrimary, style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.SemiBold)
        TextButton(onClick = onAction) {
            Text(action, color = NineCrColors.Accent, style = MaterialTheme.typography.labelSmall,
                letterSpacing = 0.6.sp)
        }
    }
}

@Composable
private fun FeatureRow(title: String, detail: String, icon: ImageVector) {
    Surface(modifier = Modifier.fillMaxWidth(), color = NineCrColors.Surface,
        shape = RoundedCornerShape(20.dp), border = BorderStroke(1.dp, NineCrColors.Outline)) {
        Row(modifier = Modifier.padding(17.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(modifier = Modifier.size(43.dp).clip(RoundedCornerShape(14.dp))
                .background(NineCrColors.SurfaceRaised), contentAlignment = Alignment.Center) {
                Icon(icon, contentDescription = null, tint = NineCrColors.Accent,
                    modifier = Modifier.size(21.dp))
            }
            Spacer(Modifier.width(14.dp))
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(title, color = NineCrColors.TextPrimary, fontWeight = FontWeight.Medium,
                    maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(detail, color = NineCrColors.TextSecondary,
                    style = MaterialTheme.typography.bodySmall, lineHeight = 19.sp)
            }
        }
    }
}
