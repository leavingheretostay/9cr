#!/usr/bin/env python3
"""Guard the intended 9cr multi-platform repository boundaries."""
from pathlib import Path
import sys
ROOT = Path(__file__).resolve().parents[1]
REQUIRED = [
    "web-archived/src/routes/+page.svelte", "web-archived/package.json",
    "android/settings.gradle.kts", "android/app/build.gradle.kts",
    "android/app/src/main/AndroidManifest.xml",
    "shared/contracts/book.schema.json",
    "shared/contracts/reading-progress.schema.json",
    "shared/design/design-tokens.json", "scripts/validate_catalog.py", "AGENTS.md",
]
missing = [path for path in REQUIRED if not (ROOT / path).is_file()]
if missing:
    print("Architecture check failed. Missing required paths:")
    for path in missing:
        print(f" - {path}")
    sys.exit(1)
print("Architecture check passed: archived web source preserved; Android, shared contracts and scripts are present.")
