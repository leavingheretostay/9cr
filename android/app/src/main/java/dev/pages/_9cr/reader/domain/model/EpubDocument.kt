// Copyright (c) 2027 9cr. All rights reserved.
// This file is part of the 9cr Android application.

package dev.pages._9cr.reader.domain.model

data class EpubChapter(
    val id: String,
    val title: String,
    val text: String
)

data class EpubDocument(
    val id: String,
    val title: String,
    val author: String,
    val chapters: List<EpubChapter>
)
