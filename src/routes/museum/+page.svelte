<script lang="ts">
    import { onMount } from 'svelte';
    import type { User } from '@supabase/supabase-js';
    import NavHost from '../../components/molecules/NavHost.svelte';
    import ArtGrid from '../../components/molecules/ArtGrid.svelte';
    import Footer from '../../components/organisms/Footer.svelte';
    import { supabase } from '../../util/supabase';
    import { buildAuthRedirectUrl, setSignIntent } from '../../util/authHelpers';

    type MuseumImage = { id: string; position: number; alt_text: string; url: string };
    type MuseumComment = { id: string; body: string; created_at: string };
    type MuseumCollection = {
        id: string; title: string; description: string; owner_id: string; created_at: string;
        images: MuseumImage[]; likeCount: number; commentCount: number; comments: MuseumComment[];
    };

    let currentUser: User | null = null;
    let collections: MuseumCollection[] = [];
    let feedLoading = true;
    let feedError = '';
    let liked: Record<string, boolean> = {};
    let activeImages: Record<string, number> = {};
    let swipeStarts: Record<string, number> = {};
    let commentDrafts: Record<string, string> = {};
    let activeComments = '';
    let authPromptOpen = false;
    let authPromptMessage = 'Sign in or create an account to take part in the Museum community.';
    let authBusy = false;
    let authError = '';
    let uploadOpen = false;
    let uploadTitle = '';
    let uploadDescription = '';
    let uploadFiles: File[] = [];
    let uploadError = '';
    let uploadMessage = '';
    let uploading = false;
    let ageConfirmed = false;
    let reportingCollection = '';

    onMount(() => {
        let alive = true;
        let unsubscribe: (() => void) | undefined;
        const initialize = async () => {
            if (!supabase) {
                feedLoading = false;
                feedError = 'Community collections will appear here once the Museum service is connected.';
                return;
            }
            const { data: sessionData } = await supabase.auth.getSession();
            if (!alive) return;
            currentUser = sessionData.session?.user ?? null;
            const { data } = supabase.auth.onAuthStateChange((_event, session) => {
                currentUser = session?.user ?? null;
                if (currentUser) authPromptOpen = false;
                window.setTimeout(() => { void loadFeed(); }, 0);
            });
            unsubscribe = () => data.subscription.unsubscribe();
            await loadFeed();
        };
        void initialize();
        return () => { alive = false; unsubscribe?.(); };
    });

    async function loadFeed() {
        if (!supabase) return;
        feedLoading = true;
        feedError = '';
        try {
            const { data: rows, error } = await supabase
                .from('museum_collections')
                .select('id,title,description,owner_id,created_at')
                .eq('status', 'published')
                .order('created_at', { ascending: false })
                .limit(12);
            if (error) throw error;
            const ids = (rows ?? []).map((row: any) => row.id);
            if (!ids.length) {
                collections = [];
                liked = {};
                feedLoading = false;
                return;
            }

            const [imagesResult, likesResult, commentsResult] = await Promise.all([
                supabase.from('museum_images').select('id,collection_id,position,alt_text')
                    .in('collection_id', ids).eq('moderation_status', 'approved').order('position'),
                supabase.from('museum_likes').select('collection_id').in('collection_id', ids),
                supabase.from('museum_comments').select('id,collection_id,body,created_at')
                    .in('collection_id', ids).order('created_at', { ascending: false }).limit(120)
            ]);
            if (imagesResult.error) throw imagesResult.error;
            const imagesByCollection: Record<string, any[]> = {};
            for (const image of imagesResult.data ?? []) {
                (imagesByCollection[image.collection_id] ??= []).push(image);
            }
            const likesByCollection: Record<string, number> = {};
            for (const item of likesResult.data ?? []) likesByCollection[item.collection_id] = (likesByCollection[item.collection_id] ?? 0) + 1;
            const commentsByCollection: Record<string, MuseumComment[]> = {};
            for (const item of commentsResult.data ?? []) {
                (commentsByCollection[item.collection_id] ??= []).push(item);
            }

            const nextLiked: Record<string, boolean> = {};
            if (currentUser) {
                const { data: myLikes } = await supabase.from('museum_likes')
                    .select('collection_id').eq('user_id', currentUser.id).in('collection_id', ids);
                for (const item of myLikes ?? []) nextLiked[item.collection_id] = true;
            }

            const client = supabase;
            if (!client) throw new Error('The Museum service is not connected.');
            const nextCollections: MuseumCollection[] = await Promise.all((rows ?? []).map(async (row: any) => {
                const imageRows = imagesByCollection[row.id] ?? [];
                let urls: Record<string, string> = {};
                if (imageRows.length) {
                    const { data: signedData } = await client.functions.invoke('museum-image-url', {
                        body: { imageIds: imageRows.map((image) => image.id) }
                    });
                    urls = signedData?.urls ?? {};
                }
                return {
                    ...row,
                    images: imageRows.map((image) => ({ ...image, url: urls[image.id] ?? '' })),
                    likeCount: likesByCollection[row.id] ?? 0,
                    commentCount: commentsByCollection[row.id]?.length ?? 0,
                    comments: (commentsByCollection[row.id] ?? []).slice(0, 3)
                };
            }));
            collections = nextCollections;
            liked = nextLiked;
        } catch (error) {
            feedError = error instanceof Error ? error.message : 'The Museum community could not be loaded.';
        } finally {
            feedLoading = false;
        }
    }

    function requireAccount(message: string) {
        if (currentUser) return true;
        authPromptMessage = message;
        authError = '';
        authPromptOpen = true;
        return false;
    }

    async function signInToContinue() {
        if (!supabase || authBusy) return;
        const redirectTo = buildAuthRedirectUrl();
        if (!redirectTo) {
            authError = 'Sign-in is not available right now.';
            return;
        }
        authBusy = true;
        authError = '';
        setSignIntent(false);
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo, queryParams: { prompt: 'select_account' } }
        });
        if (error) {
            authError = error.message;
            authBusy = false;
        }
    }

    function openUpload() {
        if (!requireAccount('Sign in or create an account before publishing your own Museum collection.')) return;
        uploadError = '';
        uploadMessage = '';
        uploadTitle = '';
        uploadDescription = '';
        uploadFiles = [];
        ageConfirmed = false;
        uploadOpen = true;
    }

    function selectFiles(event: Event) {
        const input = event.currentTarget as HTMLInputElement;
        const files = Array.from(input.files ?? []);
        uploadError = '';
        if (files.length > 20) {
            uploadError = 'A collection can contain up to 20 images.';
            uploadFiles = [];
            return;
        }
        const invalid = files.find((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024 || file.size === 0);
        if (invalid) {
            uploadError = 'Use JPEG, PNG or WebP images. Each image must be 8 MB or smaller.';
            uploadFiles = [];
            return;
        }
        uploadFiles = files;
    }

    async function hasValidImageSignature(file: File) {
        const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
        const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
        const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
        const webp = String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
        return file.type === 'image/jpeg' ? jpeg : file.type === 'image/png' ? png : file.type === 'image/webp' ? webp : false;
    }

    function extensionFor(type: string) {
        return type === 'image/jpeg' ? 'jpg' : type === 'image/png' ? 'png' : 'webp';
    }

    async function publishCollection() {
        if (!requireAccount('Sign in or create an account before publishing your own Museum collection.')) return;
        if (!supabase || !currentUser) return;
        const title = uploadTitle.trim();
        if (!title || title.length > 90) {
            uploadError = 'Add a title between 1 and 90 characters.';
            return;
        }
        if (!uploadFiles.length) {
            uploadError = 'Choose at least one image for your collection.';
            return;
        }
        if (!ageConfirmed) {
            uploadError = 'Please confirm that you are 18 or older and have permission to share these images.';
            return;
        }
        uploading = true;
        uploadError = '';
        uploadMessage = '';
        const uploadedPaths: string[] = [];
        let collectionId = '';
        let submittedForModeration = false;
        try {
            for (const file of uploadFiles) {
                if (!(await hasValidImageSignature(file))) throw new Error('One of the selected files is not a valid image. Please choose JPEG, PNG or WebP files.');
            }
            const { data: created, error: createError } = await supabase
                .from('museum_collections')
                .insert({ owner_id: currentUser.id, title, description: uploadDescription.trim(), status: 'draft' })
                .select('id')
                .single();
            if (createError || !created) throw createError ?? new Error('Could not create your collection.');
            collectionId = created.id;

            const imageIds: string[] = [];
            for (let index = 0; index < uploadFiles.length; index += 1) {
                const file = uploadFiles[index];
                const storagePath = currentUser.id + '/' + collectionId + '/' + crypto.randomUUID() + '.' + extensionFor(file.type);
                const { error: storageError } = await supabase.storage.from('museum-images').upload(storagePath, file, {
                    contentType: file.type,
                    upsert: false
                });
                if (storageError) throw storageError;
                uploadedPaths.push(storagePath);
                const { data: image, error: imageError } = await supabase.from('museum_images').insert({
                    collection_id: collectionId,
                    owner_id: currentUser.id,
                    storage_path: storagePath,
                    mime_type: file.type,
                    byte_size: file.size,
                    alt_text: title + ' — image ' + (index + 1),
                    position: index
                }).select('id').single();
                if (imageError || !image) throw imageError ?? new Error('Could not save image information.');
                imageIds.push(image.id);
            }

            const { error: pendingError } = await supabase.from('museum_collections')
                .update({ status: 'pending' }).eq('id', collectionId);
            if (pendingError) throw pendingError;
            submittedForModeration = true;

            let reviewNeeded = false;
            let rejected = false;
            for (const imageId of imageIds) {
                const { data, error } = await supabase.functions.invoke('moderate-museum-image', { body: { imageId } });
                if (error || data?.status === 'review') reviewNeeded = true;
                if (data?.status === 'rejected') rejected = true;
            }
            uploadOpen = false;
            uploadMessage = rejected
                ? 'The collection was not published because an image did not pass screening.'
                : reviewNeeded
                    ? 'Your collection is uploaded and awaiting review. It will stay private until approved.'
                    : 'Your collection has been submitted. It will appear here after all images are approved.';
            await loadFeed();
        } catch (error) {
            if (!submittedForModeration && collectionId) {
                if (uploadedPaths.length) await supabase.storage.from('museum-images').remove(uploadedPaths);
                await supabase.from('museum_collections').delete().eq('id', collectionId);
            }
            uploadError = error instanceof Error ? error.message : 'The collection could not be uploaded.';
        } finally {
            uploading = false;
        }
    }

    async function toggleLike(collection: MuseumCollection) {
        if (!requireAccount('Sign in or create an account to like Museum collections.')) return;
        if (!supabase || !currentUser) return;
        const wasLiked = Boolean(liked[collection.id]);
        liked = { ...liked, [collection.id]: !wasLiked };
        collection.likeCount = Math.max(0, collection.likeCount + (wasLiked ? -1 : 1));
        collections = [...collections];
        const result = wasLiked
            ? await supabase.from('museum_likes').delete().eq('collection_id', collection.id).eq('user_id', currentUser.id)
            : await supabase.from('museum_likes').insert({ collection_id: collection.id, user_id: currentUser.id });
        if (result.error) {
            liked = { ...liked, [collection.id]: wasLiked };
            collection.likeCount = Math.max(0, collection.likeCount + (wasLiked ? 1 : -1));
            collections = [...collections];
            feedError = result.error.message;
        }
    }

    async function postComment(collection: MuseumCollection) {
        if (!requireAccount('Sign in or create an account to comment on Museum collections.')) return;
        if (!supabase || !currentUser) return;
        const body = (commentDrafts[collection.id] ?? '').trim();
        if (!body) return;
        const { data, error } = await supabase.from('museum_comments')
            .insert({ collection_id: collection.id, user_id: currentUser.id, body })
            .select('id,body,created_at')
            .single();
        if (error || !data) {
            feedError = error?.message ?? 'Your comment could not be posted.';
            return;
        }
        collection.comments = [{ ...data }, ...collection.comments].slice(0, 3);
        collection.commentCount += 1;
        collections = [...collections];
        commentDrafts = { ...commentDrafts, [collection.id]: '' };
    }

    async function shareCollection(collection: MuseumCollection) {
        if (!requireAccount('Sign in or create an account before sharing a Museum collection.')) return;
        const url = 'https://9cr.pages.dev/museum?collection=' + encodeURIComponent(collection.id);
        try {
            if (navigator.share) await navigator.share({ title: collection.title + ' · 9cr Museum', text: collection.description || 'A collection from the 9cr Museum.', url });
            else {
                await navigator.clipboard.writeText(url);
                uploadMessage = 'Collection link copied.';
            }
        } catch (error) {
            if (!(error instanceof Error && error.name === 'AbortError')) feedError = 'Could not share this collection.';
        }
    }

    async function reportCollection(collection: MuseumCollection) {
        if (!requireAccount('Sign in or create an account to report a Museum collection.')) return;
        if (!supabase || !currentUser || reportingCollection) return;
        const details = window.prompt('Tell us what the Museum team should review:');
        if (!details?.trim()) return;
        reportingCollection = collection.id;
        const { error } = await supabase.from('museum_reports').insert({
            collection_id: collection.id,
            reporter_id: currentUser.id,
            reason: 'other',
            details: details.trim().slice(0, 1000)
        });
        reportingCollection = '';
        if (error) feedError = error.message;
        else uploadMessage = 'Thank you. Your report has been sent for review.';
    }

    function changeImage(collectionId: string, delta: number, length: number) {
        if (length < 2) return;
        const current = activeImages[collectionId] ?? 0;
        activeImages = { ...activeImages, [collectionId]: (current + delta + length) % length };
    }

    function startSwipe(event: PointerEvent, collectionId: string) {
        swipeStarts = { ...swipeStarts, [collectionId]: event.clientX };
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    }

    function endSwipe(event: PointerEvent, collection: MuseumCollection) {
        const start = swipeStarts[collection.id];
        if (start === undefined) return;
        const distance = event.clientX - start;
        const next = { ...swipeStarts };
        delete next[collection.id];
        swipeStarts = next;
        if (Math.abs(distance) > 45) changeImage(collection.id, distance < 0 ? 1 : -1, collection.images.length);
    }

    function formatDate(value: string) {
        return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
    }
</script>

<svelte:head>
    <title>Museum · 9cr</title>
    <meta name="description" content="A little gallery of art and collections made by the 9cr community." />
</svelte:head>

<NavHost />

<main class="museum-page">
    <header class="museum-heading">
        <div class="heading-orbit" aria-hidden="true">✳</div>
        <p class="eyebrow">A living collection</p>
        <h1>the museum<span>.</span></h1>
        <p class="intro">A place for things worth looking at twice. Wander through the gallery, then discover collections left here by the community.</p>
        <div class="heading-meta"><span>ART &amp; OBJECTS</span><i></i><span>MADE TO BE SHARED</span></div>
    </header>

    <section class="featured-section" aria-labelledby="featured-title">
        <div class="section-heading">
            <div><p class="eyebrow">01 / The original collection</p><h2 id="featured-title">From the archive</h2></div>
            <span class="section-note">15 pieces · swipe to wander</span>
        </div>
        <div class="gallery-shell"><ArtGrid /></div>
    </section>

    <section class="community-section" aria-labelledby="community-title">
        <div class="community-top">
            <div><p class="eyebrow">02 / The community archive</p><h2 id="community-title">Collected by you<span>.</span></h2><p class="community-intro">Small worlds, gathered into stacks. Every collection has its own rhythm.</p></div>
            <button class="create-button" on:click={openUpload}><span>＋</span><span>Create collection</span></button>
        </div>

        {#if uploadMessage}
            <p class="notice" role="status">{uploadMessage}</p>
        {/if}
        {#if feedError}
            <p class="feed-error" role="status">{feedError}</p>
        {/if}

        {#if feedLoading}
            <div class="empty-state"><span class="loading-mark">✳</span><p>Opening the archive…</p></div>
        {:else if collections.length === 0}
            <div class="empty-state">
                <span class="empty-symbol" aria-hidden="true">▧</span>
                <h3>The first collection is still waiting.</h3>
                <p>Be the first to leave a little world here.</p>
                <button class="text-action" on:click={openUpload}>Create the first collection <span>↗</span></button>
            </div>
        {:else}
            <div class="collection-grid">
                {#each collections as collection (collection.id)}
                    <article class="collection-card">
                        <div class="collection-card-head"><span class="collection-index">COLLECTION / {formatDate(collection.created_at)}</span><button class="more-button" aria-label="Report collection" title="Report collection" on:click={() => reportCollection(collection)}>···</button></div>
                        <div class="art-stack" role="group" aria-label={'Image stack for ' + collection.title} on:pointerdown={(event) => startSwipe(event, collection.id)} on:pointerup={(event) => endSwipe(event, collection)} on:pointercancel={() => { const next = { ...swipeStarts }; delete next[collection.id]; swipeStarts = next; }}>
                            {#each collection.images as image, index (image.id)}
                                <div class="stack-image" class:front={index === (activeImages[collection.id] ?? 0)} class:peek={index !== (activeImages[collection.id] ?? 0) && Math.abs(index - (activeImages[collection.id] ?? 0)) <= 2} style={'--distance:' + Math.abs(index - (activeImages[collection.id] ?? 0)) + ';--shift:' + (Math.abs(index - (activeImages[collection.id] ?? 0)) * 9) + 'px;--turn:' + (Math.abs(index - (activeImages[collection.id] ?? 0)) * 3) + 'deg;'}>
                                    {#if image.url}<img src={image.url} alt={image.alt_text || collection.title} draggable="false" />{:else}<div class="image-unavailable">Image unavailable</div>{/if}
                                </div>
                            {/each}
                            {#if collection.images.length > 1}
                                <button class="stack-arrow previous" aria-label="Previous image" on:click={() => changeImage(collection.id, -1, collection.images.length)}>‹</button>
                                <button class="stack-arrow next" aria-label="Next image" on:click={() => changeImage(collection.id, 1, collection.images.length)}>›</button>
                            {/if}
                            <span class="stack-count">{(activeImages[collection.id] ?? 0) + 1} / {collection.images.length}</span>
                        </div>
                        <div class="collection-copy">
                            <h3>{collection.title}</h3>
                            {#if collection.description}<p>{collection.description}</p>{/if}
                            <div class="collection-actions">
                                <button class:liked={Boolean(liked[collection.id])} aria-pressed={Boolean(liked[collection.id])} on:click={() => toggleLike(collection)}><span>{liked[collection.id] ? '♥' : '♡'}</span> {collection.likeCount}</button>
                                <button on:click={() => activeComments = activeComments === collection.id ? '' : collection.id}><span>▤</span> {collection.commentCount}</button>
                                <button on:click={() => shareCollection(collection)}><span>↗</span> Share</button>
                                <span class="image-total">{collection.images.length} images</span>
                            </div>
                            {#if activeComments === collection.id}
                                <div class="comments-panel">
                                    {#if collection.comments.length}
                                        {#each collection.comments as comment (comment.id)}<p class="community-comment">{comment.body}</p>{/each}
                                    {:else}
                                        <p class="no-comments">No comments yet. Start the conversation.</p>
                                    {/if}
                                    {#if currentUser}
                                        <form on:submit|preventDefault={() => postComment(collection)}>
                                            <input aria-label="Write a comment" placeholder="Leave a thought…" bind:value={commentDrafts[collection.id]} maxlength="1000" />
                                            <button type="submit" disabled={!commentDrafts[collection.id]?.trim()}>Post</button>
                                        </form>
                                    {:else}
                                        <button class="comment-signin" on:click={() => requireAccount('Sign in or create an account to comment on Museum collections.')}>Sign in to leave a comment</button>
                                    {/if}
                                </div>
                            {/if}
                        </div>
                    </article>
                {/each}
            </div>
        {/if}
        <div class="community-footnote"><span>✳</span><p>Collections are screened before they become public. If something feels wrong, report it so it can be reviewed.</p></div>
    </section>
</main>

<div class="museum-footer"><Footer /></div>

{#if authPromptOpen}
    <div class="modal-backdrop" role="presentation" on:click|self={() => authPromptOpen = false}>
        <section class="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button class="modal-close" aria-label="Close" on:click={() => authPromptOpen = false}>×</button>
            <span class="modal-mark">✳</span>
            <p class="eyebrow">A little pause</p>
            <h2 id="auth-title">Join the room.</h2>
            <p>{authPromptMessage}</p>
            <button class="google-button" disabled={authBusy || !supabase} on:click={signInToContinue}>{authBusy ? 'Connecting…' : 'Continue with Google ↗'}</button>
            <button class="later-button" on:click={() => authPromptOpen = false}>Maybe later</button>
            {#if authError}<p class="modal-error" role="alert">{authError}</p>{/if}
        </section>
    </div>
{/if}

{#if uploadOpen}
    <div class="modal-backdrop" role="presentation" on:click|self={() => !uploading && (uploadOpen = false)}>
        <section class="upload-modal" role="dialog" aria-modal="true" aria-labelledby="upload-title">
            <button class="modal-close" aria-label="Close" disabled={uploading} on:click={() => uploadOpen = false}>×</button>
            <p class="eyebrow">Add to the archive</p>
            <h2 id="upload-title">Make a collection<span>.</span></h2>
            <p class="upload-intro">Bring a few images together. They will sit as a layered, swipeable stack.</p>
            <label class="field-label">Collection title<input bind:value={uploadTitle} maxlength="90" placeholder="A name for this little world" /></label>
            <label class="field-label">A note <span>(optional)</span><textarea bind:value={uploadDescription} maxlength="500" rows="3" placeholder="What should people know about it?"></textarea></label>
            <label class="file-picker"><span class="file-icon">＋</span><strong>{uploadFiles.length ? uploadFiles.length + ' images selected' : 'Choose images'}</strong><small>JPEG, PNG or WebP · up to 20 images · 8 MB each</small><input type="file" accept="image/jpeg,image/png,image/webp" multiple on:change={selectFiles} /></label>
            {#if uploadFiles.length}<p class="selected-files">{uploadFiles.map((file) => file.name).join(' · ')}</p>{/if}
            <label class="age-confirmation"><input type="checkbox" bind:checked={ageConfirmed} /><span>I confirm that I am 18 or older and have permission to share these images.</span></label>
            <p class="moderation-note">Explicit sexual content is not allowed. Your collection stays private while automated screening runs; flagged images are held for review. Automated checks cannot guarantee that every harmful image will be caught.</p>
            {#if uploadError}<p class="modal-error" role="alert">{uploadError}</p>{/if}
            <button class="google-button" disabled={uploading || !uploadFiles.length || !uploadTitle.trim() || !ageConfirmed} on:click={publishCollection}>{uploading ? 'Preparing your collection…' : 'Submit collection'}</button>
            <button class="later-button" disabled={uploading} on:click={() => uploadOpen = false}>Cancel</button>
        </section>
    </div>
{/if}

<style lang="scss">
    .museum-page{position:relative;z-index:2;width:min(100% - 2rem,1080px);margin:0 auto;padding:7.5rem 0 4rem;color:var(--text-primary)}
    .museum-footer{position:relative;z-index:2}
    .museum-heading{position:relative;max-width:760px;margin:0 auto 5rem;text-align:center;padding:2.5rem 1rem 2rem}
    .heading-orbit{position:absolute;top:-.4rem;right:13%;font-size:2.5rem;color:var(--accent);opacity:.5;animation:orbit 18s linear infinite}
    .eyebrow{margin:0 0 .8rem;color:var(--accent);font-size:.68rem;letter-spacing:.19em;text-transform:uppercase;font-weight:650}
    .museum-heading h1{margin:0;font-family:var(--font-two,serif);font-size:clamp(3.5rem,10vw,7rem);font-weight:500;letter-spacing:-.075em;line-height:.98}
    .museum-heading h1 span,.community-top h2 span,.upload-modal h2 span{color:var(--accent)}
    .intro{max-width:510px;margin:1.5rem auto 1.4rem;color:var(--text-secondary);font-size:1rem;line-height:1.8}
    .heading-meta{display:flex;justify-content:center;align-items:center;gap:1rem;color:var(--text-secondary);font-size:.58rem;letter-spacing:.16em}
    .heading-meta i{width:4px;height:4px;border-radius:50%;background:var(--accent)}
    .featured-section{padding:0 0 5.5rem;border-bottom:1px solid color-mix(in srgb,var(--text-secondary) 18%,transparent)}
    .section-heading{display:flex;align-items:end;justify-content:space-between;gap:1rem;margin-bottom:1.2rem}
    .section-heading h2,.community-top h2{margin:0;font-family:var(--font-two,serif);font-size:clamp(2rem,5vw,3.2rem);font-weight:500;letter-spacing:-.055em}
    .section-note{padding-bottom:.4rem;color:var(--text-secondary);font-size:.72rem}
    .gallery-shell{padding:1.5rem 0 1rem;border:1px solid color-mix(in srgb,var(--text-secondary) 16%,transparent);border-radius:24px;background:color-mix(in srgb,var(--elevation-one) 65%,transparent);box-shadow:0 22px 65px #00000012}
    .community-section{padding:5rem 0 1rem}
    .community-top{display:flex;align-items:end;justify-content:space-between;gap:1.5rem;margin-bottom:2rem}
    .community-intro{margin:.7rem 0 0;color:var(--text-secondary);font-size:.9rem;line-height:1.7}
    .create-button{display:flex;align-items:center;gap:.65rem;flex:none;padding:.8rem 1.1rem;border:1px solid color-mix(in srgb,var(--accent) 55%,transparent);border-radius:999px;background:color-mix(in srgb,var(--accent) 10%,var(--elevation-one));color:var(--text-primary);font:inherit;font-size:.82rem;cursor:pointer;transition:transform .2s,background .2s}
    .create-button span:first-child{font-size:1.2rem;color:var(--accent)}.create-button:hover{transform:translateY(-2px);background:color-mix(in srgb,var(--accent) 17%,var(--elevation-one))}
    .collection-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.25rem}
    .collection-card{min-width:0;overflow:hidden;border:1px solid color-mix(in srgb,var(--text-secondary) 18%,transparent);border-radius:20px;background:color-mix(in srgb,var(--elevation-one) 78%,transparent);box-shadow:0 14px 40px #0000000c}
    .collection-card-head{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.1rem .5rem}
    .collection-index{font-size:.58rem;letter-spacing:.13em;color:var(--text-secondary)}
    .more-button{border:0;background:transparent;color:var(--text-secondary);font-size:1.3rem;letter-spacing:.1em;cursor:pointer}
    .art-stack{position:relative;height:300px;margin:.2rem 1rem .9rem;overflow:hidden;touch-action:pan-y;isolation:isolate;cursor:grab}
    .stack-image{position:absolute;top:8%;left:18%;width:64%;height:84%;overflow:hidden;border:1px solid #ffffff50;border-radius:13px;background:var(--elevation-two);box-shadow:0 13px 30px #0004;opacity:0;transform:translateX(28px) rotate(5deg) scale(.97);transition:transform .28s ease,opacity .28s ease}
    .stack-image.peek{opacity:.65;transform:translateX(var(--shift)) translateY(var(--shift-y)) rotate(var(--turn)) scale(.97);z-index:1}
    .stack-image.front{opacity:1;transform:translateX(0) translateY(0) rotate(0) scale(1);z-index:3}
    .stack-image img{width:100%;height:100%;object-fit:cover;user-select:none;pointer-events:none}
    .image-unavailable{display:grid;place-items:center;width:100%;height:100%;color:var(--text-secondary);font-size:.8rem}
    .stack-arrow{position:absolute;top:50%;z-index:5;display:grid;place-items:center;width:2rem;height:2rem;border:1px solid #ffffff55;border-radius:50%;background:#15151588;color:#fff;font-size:1.4rem;transform:translateY(-50%);cursor:pointer;backdrop-filter:blur(8px)}
    .stack-arrow.previous{left:.35rem}.stack-arrow.next{right:.35rem}
    .stack-count{position:absolute;right:.7rem;bottom:.55rem;z-index:6;padding:.3rem .55rem;border-radius:20px;background:#1119;color:white;font-size:.65rem;backdrop-filter:blur(8px)}
    .collection-copy{padding:.2rem 1.1rem 1rem}
    .collection-copy h3{margin:0;font-family:var(--font-two,serif);font-size:1.55rem;font-weight:500;letter-spacing:-.035em}
    .collection-copy>p{margin:.4rem 0 .9rem;color:var(--text-secondary);font-size:.83rem;line-height:1.65;white-space:pre-wrap}
    .collection-actions{display:flex;align-items:center;gap:1rem;padding-top:.8rem;border-top:1px solid color-mix(in srgb,var(--text-secondary) 16%,transparent)}
    .collection-actions button{display:flex;align-items:center;gap:.3rem;padding:0;border:0;background:transparent;color:var(--text-secondary);font:inherit;font-size:.76rem;cursor:pointer}
    .collection-actions button span{font-size:1rem;color:var(--accent)}.collection-actions button.liked{color:var(--accent)}
    .image-total{margin-left:auto;color:var(--text-secondary);font-size:.65rem}
    .comments-panel{margin-top:.9rem;padding-top:.8rem;border-top:1px solid color-mix(in srgb,var(--text-secondary) 16%,transparent)}
    .community-comment{margin:.35rem 0;color:var(--text-primary);font-size:.8rem;line-height:1.5}
    .no-comments{margin:.3rem 0 .7rem;color:var(--text-secondary);font-size:.78rem}
    .comments-panel form{display:flex;gap:.5rem;margin-top:.7rem}
    .comments-panel input{flex:1;min-width:0;padding:.65rem .75rem;border:1px solid color-mix(in srgb,var(--text-secondary) 22%,transparent);border-radius:10px;background:var(--bg-color);color:var(--text-primary);font:inherit;font-size:.8rem}
    .comments-panel form button,.comment-signin{padding:.55rem .8rem;border:0;border-radius:10px;background:var(--accent);color:var(--bg-color);font:inherit;font-size:.75rem;cursor:pointer}
    .comments-panel form button:disabled{opacity:.4;cursor:not-allowed}
    .comment-signin{width:100%;margin-top:.5rem;background:var(--elevation-two);color:var(--text-primary)}
    .empty-state{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:260px;padding:2rem;border:1px dashed color-mix(in srgb,var(--text-secondary) 30%,transparent);border-radius:20px;text-align:center}
    .empty-symbol{font-size:2rem;color:var(--accent);opacity:.75}.empty-state h3{margin:1rem 0 .4rem;font-family:var(--font-two,serif);font-size:1.5rem;font-weight:500}.empty-state p{margin:0;color:var(--text-secondary);font-size:.85rem}
    .text-action{margin-top:1.1rem;padding:.6rem 1rem;border:1px solid color-mix(in srgb,var(--accent) 40%,transparent);border-radius:30px;background:transparent;color:var(--text-primary);font:inherit;font-size:.8rem;cursor:pointer}.text-action span{color:var(--accent)}
    .loading-mark{color:var(--accent);font-size:2rem;animation:orbit 3s linear infinite}
    .community-footnote{display:flex;align-items:center;gap:.7rem;max-width:650px;margin:1.7rem auto 0;color:var(--text-secondary)}.community-footnote span{color:var(--accent)}.community-footnote p{margin:0;font-size:.72rem;line-height:1.6}
    .notice,.feed-error{margin:0 0 1rem;padding:.75rem 1rem;border-radius:12px;background:var(--elevation-one);color:var(--text-secondary);font-size:.82rem;line-height:1.5}.feed-error{color:#c87979}
    .modal-backdrop{position:fixed;inset:0;z-index:11000;display:grid;place-items:center;overflow:auto;padding:1rem;background:#07090f9c;backdrop-filter:blur(14px)}
    .auth-modal,.upload-modal{position:relative;width:min(100%,420px);max-height:calc(100dvh - 2rem);overflow:auto;padding:2rem 1.5rem 1.3rem;border:1px solid color-mix(in srgb,var(--text-secondary) 24%,transparent);border-radius:24px;background:var(--bg-color);color:var(--text-primary);box-shadow:0 30px 90px #0007}
    .auth-modal{text-align:center}.modal-close{position:absolute;top:.8rem;right:.9rem;width:2rem;height:2rem;border:0;border-radius:50%;background:var(--elevation-one);color:var(--text-primary);font-size:1.3rem;cursor:pointer}
    .modal-mark{display:inline-grid;place-items:center;width:2.8rem;height:2.8rem;margin-bottom:1rem;border-radius:50%;background:var(--elevation-one);color:var(--accent);font-size:1.4rem}
    .auth-modal h2,.upload-modal h2{margin:0 0 .7rem;font-family:var(--font-two,serif);font-size:2rem;font-weight:500;letter-spacing:-.05em}
    .auth-modal>p:not(.eyebrow),.upload-intro{color:var(--text-secondary);font-size:.88rem;line-height:1.6}
    .google-button{width:100%;min-height:2.9rem;margin-top:1rem;border:1px solid var(--accent);border-radius:12px;background:var(--accent);color:var(--bg-color);font:inherit;font-size:.86rem;font-weight:650;cursor:pointer}
    .google-button:disabled{opacity:.5;cursor:not-allowed}.later-button{width:100%;min-height:2.7rem;margin-top:.35rem;border:0;background:transparent;color:var(--text-secondary);font:inherit;font-size:.82rem;cursor:pointer}
    .field-label{display:block;margin:1rem 0;color:var(--text-secondary);font-size:.75rem}.field-label span{opacity:.65}
    .field-label input,.field-label textarea{display:block;box-sizing:border-box;width:100%;margin-top:.45rem;padding:.8rem .85rem;border:1px solid color-mix(in srgb,var(--text-secondary) 25%,transparent);border-radius:11px;background:var(--elevation-one);color:var(--text-primary);font:inherit;font-size:.85rem;resize:vertical}
    .file-picker{position:relative;display:flex;flex-direction:column;align-items:center;gap:.35rem;padding:1.4rem;border:1px dashed color-mix(in srgb,var(--accent) 55%,transparent);border-radius:14px;background:color-mix(in srgb,var(--accent) 6%,transparent);text-align:center;cursor:pointer}
    .file-picker input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.file-icon{font-size:1.5rem;color:var(--accent)}.file-picker strong{font-size:.86rem}.file-picker small{color:var(--text-secondary);font-size:.7rem}
    .selected-files{max-height:3rem;overflow:auto;color:var(--text-secondary);font-size:.68rem;line-height:1.5}
    .age-confirmation{display:flex;align-items:flex-start;gap:.65rem;margin:1rem 0 .7rem;color:var(--text-primary);font-size:.75rem;line-height:1.5}.age-confirmation input{margin-top:.15rem;accent-color:var(--accent)}
    .moderation-note{margin:.9rem 0;color:var(--text-secondary);font-size:.72rem;line-height:1.55}
    .modal-error{margin:.7rem 0 0!important;color:#d47b7b!important;font-size:.76rem!important}
    @keyframes orbit{to{transform:rotate(360deg)}}
    @media(max-width:700px){.museum-page{width:min(100% - 1.2rem,1080px);padding-top:6.5rem}.museum-heading{margin-bottom:3.5rem}.heading-orbit{right:8%}.section-heading{align-items:start;flex-direction:column;gap:.3rem}.community-top{align-items:start;flex-direction:column}.create-button{align-self:flex-start}.collection-grid{grid-template-columns:1fr;gap:1rem}.art-stack{height:290px}.featured-section{padding-bottom:4rem}.community-section{padding-top:4rem}}
    @media(prefers-reduced-motion:reduce){.heading-orbit,.loading-mark{animation:none}.create-button,.stack-image{transition:none}}

    .museum-heading{position:relative;isolation:isolate;overflow:hidden;box-sizing:border-box;padding:clamp(1.5rem,4vw,2.5rem);border:1px solid color-mix(in srgb,var(--text-primary) 13%,transparent);border-radius:26px;background:color-mix(in srgb,var(--accent) calc(var(--9cr-canvas-color,34)*1%),color-mix(in srgb,var(--bg-color) calc(var(--9cr-canvas-opacity,.78)*100%),transparent));box-shadow:inset 0 1px 0 rgba(255,255,255,var(--9cr-gloss,.58)),0 12px 34px rgba(0,0,0,.065);backdrop-filter:blur(20px) saturate(150%);-webkit-backdrop-filter:blur(20px) saturate(150%)}
    .museum-heading:before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(145deg,rgba(255,255,255,var(--9cr-gloss,.58)),rgba(255,255,255,0) 58%)}
    .museum-heading>*{position:relative}
    @media(max-width:700px){.museum-heading{padding:1.4rem;border-radius:22px}}

</style>
