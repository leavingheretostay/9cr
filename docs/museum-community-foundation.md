# Museum community foundation

This feature adds visitor-created, multi-image Museum collections while preserving the existing static artwork gallery.

## Included foundation

- Collections, image metadata, likes, comments, and reports.
- Private `museum-images` Storage bucket (JPEG, PNG, WebP; 8 MB per image).
- Maximum 20 images per collection.
- Row Level Security: guests can read published collections and approved image metadata; only authenticated users can create collections, like, comment, report, or manage their own content.
- Image files remain private. The public image URL function issues a five-minute signed URL only when the image is approved and its collection is published.
- Image moderation runs server-side through OpenAI's `omni-moderation-latest` endpoint. Explicit sexual content is rejected; other flagged content and screening failures are held for human review. A collection is published only after every image passes.

## Required Supabase setup

1. Apply the SQL migration in `supabase/migrations`.
2. Deploy both functions in `supabase/functions`.
3. Set the Edge Function secret `OPENAI_API_KEY`. Supabase supplies `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to deployed functions.
4. Do not put the service-role key or OpenAI key in browser code.
5. Before opening uploads to the public, add an authenticated moderation-review workflow for items in `review`, plus report handling and abuse/rate-limit monitoring.

## Upload sequence for the client

1. Require an authenticated Supabase session.
2. Create a collection with status `draft`.
3. For each image, validate the file client-side for UX, then upload it to `museum-images/<user-id>/<collection-id>/<image-id>.<ext>`.
4. Insert the matching `museum_images` metadata row with status `pending`.
5. Set the collection status to `pending`, then invoke `moderate-museum-image` for each image.
6. Only render public images by calling `museum-image-url` for approved image IDs.
7. Keep a new collection unpublished until all of its images are approved. For additions to an already-published collection, only approved images become visible; a rejected or review-held addition does not take existing approved images offline.

## Moderation limits and child safety

Automated moderation is a first-pass filter, not a guarantee that every adult or explicit image will be caught. The general image moderation category `sexual` is used to reject explicit sexual content. Other flagged content is held for human review. The general moderation model's `sexual/minors` category is text-only for image inputs; this implementation must not be represented as a dedicated CSAM detector. Never submit known or suspected CSAM to the general moderation endpoint. Establish a trained, legally compliant escalation and reporting process before public launch.

## Not yet included

The Svelte Museum interface, guest sign-in prompt, share sheet, likes/comments UI, creator profile links, moderation-review dashboard, and end-to-end tests are deliberately separate from this data/security foundation. The existing static gallery remains unchanged until those parts can be connected and tested together.
