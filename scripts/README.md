# Repository tooling

- `check_architecture.py` protects the web / Android / shared / scripts boundaries.
- `validate_catalog.py` checks the EPUB catalogue and verifies every referenced file exists.

The web application they validate is preserved under `web-archived/`. Both use only the Python standard library.
