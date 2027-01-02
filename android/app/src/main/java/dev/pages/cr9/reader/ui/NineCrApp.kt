package dev.pages.cr9.reader.ui

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.LibraryBooks
import androidx.compose.material.icons.outlined.MenuBook
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.ArrowBack
import androidx.compose.material.icons.outlined.ArrowForward
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.platform.LocalContext
import dev.pages.cr9.reader.data.EpubBook
import dev.pages.cr9.reader.data.EpubRepository
import dev.pages.cr9.reader.ui.theme.NineCrTheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

private enum class Destination(val label: String) {
    Home("Home"), Library("Library"), Settings("Settings")
}

@Composable
fun NineCrApp() {
    val context = LocalContext.current
    val preferences = remember { context.getSharedPreferences("ninecr_preferences", 0) }
    var materialYou by remember { mutableStateOf(preferences.getBoolean("material_you", true)) }
    val books = remember { mutableStateListOf<EpubBook>() }
    var destination by rememberSaveable { mutableStateOf(Destination.Home) }
    var activeBook by remember { mutableStateOf<EpubBook?>(null) }
    var activeChapter by rememberSaveable { mutableIntStateOf(0) }
    var importing by remember { mutableStateOf(false) }
    val snackbar = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        val saved = withContext(Dispatchers.IO) { EpubRepository.loadLibrary(context) }
        books.clear()
        books.addAll(saved)
    }

    val importBook = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        if (uri != null) {
            importing = true
            scope.launch {
                runCatching { withContext(Dispatchers.IO) { EpubRepository.import(context, uri) } }
                    .onSuccess { book ->
                        books.removeAll { it.id == book.id }
                        books.add(book)
                        destination = Destination.Library
                        snackbar.showSnackbar("${book.title} added to your library")
                    }
                    .onFailure { error ->
                        snackbar.showSnackbar(error.message ?: "Couldn't import this EPUB.")
                    }
                importing = false
            }
        }
    }

    NineCrTheme(dynamicColor = materialYou) {
        Scaffold(
            containerColor = MaterialTheme.colorScheme.background,
            snackbarHost = { SnackbarHost(snackbar) },
            bottomBar = {
                if (activeBook == null) {
                    NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                        Destination.entries.forEach { item ->
                            val icon = when (item) {
                                Destination.Home -> Icons.Outlined.Home
                                Destination.Library -> Icons.Outlined.LibraryBooks
                                Destination.Settings -> Icons.Outlined.Settings
                            }
                            NavigationBarItem(
                                selected = destination == item,
                                onClick = { destination = item },
                                icon = { Icon(icon, contentDescription = item.label) },
                                label = { Text(item.label) }
                            )
                        }
                    }
                }
            }
        ) { insets ->
            AnimatedContent(
                targetState = activeBook,
                modifier = Modifier.padding(insets),
                transitionSpec = { fadeIn() togetherWith fadeOut() },
                label = "9cr-screen"
            ) { book ->
                if (book != null) {
                    ReaderScreen(
                        book = book,
                        chapterIndex = activeChapter,
                        onBack = { activeBook = null },
                        onChapterChange = { activeChapter = it.coerceIn(0, book.chapters.lastIndex) }
                    )
                } else {
                    when (destination) {
                        Destination.Home -> HomeScreen(
                            books = books,
                            onOpenLibrary = { destination = Destination.Library },
                            onOpenBook = { activeBook = it; activeChapter = 0 },
                            onImport = { importBook.launch(arrayOf("application/epub+zip", "application/octet-stream")) },
                            importing = importing
                        )
                        Destination.Library -> LibraryScreen(
                            books = books,
                            onOpenBook = { activeBook = it; activeChapter = 0 },
                            onImport = { importBook.launch(arrayOf("application/epub+zip", "application/octet-stream")) },
                            importing = importing
                        )
                        Destination.Settings -> SettingsScreen(
                            materialYou = materialYou,
                            onMaterialYouChange = {
                                materialYou = it
                                preferences.edit().putBoolean("material_you", it).apply()
                            }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun HomeScreen(
    books: List<EpubBook>,
    onOpenLibrary: () -> Unit,
    onOpenBook: (EpubBook) -> Unit,
    onImport: () -> Unit,
    importing: Boolean
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 22.dp, vertical = 26.dp),
        verticalArrangement = Arrangement.spacedBy(22.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                Text("9cr", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold,
                    letterSpacing = 2.sp)
                Text("A little space to slow down.", color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(30.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerHigh)
            ) {
                Column(Modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(15.dp)) {
                    Surface(color = MaterialTheme.colorScheme.secondaryContainer, shape = CircleShape) {
                        Icon(Icons.Outlined.MenuBook, null, Modifier.padding(11.dp).size(23.dp),
                            tint = MaterialTheme.colorScheme.onSecondaryContainer)
                    }
                    Text("YOUR OWN READING RITUAL", style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.primary, letterSpacing = 1.5.sp)
                    Text("A quieter place\nto read.", style = MaterialTheme.typography.headlineLarge,
                        lineHeight = 39.sp, fontWeight = FontWeight.Medium)
                    Text("Bring your books together, find your rhythm, and return whenever you need a little quiet.",
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        style = MaterialTheme.typography.bodyLarge)
                    Button(onClick = onImport, enabled = !importing) {
                        if (importing) CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp)
                        else Icon(Icons.Outlined.Add, null)
                        Spacer(Modifier.width(8.dp))
                        Text(if (importing) "Importing…" else "Add your first book")
                    }
                }
            }
        }
        item {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Text("Recently added", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold)
                Spacer(Modifier.weight(1f))
                TextButton(onClick = onOpenLibrary) { Text("View library") }
            }
        }
        if (books.isEmpty()) {
            item {
                EmptyLibraryCard(
                    title = "Your next chapter starts here",
                    detail = "Import an EPUB from your device. Your books stay on this device."
                )
            }
        } else {
            items(books.take(3), key = { it.id }) { book -> BookRow(book, onClick = { onOpenBook(book) }) }
        }
        item {
            Text("Made for unhurried reading.", color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.labelMedium)
        }
    }
}

@Composable
private fun LibraryScreen(
    books: List<EpubBook>,
    onOpenBook: (EpubBook) -> Unit,
    onImport: () -> Unit,
    importing: Boolean
) {
    Column(Modifier.fillMaxSize().padding(horizontal = 22.dp).padding(top = 28.dp)) {
        Text("Your library", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.SemiBold)
        Text("Everything you choose to keep close.", color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(top = 5.dp, bottom = 20.dp))
        Button(onClick = onImport, enabled = !importing, modifier = Modifier.fillMaxWidth()) {
            Icon(Icons.Outlined.Add, null)
            Spacer(Modifier.width(8.dp))
            Text(if (importing) "Importing…" else "Import an EPUB")
        }
        Spacer(Modifier.height(18.dp))
        if (books.isEmpty()) {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                EmptyLibraryCard(
                    title = "Your library is waiting",
                    detail = "Choose an EPUB file to add your first book. Imported books are stored privately in 9cr."
                )
            }
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                items(books, key = { it.id }) { book -> BookRow(book, onClick = { onOpenBook(book) }) }
            }
        }
    }
}

