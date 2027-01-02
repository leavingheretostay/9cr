package dev.pages.cr9.reader.data

import android.content.Context
import android.net.Uri
import android.text.Html
import android.util.Xml
import org.xmlpull.v1.XmlPullParser
import java.io.File
import java.io.FileOutputStream
import java.util.zip.ZipFile

data class EpubBook(
    val id: String,
    val title: String,
    val author: String,
    val file: File,
    val chapters: List<EpubChapter>
)

data class EpubChapter(val title: String, val text: String)

object EpubRepository {
    private const val PREFS = "ninecr_library"
    private const val KEY_BOOKS = "book_files"

    fun import(context: Context, uri: Uri): EpubBook {
        val directory = File(context.filesDir, "books").apply { mkdirs() }
        val file = File(directory, "${System.currentTimeMillis()}.epub")
        context.contentResolver.openInputStream(uri).use { input ->
            requireNotNull(input) { "Unable to open the selected book." }
            FileOutputStream(file).use { output -> input.copyTo(output) }
        }
        return try {
            val book = parse(file)
            val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val existing = prefs.getStringSet(KEY_BOOKS, emptySet()).orEmpty().toMutableSet()
            existing.add(file.name)
            prefs.edit().putStringSet(KEY_BOOKS, existing).apply()
            book
        } catch (error: Exception) {
            file.delete()
            throw error
        }
    }

    fun loadLibrary(context: Context): List<EpubBook> {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val names = prefs.getStringSet(KEY_BOOKS, emptySet()).orEmpty()
        return names.mapNotNull { name ->
            val file = File(File(context.filesDir, "books"), name)
            if (file.isFile) runCatching { parse(file) }.getOrNull() else null
        }.sortedBy { it.title.lowercase() }
    }

    private fun parse(file: File): EpubBook {
        ZipFile(file).use { zip ->
            val container = zip.getEntry("META-INF/container.xml")
                ?: error("This file is missing its EPUB container information.")
            val containerParser = Xml.newPullParser().apply {
                setInput(zip.getInputStream(container), "UTF-8")
            }
            var opfPath: String? = null
            while (containerParser.eventType != XmlPullParser.END_DOCUMENT) {
                if (containerParser.eventType == XmlPullParser.START_TAG &&
                    containerParser.name == "rootfile") {
                    opfPath = containerParser.getAttributeValue(null, "full-path")
                    break
                }
                containerParser.next()
            }
            val packagePath = opfPath ?: error("This does not appear to be a valid EPUB.")
            val packageEntry = zip.getEntry(packagePath) ?: error("The EPUB package file is missing.")
            val parser = Xml.newPullParser().apply {
                setInput(zip.getInputStream(packageEntry), "UTF-8")
            }
            var title = file.nameWithoutExtension
            var author = "Unknown author"
            val manifest = linkedMapOf<String, String>()
            val spine = mutableListOf<String>()
            while (parser.eventType != XmlPullParser.END_DOCUMENT) {
                if (parser.eventType == XmlPullParser.START_TAG) {
                    when (parser.name.substringAfter(':')) {
                        "title" -> if (parser.next() == XmlPullParser.TEXT) {
                            title = parser.text.trim().ifBlank { title }
                        }
                        "creator" -> if (parser.next() == XmlPullParser.TEXT) {
                            author = parser.text.trim().ifBlank { author }
                        }
                        "item" -> {
                            val id = parser.getAttributeValue(null, "id")
                            val href = parser.getAttributeValue(null, "href")
                            val media = parser.getAttributeValue(null, "media-type").orEmpty()
                            if (id != null && href != null && (media.contains("xhtml") || media.contains("html"))) {
                                manifest[id] = resolvePath(packagePath, href)
                            }
                        }
                        "itemref" -> parser.getAttributeValue(null, "idref")?.let(spine::add)
                    }
                }
                parser.next()
            }
            val chapters = spine.mapNotNull { id ->
                val path = manifest[id] ?: return@mapNotNull null
                val entry = zip.getEntry(path) ?: return@mapNotNull null
                val html = zip.getInputStream(entry).bufferedReader(Charsets.UTF_8).use { it.readText() }
                val plain = Html.fromHtml(html, Html.FROM_HTML_MODE_COMPACT).toString()
                    .replace(Regex("[ \\t]+"), " ")
                    .replace(Regex("\\n{3,}"), "\\n\\n")
                    .trim()
                if (plain.isBlank()) null else EpubChapter("", plain)
            }
            require(chapters.isNotEmpty()) { "No readable chapters were found in this EPUB." }
            return EpubBook(file.name, title, author, file, chapters)
        }
    }

    private fun resolvePath(packagePath: String, href: String): String {
        val cleanHref = href.substringBefore('#').substringBefore('?')
        val parent = packagePath.substringBeforeLast('/', "")
        val parts = (if (parent.isBlank()) cleanHref else "$parent/$cleanHref")
            .split('/')
        val resolved = mutableListOf<String>()
        parts.forEach { part ->
            when (part) {
                "", "." -> Unit
                ".." -> if (resolved.isNotEmpty()) resolved.removeAt(resolved.lastIndex)
                else -> resolved.add(part)
            }
        }
        return resolved.joinToString("/")
    }
}
