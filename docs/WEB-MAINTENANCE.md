# 9cr website maintenance mode

The public website is temporarily replaced by a branded maintenance response while 9cr is rebuilt around its native Android application.

## Behavior

- All browser page routes return the same standalone maintenance page with HTTP **503 Service Unavailable**.
- Responses are not cached and include a one-hour `Retry-After` hint.
- Search engines are asked not to index the temporary response.
- Existing `/api/` routes remain available for app/backend compatibility.
- SvelteKit framework assets and requests for files with extensions continue to resolve normally.
- No website source, assets, catalogue data, EPUBs, backend code or deployment configuration are deleted or moved by this change.

## Returning to the website

The maintenance response is centralized in `src/hooks.server.ts`. Remove the maintenance interception and restore the normal `resolve(event)` flow in a reviewed pull request. The existing SvelteKit routes and shared layout remain in place.

## Next stage

Build a separate, lightweight Android download landing page under `web/landing/`. Keep the complete existing website implementation intact until the native Android app has passed the agreed feature-parity checks and the legacy source can be moved as one complete, reversible archive operation.
