# 9cr Reading Room

Only publish books you own or have permission to distribute, or that are public-domain/openly licensed for this use.

1. Add the PDF to `static/books/`, e.g. `the-alchemist.pdf`.
2. Optionally add a cover image, e.g. `the-alchemist-cover.jpg`.
3. Add an entry to `static/books/catalog.json`:

```json
[
  {
    "id": "the-alchemist",
    "title": "The Alchemist",
    "author": "Paulo Coelho",
    "category": "Fiction",
    "description": "A short description.",
    "file": "/books/the-alchemist.pdf",
    "cover": "/books/the-alchemist-cover.jpg",
    "pages": 208
  }
]
```

Omit `cover` or `pages` if unknown. The cover will fall back to a typographic design. Use only local paths under /books/ and unique IDs. Commit the PDF, optional cover and catalog update together. Visitors have no upload interface; the repository owner publishes through GitHub.

This is a read-first interface, not DRM. PDF files are public and can still be saved or shared. Browser PDF support varies, especially on mobile; page and zoom controls depend on the browser's PDF viewer. Do not publish copyrighted books without permission.