@Composable
private fun EmptyLibraryCard(title: String, detail: String) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(26.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer)
    ) {
        Column(Modifier.fillMaxWidth().padding(25.dp), horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(11.dp)) {
            Icon(Icons.Outlined.BookmarkBorder, null, Modifier.size(34.dp),
                tint = MaterialTheme.colorScheme.primary)
            Text(title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold)
            Text(detail, color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodyMedium)
        }
    }
}

@Composable
private fun BookRow(book: EpubBook, onClick: () -> Unit) {
    Card(onClick = onClick, modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
        shape = RoundedCornerShape(20.dp)) {
        Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier.size(width = 54.dp, height = 70.dp).clip(RoundedCornerShape(10.dp))
                    .background(MaterialTheme.colorScheme.secondaryContainer),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Outlined.MenuBook, null, tint = MaterialTheme.colorScheme.onSecondaryContainer)
            }
            Spacer(Modifier.width(15.dp))
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(book.title, fontWeight = FontWeight.SemiBold, maxLines = 2, overflow = TextOverflow.Ellipsis)
                Text(book.author, style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1)
                Text("${book.chapters.size} chapters", style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.primary)
            }
            Icon(Icons.Outlined.ArrowForward, null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun SettingsScreen(materialYou: Boolean, onMaterialYouChange: (Boolean) -> Unit) {
    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 22.dp)
            .padding(top = 30.dp, bottom = 32.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        Text("Settings", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.SemiBold)
        Text("Make your reading space feel like yours.", color = MaterialTheme.colorScheme.onSurfaceVariant)
        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
            shape = RoundedCornerShape(22.dp)) {
            Row(Modifier.fillMaxWidth().padding(18.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                    Text("Material You", fontWeight = FontWeight.SemiBold)
                    Text("Use colours from your Android wallpaper on supported devices.",
                        style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                Switch(checked = materialYou, onCheckedChange = onMaterialYouChange)
            }
        }
        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
        Text("YOUR BOOKS", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary,
            letterSpacing = 1.2.sp)
        Text("Imported EPUB files are stored inside the app. They are not uploaded to a server.",
            color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodyMedium)
        Spacer(Modifier.height(8.dp))
        Text("9cr · Native Android", style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun ReaderScreen(
    book: EpubBook,
    chapterIndex: Int,
    onBack: () -> Unit,
    onChapterChange: (Int) -> Unit
) {
    val chapter = book.chapters[chapterIndex]
    Column(Modifier.fillMaxSize()) {
        Row(
            Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            androidx.compose.material3.IconButton(onClick = onBack) {
                Icon(Icons.Outlined.ArrowBack, contentDescription = "Back to library")
            }
            Column(Modifier.weight(1f)) {
                Text(book.title, maxLines = 1, overflow = TextOverflow.Ellipsis,
                    fontWeight = FontWeight.SemiBold)
                Text(book.author, style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Text("${chapterIndex + 1} / ${book.chapters.size}",
                style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
        Column(
            Modifier.weight(1f).verticalScroll(rememberScrollState())
                .padding(horizontal = 26.dp, vertical = 30.dp)
        ) {
            Text(chapter.title.ifBlank { "Chapter ${chapterIndex + 1}" },
                style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(24.dp))
            Text(chapter.text, style = MaterialTheme.typography.bodyLarge,
                lineHeight = 31.sp, letterSpacing = 0.15.sp)
        }
        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
        Row(
            Modifier.fillMaxWidth().padding(horizontal = 18.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            FilledTonalButton(onClick = { onChapterChange(chapterIndex - 1) }, enabled = chapterIndex > 0) {
                Text("Previous")
            }
            FilledTonalButton(
                onClick = { onChapterChange(chapterIndex + 1) },
                enabled = chapterIndex < book.chapters.lastIndex
            ) {
                Text("Next chapter")
                Spacer(Modifier.width(5.dp))
                Icon(Icons.Outlined.ArrowForward, null, Modifier.size(16.dp))
            }
        }
    }
}
