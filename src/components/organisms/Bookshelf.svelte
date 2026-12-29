<script lang="ts">
 import { onMount, tick } from 'svelte';
 type Book={id:string;title:string;author:string;file:string;category?:string;description?:string};
 type Publication={count:number;cover:string;chapter:(index:number)=>Promise<string>;dispose:()=>void};
 type Engine={openEpub:(url:string)=>Promise<Publication>};
 let books:Book[]=[]; let covers:Record<string,string>={}; let loading=true; let failed=false;
 let active:Book|null=null; let publication:Publication|null=null; let chapter=0; let content=''; let error=''; let fontSize=20; let settingsOpen=false; const firstSpineIndex=1; let closeButton:HTMLButtonElement; let opener:HTMLElement|null=null; let engine:Engine|null=null; let generation=0; let frame:HTMLIFrameElement; let page=0; let pages=1; let sx=0; let sy=0;

 let theme='light', line=1.6, margin=24, alignment='left', typeface='Georgia, serif', columns='auto', animation='slide', dim=0, warm=0;
 let showControls=false, showContents=false, bookmarked=false, progress:Record<string,{chapter:number,page:number,total:number}>={}, lastBook='';
 onMount(()=>{try{progress=JSON.parse(localStorage.getItem('9cr-reader-progress')||'{}');lastBook=localStorage.getItem('9cr-last-book')||'';}catch{}});
 function saveProgress(){if(!active)return;progress={...progress,[active.id]:{chapter,page,total:pages}};lastBook=active.id;try{localStorage.setItem('9cr-reader-progress',JSON.stringify(progress));localStorage.setItem('9cr-last-book',lastBook);}catch{}}
 function setTheme(v:string){theme=v;}
 function goPage(n:number){page=Math.max(0,Math.min(pages-1,n));frame?.contentDocument?.documentElement.scrollTo({left:page*frame.clientWidth,behavior:animation==='slide'?'smooth':'auto'});saveProgress();}
 function mark(){if(!active)return;bookmarked=!bookmarked;try{localStorage.setItem('9cr-bookmark-'+active.id,JSON.stringify({chapter,page}));}catch{}}

 function valid(v:Book){return v&&typeof v.id==='string'&&typeof v.title==='string'&&typeof v.author==='string'&&typeof v.file==='string'&&/^\/books\/[a-zA-Z0-9._/-]+\.epub$/i.test(v.file)&&!v.file.includes('..');}
 onMount(()=>{
  const controller=new AbortController(); const publications:Publication[]=[];
  (async()=>{try{
   const moduleUrl='/books/epub.js'; engine=await import(/* @vite-ignore */ moduleUrl) as Engine;
   const res=await fetch('/books/catalog.json',{signal:controller.signal}); if(!res.ok) throw Error(); const data=await res.json(); if(!Array.isArray(data)) throw Error(); books=data.filter(valid);
   await Promise.all(books.map(async b=>{try{const p=await engine!.openEpub(b.file);if(controller.signal.aborted){p.dispose();return;} publications.push(p);covers={...covers,[b.id]:p.cover};}catch{/* fallback cover */}}));
  }catch{if(!controller.signal.aborted) failed=true;}finally{if(!controller.signal.aborted) loading=false;}})();
  return()=>{controller.abort();publications.forEach(p=>p.dispose());publication?.dispose();};
 });
 async function showChapter(n:number){if(!publication||n<0||n>=publication.count-firstSpineIndex)return;const token=++generation;error='';try{const html=await publication.chapter(n+firstSpineIndex);if(token===generation){chapter=n;page=0;pages=1;content=html;try{localStorage.setItem('9cr-reading-'+active?.id,String(n));}catch{}}}catch{if(token===generation)error='Could not open this chapter.';}}
 async function openBook(book:Book,event:MouseEvent){opener=event.currentTarget as HTMLElement;active=book;chapter=0;content='';error='';settingsOpen=false;try{fontSize=Math.max(14,Math.min(36,Number(localStorage.getItem('9cr-font-size'))||20));}catch{fontSize=20;}await tick();closeButton?.focus();try{if(!engine)throw Error();const p=await engine.openEpub(book.file);if(active!==book){p.dispose();return;}publication=p;await showChapter(Math.min(progress[book.id]?.chapter||0,p.count-firstSpineIndex-1));}catch{error='This EPUB could not be opened in your browser.';}}
 function changeFont(delta:number){fontSize=Math.max(14,Math.min(36,fontSize+delta));try{localStorage.setItem('9cr-font-size',String(fontSize));}catch{} page=0;}
 async function closeReader(){generation++;publication?.dispose();publication=null;active=null;await tick();opener?.focus();}
 function key(e:KeyboardEvent){if(!active)return;if(e.key==='Escape'){showControls=false;showContents=false;return;}if(e.key==='Escape'){e.preventDefault();closeReader();}else if(e.key==='ArrowLeft')turn(-1);else if(e.key==='ArrowRight')turn(1);}

 function measure(){const doc=frame?.contentDocument;const d=doc?.documentElement;if(!d||!frame||!doc)return;pages=Math.max(1,Math.ceil(Math.max(d.scrollWidth,doc.body.scrollWidth)/frame.clientWidth));page=Math.min(progress[active?.id||'']?.page||page,pages-1);frame?.contentDocument?.documentElement.scrollTo({left:page*frame.clientWidth});saveProgress();}
 function turn(dir:number){if(!publication)return;if(dir<0&&page===0){if(chapter>0)showChapter(chapter-1);return;}if(dir>0&&page>=pages-1){if(chapter<publication.count-firstSpineIndex-1)showChapter(chapter+1);return;}goPage(page+dir);}
 function ready(){const d=frame?.contentDocument;if(!d)return;d.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});d.addEventListener('touchend',e=>{const x=e.changedTouches[0].clientX,dx=x-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))turn(dx<0?1:-1);else if(Math.abs(dx)<12&&Math.abs(dy)<12){const w=frame.clientWidth;if(x<w*.33)turn(-1);else if(x>w*.67)turn(1);else showControls=!showControls;}},{passive:true});d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1);});d.querySelectorAll('img').forEach(img=>img.addEventListener('load',measure));measure();if(typeof ResizeObserver!=='undefined'){const o=new ResizeObserver(measure);o.observe(frame);d.defaultView?.addEventListener('pagehide',()=>o.disconnect(),{once:true});}}
 $: readerDoc='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html{background:#f7f3e9;color:#25231f;height:100%;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}body{box-sizing:border-box;height:100%;margin:0;padding:'+margin+'px;column-width:calc(100vw - 2 * clamp(12px,3vw,32px));column-gap:calc(2 * clamp(12px,3vw,32px));column-fill:auto;font:'+fontSize+'px/'+line+' '+typeface+';text-align:'+alignment+';column-count:'+(columns==='auto'?(typeof window!=='undefined'&&window.innerWidth>700?2:1):Number(columns))+';color:'+(theme==='dark'?'#d6d6d6':theme==='sepia'?'#47382a':'#202124')+';background:'+(theme==='dark'?'#121212':theme==='sepia'?'#f6ecd9':'#fff')+';padding:'+margin+'px}img,svg{display:block;max-width:100%;max-height:95vh;width:auto;height:auto;object-fit:contain;break-inside:avoid;margin:1em auto}p{margin:0 0 1em}h1,h2,h3{line-height:1.2;break-after:avoid}
 .continue-book{margin:1rem 0;padding:1rem;border:1px solid var(--library-line);border-radius:.5rem;background:var(--elevation-one);color:inherit;cursor:pointer;}
 .book-progress{height:3px;background:#8884;display:block;margin-top:.4rem}.book-progress i{display:block;height:100%;background:#f59e0b}
 .reference-ui{--rbg:#fff;--rfg:#202124;position:absolute;inset:0;pointer-events:none;color:var(--rfg);z-index:4}.reference-ui.sepia{--rbg:#f6ecd9;--rfg:#47382a}.reference-ui.dark{--rbg:#121212;--rfg:#d6d6d6}
 .reference-top,.reference-bottom{display:none;position:absolute;left:0;right:0;background:var(--rbg);padding:calc(10px + env(safe-area-inset-top)) 14px;pointer-events:auto;box-shadow:0 0 14px #0004}.reference-top.visible,.reference-bottom.visible{display:flex}.reference-top{top:0;justify-content:space-between}.reference-bottom{bottom:0;flex-direction:column;gap:.4rem}.reference-bottom input{width:100%;accent-color:#f59e0b}
 .reference-ui button,.reference-ui select{color:var(--rfg);background:var(--rbg);border:1px solid #8886;padding:8px;border-radius:8px}.reference-ui button.on{border-color:#f59e0b}
 .reference-sheet{position:absolute;bottom:0;left:0;right:0;max-height:70%;overflow:auto;background:var(--rbg);color:var(--rfg);padding:1rem;pointer-events:auto;border-radius:16px 16px 0 0;box-shadow:0 0 14px #0005}.reference-sheet label,.reference-sheet>div{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin:.7rem 0;flex-wrap:wrap}.reference-sheet input{accent-color:#f59e0b}.reference-dim,.reference-warm{position:absolute;inset:0;pointer-events:none;z-index:5}.reference-dim{background:#000}.reference-warm{background:#ff8a00;mix-blend-mode:multiply}
</style></head><body>'+content+'</body></html>';

</script>

<svelte:window on:keydown={key}/>
<section id="books" class="books wrapper" aria-labelledby="books-title">
 <div class="library-intro"><div><p class="eyebrow"><span></span> THE READING ROOM / 01</p><h2 id="books-title">Books worth<br/><em>getting lost in.</em></h2></div><div class="intro-side"><p>A quiet corner of the internet for stories, ideas and the pleasure of reading slowly.</p><span class="library-note">READ HERE · AT YOUR OWN PACE</span></div></div>
 <div class="shelf-heading"><span>THE COLLECTION</span><span>{loading?'LOADING':String(books.length).padStart(2,'0')+' TITLES'}</span></div>
 {#if lastBook && books.find(b=>b.id===lastBook)}<h3>Continue reading</h3><button class="continue-book" on:click={e=>openBook(books.find(b=>b.id===lastBook)!,e)}>{books.find(b=>b.id===lastBook)?.title} · {Math.round((progress[lastBook]?.chapter||0)/Math.max(1,publication?.count||10)*100)}%</button>{/if}
 {#if loading}<p class="empty" role="status">Opening the shelves…</p>{:else if failed}<p class="empty" role="status">The reading room is temporarily unavailable.</p>{:else if !books.length}<p class="empty">New books will appear here when they are added.</p>{:else}
 <div class="book-grid">{#each books as book,index (book.id)}<button class="book" type="button" on:click={e=>openBook(book,e)}><span class="book-cover">{#if covers[book.id]}<img src={covers[book.id]} alt="" loading="lazy"/>{:else}<span class="cover-placeholder"><span>9CR / {String(index+1).padStart(2,'0')}</span><strong>{book.title}</strong><span>{book.author}</span></span>{/if}</span><span class="book-info"><span class="book-category">{book.category||'THE LIBRARY'}</span><span class="book-title">{book.title}</span><span class="book-author">{book.author}</span><span class="book-progress"><i style={'width:'+Math.min(100,Math.round((progress[book.id]?.chapter||0)/10*100))+'%'}></i></span><small>{progress[book.id]?'Reading in progress':'Not started'}</small>{#if book.description}<span class="book-description">{book.description}</span>{/if}<span class="read-label">Read book <span aria-hidden="true">↗</span></span></span></button>{/each}</div>{/if}
</section>
{#if active}<div class="reader-backdrop" role="presentation" on:click|self={closeReader}><div class="reader" role="dialog" aria-modal="true" aria-label={'Reading '+active.title}><div class="reference-ui {theme}">
 <div class="reference-top" class:visible={showControls}><button on:click={closeReader}>Back</button><button on:click={()=>{showContents=!showContents;settingsOpen=false;}}>Contents</button><button class:on={bookmarked} on:click={mark}>Bookmark</button><button on:click={()=>{settingsOpen=!settingsOpen;showContents=false;}}>Aa</button></div>
 {#if showContents}<div class="reference-sheet"><h2>Contents</h2>{#each Array(publication?.count-firstSpineIndex||0) as _,i}<button on:click={()=>{showChapter(i);showContents=false;}}>Section {i+1}</button>{/each}</div>{/if}
 {#if settingsOpen}<div class="reference-sheet"><div>Theme {#each ['light','sepia','dark'] as t}<button class:on={theme===t} on:click={()=>setTheme(t)}>{t}</button>{/each}</div><label>Typeface <select bind:value={typeface}><option value="Georgia, serif">Serif</option><option value="system-ui, sans-serif">Sans</option><option value="monospace">Mono</option></select></label><label>Text size {fontSize}px<input type="range" min="14" max="36" bind:value={fontSize}/></label><label>Line spacing<input type="range" min="1.2" max="2.2" step=".1" bind:value={line}/></label><label>Margins<input type="range" min="12" max="48" step="4" bind:value={margin}/></label><label>Alignment<select bind:value={alignment}><option value="left">Left</option><option value="justify">Justify</option></select></label><label>Columns<select bind:value={columns}><option value="auto">Auto</option><option value="1">1</option><option value="2">2</option></select></label><label>Page turn<select bind:value={animation}><option value="slide">Slide</option><option value="none">None</option></select></label><label>Dimness<input type="range" min="0" max="70" bind:value={dim}/></label><label>Night light<input type="range" min="0" max="40" bind:value={warm}/></label></div>{/if}
 <div class="reference-bottom" class:visible={showControls}><input aria-label="Page" type="range" min="0" max={pages-1} value={page} on:input={e=>goPage(Number(e.currentTarget.value))}/><small>Page {page+1} of {pages} · Section {chapter+1}</small></div>
 <div class="reference-dim" style={'opacity:'+dim/100}></div><div class="reference-warm" style={'opacity:'+warm/100}></div>
 </div><button bind:this={closeButton} type="button" class="reader-close" aria-label="Close reader" on:click={closeReader}>×</button>{#if error}<p class="reader-footnote" role="alert">{error}</p>{:else if content}<iframe title={active.title+' EPUB reader'} bind:this={frame} sandbox="allow-same-origin" srcdoc={readerDoc} on:load={ready}></iframe>{:else}<p class="reader-footnote" role="status">Opening book…</p>{/if}</div></div>{/if}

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
    .book-cover { display:block; width:100%; aspect-ratio:2/3; overflow:hidden; border-radius:.15rem; background:var(--elevation-two); }
    .book-cover img { width:100%; height:100%; object-fit:contain; display:block; }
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
    .reader-backdrop { position:fixed; inset:0; z-index:1000; display:grid; place-items:stretch; padding:0; background:rgba(0,0,0,.72); backdrop-filter:blur(8px); }
    .reader { width:100%; height:100vh; height:100dvh; position:relative; display:flex; flex-direction:column; background:#f7f3e9; border:0; border-radius:0; overflow:hidden; box-shadow:0 1.5rem 5rem #0006; }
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
    @media(max-width:650px) { .library-intro { grid-template-columns:1fr; gap:1rem; } .books h2 { font-size:clamp(2.8rem,12vw,4rem) !important; } .book-grid { grid-template-columns:repeat(3,minmax(0,1fr)); gap:.5rem; } .book { padding:.25rem; gap:.4rem; border-radius:.4rem; } .book-cover { width:100%; } .book-info { padding:.1rem; gap:.2rem; } .book-title { font-size:.8rem; overflow-wrap:anywhere; } .book-author { font-size:.65rem; } .book-category, .book-description, .read-label { display:none; } .reader-backdrop { padding:0; } .reader { width:100%; height:100dvh; border-radius:0; } .reader-tools .zoom { margin-left:0; } }
    @media(prefers-reduced-motion:reduce) { .book { transition:none; } .book:hover { transform:none; } }
    .reader .reader-close { position:absolute; top:max(.6rem,env(safe-area-inset-top)); right:max(.6rem,env(safe-area-inset-right)); z-index:2; display:grid; place-items:center; width:2.6rem; height:2.6rem; padding:0; border:1px solid rgba(70,60,45,.15); border-radius:50%; background:rgba(35,32,28,.10); color:#302b25; backdrop-filter:blur(8px); }
    .reader iframe { width:100%; height:100%; flex:1; }
    .reader-cover { width:100%; height:100%; min-height:0; display:grid; place-items:center; overflow:hidden; background:#f7f3e9; }
    .reader-cover img { display:block; width:100%; height:100%; object-fit:contain; touch-action:pan-y; }
    .reader .reader-settings-toggle { position:absolute; top:max(.6rem,env(safe-area-inset-top)); left:max(.6rem,env(safe-area-inset-left)); z-index:3; min-width:2.6rem; height:2.6rem; background:rgba(247,243,233,.88); color:#302b25; border:1px solid rgba(70,60,45,.2); border-radius:50%; backdrop-filter:blur(8px); }
    .reader-settings { position:absolute; top:3.8rem; left:.6rem; z-index:3; display:flex; align-items:center; gap:.5rem; padding:.5rem; background:#f7f3e9; color:#302b25; border:1px solid #d8d0c2; border-radius:.7rem; box-shadow:0 .3rem 1rem #0002; }
    .reader-settings button { color:#302b25; background:#fff; border:1px solid #d8d0c2; }
    .reader-footnote { position:absolute; top:4rem; left:1rem; }

</style>
