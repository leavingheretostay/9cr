<script lang="ts">
    import { onMount, tick } from 'svelte';

    type Book = { id: string; title: string; author: string; file: string; cover?: string; category?: string; pages?: number; description?: string };
    let books: Book[] = [];
    let loading = true;
    let failed = false;
    let active: Book | null = null;
    let page = 1;
    let zoom = 'page-width';
    let closeButton: HTMLButtonElement;
    let opener: HTMLElement | null = null;

    function localBookPath(value: unknown): value is string {
        return typeof value === 'string' && /^\/books\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(value) && !value.includes('..');
    }

    function validBook(value: unknown): value is Book {
        if (!value || typeof value !== 'object') return false;
        const b = value as Book;
        return typeof b.id === 'string' && /^[a-zA-Z0-9_-]+$/.test(b.id) &&
            typeof b.title === 'string' && b.title.trim().length > 0 &&
            typeof b.author === 'string' && b.author.trim().length > 0 &&
            localBookPath(b.file) && /\.pdf$/i.test(b.file) &&
            (b.cover === undefined || localBookPath(b.cover)) &&
            (b.pages === undefined || (Number.isInteger(b.pages) && b.pages > 0));
    }

    onMount(() => {
        const controller = new AbortController();
        fetch('/books/catalog.json', { signal: controller.signal })
            .then(response => { if (!response.ok) throw new Error('Catalog unavailable'); return response.json(); })
            .then(data => {
                if (!Array.isArray(data)) throw new Error('Invalid catalog');
                books = data.filter(validBook);
            })
            .catch(error => { if (error.name !== 'AbortError') failed = true; })
            .finally(() => { if (!controller.signal.aborted) loading = false; });
        return () => controller.abort();
    });

    async function openBook(book: Book, event: MouseEvent) {
        opener = event.currentTarget as HTMLElement;
        active = book;
        page = 1;
        zoom = 'page-width';
        await tick();
        closeButton?.focus();
    }

    async function closeReader() {
        active = null;
        await tick();
        opener?.focus();
    }

    function changePage(delta: number) {
        if (!active) return;
        page = Math.max(1, Math.min(active.pages ?? Number.MAX_SAFE_INTEGER, page + delta));
    }

    function handleKey(event: KeyboardEvent) {
        if (!active) return;
        if (event.key === 'Escape') { event.preventDefault(); closeReader(); }
        if (event.key === 'ArrowLeft') { event.preventDefault(); changePage(-1); }
        if (event.key === 'ArrowRight') { event.preventDefault(); changePage(1); }
        if (event.key === 'Tab') {
            const focusable = Array.from(document.querySelectorAll<HTMLElement>('.reader button:not([disabled]), .reader select, .reader input'));
            if (!focusable.length) return;
            const first = focusable[0], last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
    }

    $: readerUrl = active ? `${active.file}#page=${page}&zoom=${zoom}&toolbar=0&navpanes=0` : '';
</script>

<svelte:window on:keydown={handleKey} />

<section id="books" class="books wrapper" aria-labelledby="books-title">
    <div class="library-intro">
        <div>
            <p class="eyebrow"><span></span> THE READING ROOM / 01</p>
            <h2 id="books-title">Books worth<br /><em>getting lost in.</em></h2>
        </div>
        <div class="intro-side">
            <p>A quiet corner of the internet for stories, ideas and the pleasure of reading slowly.</p>
            <span class="library-note">READ HERE · AT YOUR OWN PACE</span>
        </div>
    </div>

    <div class="shelf-heading">
        <span>THE COLLECTION</span>
        <span>{loading ? 'LOADING' : `${String(books.length).padStart(2, '0')} TITLES`}</span>
    </div>

    {#if loading}
        <p class="empty" role="status">Opening the shelves…</p>
    {:else if failed}
        <p class="empty" role="status">The reading room is temporarily unavailable.</p>
    {:else if books.length === 0}
        <div class="empty-shelf">
            <span class="empty-icon" aria-hidden="true">✳</span>
            <div><h3>The first chapter is waiting.</h3><p>New books will appear here when they are added.</p></div>
        </div>
    {:else}
        <div class="book-grid">
            {#each books as book, index (book.id)}
                <button class="book" type="button" on:click={(event) => openBook(book, event)}>
                    <span class="book-cover">
                        {#if book.cover}<img src={book.cover} alt="" loading="lazy" />
                        {:else}<span class="cover-placeholder"><span>9CR / {String(index + 1).padStart(2, '0')}</span><strong>{book.title}</strong><span>{book.author}</span></span>{/if}
                    </span>
                    <span class="book-info">
                        <span class="book-category">{book.category || 'THE LIBRARY'}</span>
                        <span class="book-title">{book.title}</span>
                        <span class="book-author">{book.author}</span>
                        {#if book.description}<span class="book-description">{book.description}</span>{/if}
                        <span class="read-label">Read book <span aria-hidden="true">↗</span></span>
                    </span>
                </button>
            {/each}
        </div>
    {/if}
</section>

{#if active}
    <div class="reader-backdrop" role="presentation" on:click|self={closeReader}>
        <div class="reader" role="dialog" aria-modal="true" aria-label={`Reading ${active.title}`}>
            <header class="reader-header">
                <div class="reader-title"><span>9CR / READING ROOM</span><h3>{active.title}</h3><p>{active.author}</p></div>
                <button bind:this={closeButton} type="button" class="reader-close" aria-label="Close reader" on:click={closeReader}>×</button>
            </header>
            <div class="reader-tools" aria-label="Reading controls">
                <button type="button" on:click={() => changePage(-1)} disabled={page <= 1} aria-label="Previous page">←</button>
                <label>Page <input type="number" min="1" max={active.pages} bind:value={page} on:change={() => { page = Math.max(1, Math.min(active?.pages ?? Number.MAX_SAFE_INTEGER, Number(page) || 1)); }} /></label>
                {#if active.pages}<span class="page-count">of {active.pages}</span>{/if}
                <button type="button" on:click={() => changePage(1)} disabled={active.pages !== undefined && page >= active.pages} aria-label="Next page">→</button>
                <label class="zoom">View <select bind:value={zoom}><option value="page-width">Fit width</option><option value="page-fit">Fit page</option><option value="100">100%</option><option value="125">125%</option><option value="150">150%</option></select></label>
            </div>
            <iframe title={`${active.title} PDF reader`} src={readerUrl}></iframe>
            <p class="reader-footnote">Reading progress and zoom depend on your browser’s PDF viewer.</p>
        </div>
    </div>
{/if}

<style lang="scss">
    .books { --library-serif: Georgia, 'Times New Roman', serif; --library-sans: 'Space Grotesk', system-ui, sans-serif; --library-line: color-mix(in srgb, var(--text-primary) 18%, transparent); max-width: 62rem; }
    .library-intro { display:grid; grid-template-columns:1.35fr .65fr; gap:2rem; align-items:end; padding-bottom:2.25rem; }
    .eyebrow, .shelf-heading, .library-note { font:600 .67rem/1.5 var(--library-sans); letter-spacing:.13em; color:var(--text-secondary); }
    .eyebrow { display:flex; align-items:center; gap:.55rem; margin-bottom:1.25rem; }
    .eyebrow span { width:.45rem; height:.45rem; border-radius:50%; background:var(--accent); }
    .books h2 { font:400 clamp(3rem,7vw,6rem)/.98 var(--library-serif) !important; letter-spacing:-.07em !important; margin:0; width:auto; }
    .books h2 em { font-weight:400; color:var(--text-secondary); }
    .intro-side { max-width:17rem; padding-bottom:.2rem; }
    .intro-side p { font:400 1rem/1.7 var(--library-serif); color:var(--text-secondary); margin-bottom:1rem; }
    .library-note { font-size:.6rem; }
    .shelf-heading { display:flex; justify-content:space-between; border-top:1px solid var(--library-line); border-bottom:1px solid var(--library-line); padding:.8rem 0; margin-bottom:1.5rem; }
    .book-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1.25rem; }
    .book { appearance:none; width:100%; text-align:left; cursor:pointer; display:flex; flex-direction:column; align-items:stretch; gap:1rem; padding:.8rem; border:1px solid var(--library-line); border-radius:1rem; background:var(--elevation-one); color:var(--text-primary); transition:transform .2s, border-color .2s; }
    .book:hover { transform:translateY(-4px); border-color:var(--accent); }
    .book:focus-visible, .reader button:focus-visible, .reader input:focus-visible, .reader select:focus-visible { outline:2px solid var(--accent); outline-offset:3px; }
    .book-cover { display:block; width:100%; aspect-ratio:3/4; overflow:hidden; border-radius:.55rem; background:var(--elevation-two); }
    .book-cover img { width:100%; height:100%; object-fit:cover; display:block; }
    .cover-placeholder { display:flex; flex-direction:column; justify-content:space-between; height:100%; padding:1.1rem; background:linear-gradient(145deg,var(--elevation-two),var(--elevation-one)); border:1px solid var(--library-line); border-radius:.55rem; }
    .cover-placeholder span { font:500 .65rem/1.4 var(--library-sans); color:var(--text-secondary); }
    .cover-placeholder strong { font:400 clamp(1.25rem,3vw,2rem)/1.1 var(--library-serif); overflow-wrap:anywhere; }
    .book-info { display:flex; flex-direction:column; gap:.35rem; padding:.15rem .2rem .3rem; }
    .book-category, .read-label { font:600 .62rem/1.5 var(--library-sans); letter-spacing:.08em; color:var(--text-secondary); }
    .book-title { font:400 1.35rem/1.2 var(--library-serif); }
    .book-author, .book-description { font:400 .8rem/1.5 var(--library-sans); color:var(--text-secondary); }
    .read-label { display:flex; justify-content:space-between; margin-top:.65rem; padding-top:.65rem; border-top:1px solid var(--library-line); }
    .empty-shelf { display:flex; gap:1rem; align-items:center; min-height:9rem; padding:1.5rem; border:1px dashed var(--library-line); border-radius:1rem; }
    .empty-icon { font:2rem/1 var(--library-serif); color:var(--accent); }
    .empty-shelf h3 { font:400 1.5rem/1.2 var(--library-serif); margin-bottom:.4rem; }
    .empty-shelf p, .empty { font:400 .95rem/1.6 var(--library-sans); color:var(--text-secondary); }
    .reader-backdrop { position:fixed; inset:0; z-index:100; display:grid; place-items:center; padding:1rem; background:rgba(0,0,0,.72); backdrop-filter:blur(8px); }
    .reader { width:min(100%,70rem); height:min(92dvh,58rem); display:flex; flex-direction:column; background:var(--bg-color); border:1px solid var(--library-line); border-radius:1rem; overflow:hidden; box-shadow:0 1.5rem 5rem #0006; }
    .reader-header { display:flex; justify-content:space-between; align-items:center; gap:1rem; padding:1rem 1.25rem; }
    .reader-title span { font:600 .6rem/1.4 var(--library-sans); letter-spacing:.1em; color:var(--text-secondary); }
    .reader-title h3 { font:400 1.4rem/1.2 var(--library-serif); margin:.2rem 0; }
    .reader-title p { font:400 .75rem/1.4 var(--library-sans); color:var(--text-secondary); }
    .reader button, .reader select, .reader input { font:500 .8rem/1.4 var(--library-sans); color:var(--text-primary); background:var(--elevation-one); border:1px solid var(--library-line); border-radius:.4rem; padding:.4rem .55rem; }
    .reader button { cursor:pointer; }
    .reader button:disabled { opacity:.4; cursor:default; }
    .reader .reader-close { font-size:1.5rem; line-height:1; }
    .reader-tools { display:flex; flex-wrap:wrap; align-items:center; gap:.55rem; padding:.65rem 1.25rem; border-top:1px solid var(--library-line); border-bottom:1px solid var(--library-line); }
    .reader-tools label, .page-count { display:flex; align-items:center; gap:.4rem; font:400 .75rem/1.4 var(--library-sans); color:var(--text-secondary); }
    .reader-tools input { width:4rem; }
    .reader-tools .zoom { margin-left:auto; }
    .reader iframe { flex:1; width:100%; min-height:0; border:0; background:#fff; }
    .reader-footnote { font:400 .65rem/1.4 var(--library-sans); color:var(--text-secondary); padding:.45rem 1.25rem; }
    @media(max-width:650px) { .library-intro { grid-template-columns:1fr; gap:1rem; } .books h2 { font-size:clamp(2.8rem,12vw,4rem) !important; } .book-grid { grid-template-columns:1fr; } .book { display:grid; grid-template-columns:5rem 1fr; align-items:center; } .book-cover { width:5rem; } .reader-backdrop { padding:0; } .reader { width:100%; height:100dvh; border-radius:0; } .reader-tools .zoom { margin-left:0; } }
    @media(prefers-reduced-motion:reduce) { .book { transition:none; } .book:hover { transform:none; } }
</style>
