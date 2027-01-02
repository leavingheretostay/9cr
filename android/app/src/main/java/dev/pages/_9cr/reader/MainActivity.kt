// Copyright (c) 2027 9cr. All rights reserved.
// This file is part of the 9cr Android application.

package dev.pages._9cr.reader

import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoStories
import androidx.compose.material.icons.outlined.Collections
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Palette
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.pages._9cr.reader.data.local.EpubParser
import dev.pages._9cr.reader.domain.model.EpubDocument
import dev.pages._9cr.reader.ui.theme.NineCrTheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

private enum class AppSection(val label: String) {
    Home("Home"), Library("Library"), Museum("Museum"), Settings("Settings")
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { NineCrTheme { NativeNineCrApp() } }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun NativeNineCrApp() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val books = remember { mutableStateListOf<File>() }
    var selectedSection by rememberSaveable { mutableStateOf(AppSection.Home.name) }
    var openedBook by remember { mutableStateOf<EpubDocument?>(null) }
    var chapterIndex by rememberSaveable { mutableIntStateOf(0) }
    var busy by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf<String?>(null) }
    var reducedMotion by rememberSaveable { mutableStateOf(false) }
    var dynamicColors by rememberSaveable { mutableStateOf(true) }

    fun refreshBooks() {
        books.clear()
        books.addAll(File(context.filesDir, "books").listFiles()?.filter { it.extension.equals("epub", true) } ?: emptyList())
    }
    LaunchedEffect(Unit) { refreshBooks() }

    val importBook = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        if (uri != null) scope.launch {
            busy = true
            message = null
            try {
                val imported = withContext(Dispatchers.IO) {
                    val directory = File(context.filesDir, "books").apply { mkdirs() }
                    val name = (context.contentResolver.query(uri, arrayOf(android.provider.OpenableColumns.DISPLAY_NAME), null, null, null)
                        ?.use { cursor -> if (cursor.moveToFirst()) cursor.getString(0) else null }
                        ?: "book-${System.currentTimeMillis()}.epub").replace(Regex("[^A-Za-z0-9._-]"), "_")
                    val target = File(directory, name.substringBeforeLast('.', name) + ".epub")
                    context.contentResolver.openInputStream(uri)?.use { input -> target.outputStream().use(input::copyTo) }
                        ?: error("Android could not open this file.")
                    EpubParser.parse(target)
                    target
                }
                refreshBooks()
                openedBook = withContext(Dispatchers.IO) { EpubParser.parse(imported) }
                chapterIndex = 0
                message = "Book added to your library."
            } catch (error: Exception) {
                message = error.message ?: "This EPUB could not be imported."
            } finally { busy = false }
        }
    }

    val section = AppSection.valueOf(selectedSection)
    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(if (openedBook == null) "9cr" else openedBook!!.title, fontWeight = FontWeight.SemiBold)
                        if (openedBook == null) Text(section.label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                },
                navigationIcon = {
                    if (openedBook != null) androidx.compose.material3.TextButton(onClick = { openedBook = null }) { Text("Back") }
                }
            )
        },
        bottomBar = {
            if (openedBook == null) NavigationBar {
                AppSection.entries.forEach { item ->
                    val icon = when (item) {
                        AppSection.Home -> Icons.Outlined.Home
                        AppSection.Library -> Icons.Outlined.AutoStories
                        AppSection.Museum -> Icons.Outlined.Collections
                        AppSection.Settings -> Icons.Outlined.Settings
                    }
                    NavigationBarItem(
                        selected = section == item,
                        onClick = { selectedSection = item.name },
                        icon = { Icon(icon, contentDescription = item.label) },
                        label = { Text(item.label) }
                    )
                }
            }
        }
    ) { padding ->
        Surface(Modifier.fillMaxSize().padding(padding), color = MaterialTheme.colorScheme.background) {
            AnimatedContent(
                targetState = openedBook,
                transitionSpec = { fadeIn() togetherWith fadeOut() },
                label = "9cr-screen"
            ) { book ->
                if (book != null) {
                    NativeReader(book, chapterIndex, onPrevious = { if (chapterIndex > 0) chapterIndex-- },
                        onNext = { if (chapterIndex < book.chapters.lastIndex) chapterIndex++ })
                } else {
                    when (section) {
                        AppSection.Home -> NativeHome(onLibrary = { selectedSection = AppSection.Library.name }, books = books.size)
                        AppSection.Library -> NativeLibrary(books, busy, message,
                            onImport = { importBook.launch(arrayOf("application/epub+zip", "application/octet-stream")) },
                            onOpen = { file -> scope.launch {
                                busy = true
                                try { openedBook = withContext(Dispatchers.IO) { EpubParser.parse(file) }; chapterIndex = 0 }
                                catch (error: Exception) { message = error.message ?: "Could not open this book." }
                                finally { busy = false }
                            } })
                        AppSection.Museum -> NativeMuseum()
                        AppSection.Settings -> NativeSettings(
                            dynamicColors = dynamicColors, reducedMotion = reducedMotion,
                            onDynamicColors = { dynamicColors = it }, onReducedMotion = { reducedMotion = it }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun NativeHome(onLibrary: () -> Unit, books: Int) {
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        item { Spacer(Modifier.height(8.dp)) }
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("A little space to stay awhile.", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.SemiBold)
                Text("Read, explore, and leave a little piece of yourself.", style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        item {
            Card(shape = RoundedCornerShape(28.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerHigh)) {
                Column(Modifier.padding(22.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("YOUR READING SPACE", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
                    Text("Pick up where you left off.", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Medium)
                    Text("$books books in your library", color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Button(onClick = onLibrary, modifier = Modifier.fillMaxWidth()) { Text("Open library") }
                }
            }
        }
        item { Text("A place for everything", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold) }
        item { FeatureCard("Library", "Bring your EPUB books together and read offline.", Icons.Outlined.AutoStories) }
        item { FeatureCard("Museum", "A space for collections, art and shared inspiration.", Icons.Outlined.Collections) }
        item { FeatureCard("Your atmosphere", "Shape the app's appearance and reading comfort in Settings.", Icons.Outlined.Palette) }
        item { Spacer(Modifier.height(20.dp)) }
    }
}

@Composable
private fun NativeLibrary(
    books: List<File>, busy: Boolean, message: String?,
    onImport: () -> Unit, onOpen: (File) -> Unit
) {
    Column(Modifier.fillMaxSize().padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Spacer(Modifier.height(4.dp))
        Text("Your bookshelf", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.SemiBold)
        Text("Books stay on this device. Import an EPUB to start reading offline.", color = MaterialTheme.colorScheme.onSurfaceVariant)
        Button(onClick = onImport, enabled = !busy, modifier = Modifier.fillMaxWidth()) {
            Text(if (busy) "Working…" else "Import an EPUB")
        }
        message?.let { Text(it, color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.bodyMedium) }
        HorizontalDivider()
        if (books.isEmpty()) {
            Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer)) {
                Column(Modifier.fillMaxWidth().padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Icons.Outlined.AutoStories, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                    Text("Your library is waiting", style = MaterialTheme.typography.titleMedium)
                    Text("Imported EPUBs will appear here.", color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                items(books, key = { it.name }) { file ->
                    Card(onClick = { onOpen(file) }, modifier = Modifier.fillMaxWidth()) {
                        Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            Icon(Icons.Outlined.AutoStories, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                            Column(Modifier.weight(1f)) {
                                Text(file.nameWithoutExtension, fontWeight = FontWeight.SemiBold)
                                Text("EPUB · ${file.length() / 1024} KB", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Text("Read", color = MaterialTheme.colorScheme.primary)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun NativeReader(book: EpubDocument, chapterIndex: Int, onPrevious: () -> Unit, onNext: () -> Unit) {
    val chapter = book.chapters[chapterIndex]
    var textScale by rememberSaveable(book.id) { mutableIntStateOf(18) }
    Column(Modifier.fillMaxSize().padding(horizontal = 22.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
            Text("CHAPTER ${chapterIndex + 1} OF ${book.chapters.size}", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
            Row(verticalAlignment = Alignment.CenterVertically) {
                androidx.compose.material3.TextButton(onClick = { textScale = (textScale - 1).coerceAtLeast(14) }) { Text("A−") }
                androidx.compose.material3.TextButton(onClick = { textScale = (textScale + 1).coerceAtMost(30) }) { Text("A+") }
            }
        }
        Text(chapter.title.replace('-', ' ').replace('_', ' '), style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold)
        HorizontalDivider()
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) {
            Text(chapter.text, style = MaterialTheme.typography.bodyLarge.copy(fontSize = textScale.sp), lineHeight = (textScale * 1.65).sp)
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            OutlinedButton(onClick = onPrevious, enabled = chapterIndex > 0) { Text("Previous") }
            Button(onClick = onNext, enabled = chapterIndex < book.chapters.lastIndex) { Text("Next chapter") }
        }
        Spacer(Modifier.height(8.dp))
    }
}

@Composable
private fun NativeMuseum() {
    LazyColumn(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item { Text("The Museum", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.SemiBold) }
        item { Text("A collection of things worth keeping.", style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant) }
        item { FeatureCard("Art & collections", "Browse the 9cr Museum space. Native collection browsing and publishing are being brought across from the original service.") }
        item { FeatureCard("Community", "The native Museum will connect to the existing moderated community backend. Sign-in and publishing will be enabled after the secure native integration is complete.") }
    }
}

@Composable
private fun NativeSettings(dynamicColors: Boolean, reducedMotion: Boolean, onDynamicColors: (Boolean) -> Unit, onReducedMotion: (Boolean) -> Unit) {
    LazyColumn(Modifier.fillMaxSize().padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item { Spacer(Modifier.height(4.dp)); Text("Settings", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.SemiBold) }
        item { Text("Appearance", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold) }
        item {
            SettingToggle("Material You colours", "Use the device wallpaper palette where supported.", dynamicColors, onDynamicColors)
        }
        item { SettingToggle("Reduce motion", "Respect a calmer, reduced-animation experience.", reducedMotion, onReducedMotion) }
        item { Text("Reading", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold) }
        item { FeatureCard("Reader comfort", "The native reader supports adjustable text size. Themes, typefaces, RTL layout, bookmarks, highlights, notes and search are part of the remaining reader migration.") }
        item { Text("About 9cr", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold) }
        item { Text("Made for the next chapter.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
    }
}

@Composable
private fun SettingToggle(title: String, description: String, checked: Boolean, onChecked: (Boolean) -> Unit) {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer)) {
        Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(title, fontWeight = FontWeight.SemiBold)
                Text(description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Switch(checked = checked, onCheckedChange = onChecked)
        }
    }
}

@Composable
private fun FeatureCard(title: String, description: String, icon: androidx.compose.ui.graphics.vector.ImageVector? = null) {
    Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer)) {
        Row(Modifier.fillMaxWidth().padding(18.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            if (icon != null) Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
            Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                Text(description, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}
