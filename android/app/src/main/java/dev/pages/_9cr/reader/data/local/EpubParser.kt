// Copyright (c) 2027 9cr. All rights reserved.
// This file is part of the 9cr Android application.

package dev.pages._9cr.reader.data.local

import android.util.Xml
import dev.pages._9cr.reader.domain.model.EpubChapter
import dev.pages._9cr.reader.domain.model.EpubDocument
import org.xmlpull.v1.XmlPullParser
import java.io.File
import java.io.InputStream
import java.util.UUID
import java.util.zip.ZipFile

/**
 * Small, offline-first EPUB 2/3 reader foundation.
 * EPUB resources are resolved relative to the package document and never extracted
 * to shared storage. ZIP entry paths are treated as untrusted input.
 */
object EpubParser {
    fun parse(file: File): EpubDocument {
        require(file.isFile && file.length() > 0L) { "The selected book is empty or unavailable." }
        ZipFile(file).use { zip ->
            val container = zip.getEntry("META-INF/container.xml")
                ?: error("This file is not a valid EPUB: container.xml is missing.")
            val rootfile = zip.getInputStream(container).use(::readRootfile)
            val opfPath = safePath(rootfile)
            val opf = zip.getEntry(opfPath) ?: error("The EPUB package document is missing.")
            val packageData = zip.getInputStream(opf).use { readPackage(it) }
            val base = opfPath.substringBeforeLast('/', "")
            val chapters = packageData.spine.mapNotNull { id ->
                val item = packageData.manifest[id] ?: return@mapNotNull null
                if (item.second == "application/x-dtbncx+xml" || item.second.startsWith("image/")) return@mapNotNull null
                val path = safePath(listOf(base, item.first).filter { it.isNotBlank() }.joinToString("/"))
                val entry = zip.getEntry(path) ?: return@mapNotNull null
                val body = zip.getInputStream(entry).use(::readXhtml)
                if (body.isBlank()) null else EpubChapter(id, item.first.substringAfterLast('/').substringBeforeLast('.'), body)
            }
            require(chapters.isNotEmpty()) { "No readable chapters were found in this EPUB." }
            return EpubDocument(file.name, packageData.title.ifBlank { file.nameWithoutExtension },
                packageData.author, chapters)
        }
    }

    private data class PackageData(
        val title: String,
        val author: String,
        val manifest: Map<String, Pair<String, String>>,
        val spine: List<String>
    )

    private fun readRootfile(input: InputStream): String {
        val parser = Xml.newPullParser().apply { setInput(input, null) }
        while (parser.next() != XmlPullParser.END_DOCUMENT) {
            if (parser.eventType == XmlPullParser.START_TAG && parser.name == "rootfile") {
                return parser.getAttributeValue(null, "full-path") ?: error("EPUB package path is missing.")
            }
        }
        error("The EPUB container does not identify a package document.")
    }

    private fun readPackage(input: InputStream): PackageData {
        val parser = Xml.newPullParser().apply { setInput(input, null) }
        val manifest = linkedMapOf<String, Pair<String, String>>()
        val spine = mutableListOf<String>()
        var title = ""
        var author = ""
        var inMetadata = false
        var metadataField = ""
        var metadataText = StringBuilder()
        while (parser.next() != XmlPullParser.END_DOCUMENT) {
            when (parser.eventType) {
                XmlPullParser.START_TAG -> when (parser.name) {
                    "metadata" -> inMetadata = true
                    "title", "creator" -> if (inMetadata) {
                        metadataField = parser.name
                        metadataText = StringBuilder()
                    }
                    "item" -> {
                        val id = parser.getAttributeValue(null, "id") ?: ""
                        val href = parser.getAttributeValue(null, "href") ?: ""
                        val type = parser.getAttributeValue(null, "media-type") ?: ""
                        if (id.isNotBlank() && href.isNotBlank()) manifest[id] = href to type
                    }
                    "itemref" -> parser.getAttributeValue(null, "idref")?.let(spine::add)
                }
                XmlPullParser.TEXT -> if (inMetadata && metadataField.isNotBlank()) metadataText.append(parser.text)
                XmlPullParser.END_TAG -> when (parser.name) {
                    "title" -> if (metadataField == "title") { title = metadataText.toString().trim(); metadataField = "" }
                    "creator" -> if (metadataField == "creator") { author = metadataText.toString().trim(); metadataField = "" }
                    "metadata" -> inMetadata = false
                }
            }
        }
        return PackageData(title, author, manifest, spine)
    }

    private fun readXhtml(input: InputStream): String {
        val parser = Xml.newPullParser().apply { setInput(input, null) }
        val output = StringBuilder()
        val blockTags = setOf("p", "div", "h1", "h2", "h3", "h4", "li", "blockquote", "br", "section")
        var skipDepth = 0
        while (parser.next() != XmlPullParser.END_DOCUMENT) {
            when (parser.eventType) {
                XmlPullParser.START_TAG -> {
                    if (parser.name in setOf("script", "style", "svg", "head")) skipDepth++
                    if (skipDepth == 0 && parser.name in blockTags && output.isNotEmpty()) output.append("\n\n")
                }
                XmlPullParser.TEXT -> if (skipDepth == 0) output.append(parser.text)
                XmlPullParser.END_TAG -> {
                    if (parser.name in setOf("script", "style", "svg", "head") && skipDepth > 0) skipDepth--
                    if (skipDepth == 0 && parser.name in blockTags) output.append("\n")
                }
            }
        }
        return output.toString().replace(Regex("[\\t ]+"), " ")
            .replace(Regex(" *\\n *"), "\n").replace(Regex("\\n{3,}"), "\n\n").trim()
    }

    private fun safePath(path: String): String {
        val normalized = path.replace("\\\\", "/")
        require(!normalized.startsWith("/") && normalized.split('/').none { it == ".." }) {
            "The EPUB contains an unsafe resource path."
        }
        return normalized
    }
}
