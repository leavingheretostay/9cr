#!/usr/bin/env python3
"""Validate the current web EPUB catalogue and referenced local files."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "web-archived" / "static" / "books" / "catalog.json"
SCHEMA = ROOT / "shared" / "contracts" / "book.schema.json"
REQUIRED = ("id", "title", "author", "file")
FILE_PATTERN = re.compile(r"^/books/[^/]+\.epub$")

def fail(message: str) -> None:
    print(f"Catalogue validation failed: {message}", file=sys.stderr)
    raise SystemExit(1)

def main() -> None:
    try:
        books = json.loads(CATALOG.read_text(encoding="utf-8"))
        json.loads(SCHEMA.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        fail(str(error))
    if not isinstance(books, list):
        fail("catalogue root must be an array")
    seen_ids = set()
    for index, book in enumerate(books):
        label = f"book at index {index}"
        if not isinstance(book, dict):
            fail(f"{label} must be an object")
        for field in REQUIRED:
            if not isinstance(book.get(field), str) or not book[field].strip():
                fail(f"{label} needs a non-empty string '{field}'")
        if book["id"] in seen_ids:
            fail(f"duplicate book id '{book['id']}'")
        seen_ids.add(book["id"])
        file_path = book["file"]
        if not FILE_PATTERN.fullmatch(file_path):
            fail(f"{label} has an unsupported EPUB path: {file_path}")
        local_file = ROOT / "web-archived" / "static" / file_path.lstrip("/")
        if not local_file.is_file():
            fail(f"{label} points to a missing file: {local_file.relative_to(ROOT)}")
    print(f"Catalogue validation passed: {len(books)} book(s), unique IDs and existing EPUB files.")

if __name__ == "__main__":
    main()
