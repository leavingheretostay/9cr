# Shared 9CR contracts

This is the platform-neutral contract layer for the web and native Android apps.

- `contracts/book.schema.json` describes the existing web book catalogue.
- `contracts/reading-progress.schema.json` defines a portable progress record.
- `design/design-tokens.json` contains shared semantic colours and spacing.

The SvelteKit app remains at the repository root for now. This avoids moving the web app and static assets in the same change as native Android, which would create unnecessary deployment risk. The root app remains the source of truth until a separate, validated workspace migration.

Keep contracts backward-compatible. Breaking changes require a migration plan and coordinated web/Android updates. Platform-specific UI and persistence do not belong here.
