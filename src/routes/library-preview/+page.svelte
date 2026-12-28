<script lang="ts">
  import Footer from '../../components/organisms/Footer.svelte';
  import { supabase } from '../../util/supabase';
  const books = [
    { title: 'The Art of Paying Attention', author: 'The Reading Room', category: 'IDEAS', color: '#a8a48f' },
    { title: 'Notes from the Quiet', author: 'The Reading Room', category: 'ESSAYS', color: '#777e68' },
    { title: 'An Atlas of Small Things', author: 'The Reading Room', category: 'CURIOSITY', color: '#b88d72' }
  ];
  let active = '';
  let query = '';
  let user: import('@supabase/supabase-js').User | null = null;
  let saved: string[] = [];
  import { onMount } from 'svelte';
  onMount(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => user = data.session?.user ?? null);
    const {data} = supabase.auth.onAuthStateChange((_e,s) => user = s?.user ?? null);
    return () => data.subscription.unsubscribe();
  });
  async function login() {
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin+'/library-preview'}});
  }
  function toggle(title: string) {
    if (!user) { login(); return; }
    saved = saved.includes(title) ? saved.filter(x=>x!==title) : [...saved,title];
  }
</script>
<svelte:head>
  <title>9cr — Stay curious. Read deeper.</title>
  <meta name="description" content="A small corner of the internet for curious minds."/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous"/>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet"/>
</svelte:head>
<div class="library">
  <header><a class="logo" href="#top">9cr<span>.</span></a><nav><a href="#collection">Discover</a><a href="#space">Your space</a><a href="#signature-wall">Wall</a></nav><button on:click={login}>{user ? 'Account' : 'Sign in ↗'}</button></header>
  <main id="top">
    <div class="eyebrow"><span>●</span> AN INDEPENDENT DIGITAL LIBRARY <span>01 / THE INTERNET, SLOWER.</span></div>
    <section class="hero"><div><p class="index">BUILT FOR THE INQUISITIVE.</p><h1>Stay curious.<br/><em>Read deeper.</em></h1><p class="intro">A small corner of the internet for curious minds. No noise. No rush. Just words worth staying with.</p><a class="cta" href="#collection">Explore the collection <span>↘</span></a></div><div class="art" aria-hidden="true"><span class="orbit o1"></span><span class="orbit o2"></span><span class="orbit o3"></span><span class="axis"></span><span class="dot"></span><small>FIG. 01 — THE BEAUTY OF GETTING LOST.</small></div></section>
    <section id="collection" class="collection"><div class="section-head"><div><p class="index">01 / THE COLLECTION</p><h2>Find something<br/><em>worth keeping.</em></h2></div><label>⌕ <input placeholder="Search the collection" bind:value={query}/></label></div><p class="notice">A design preview — the titles below are illustrative, not published books.</p><div class="books">{#each books.filter(b=>(b.title+b.category).toLowerCase().includes(query.toLowerCase())) as book,i}<article><button class="cover" style={'--cover:'+book.color} on:click={()=>active=active===book.title?'':book.title}><small>9CR / 00{i+1}</small><strong>{book.title}</strong><span>THE READING ROOM<br/>AN EXPLORATION IN WORDS.</span></button><div class="meta"><div><small>{book.category}</small><h3>{book.title}</h3><p>{book.author}</p></div><button class="save" on:click={()=>toggle(book.title)} aria-label="Save title">{saved.includes(book.title)?'♥':'♡'}</button></div>{#if active===book.title}<p class="notice">This is a placeholder for the future reading experience.</p>{/if}</article>{/each}</div></section>
    <section id="space" class="space"><p class="index">02 / YOUR READING SPACE</p><h2>Come back to<br/><em>where you left off.</em></h2><p>Your saved books, reading progress and personal collection belong here.</p><button class="cta" on:click={login}>Continue with Google ↗</button></section>
    <section class="quote"><p>“The things we read<br/>become part of the<br/><em>things we are.”</em></p><small>THE READING ROOM / 9CR</small></section>
  </main>
  <Footer/>
</div>
<style>
  :global(body){margin:0;background:#111512;color:#e9e7df} .library{--ink:#e9e7df;--muted:#8d9288;--accent:#a5ad91;--line:#30362e;background:#111512;color:var(--ink);font-family:Manrope,sans-serif;min-height:100vh} .library *{box-sizing:border-box} .library a{color:inherit;text-decoration:none}.library button{font:inherit;cursor:pointer} header{height:82px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 max(6vw,24px);position:sticky;top:0;background:#111512ee;backdrop-filter:blur(16px);z-index:5}.logo{font-weight:700;font-size:28px;letter-spacing:-2px}.logo span,.eyebrow>span:first-child{color:var(--accent)}nav{display:flex;gap:32px;font-size:12px;color:var(--muted)}header button{border:1px solid var(--line);background:none;color:var(--ink);padding:10px 18px;border-radius:30px;font-size:12px} main{max-width:1250px;margin:auto;padding:0 6vw}.eyebrow{display:flex;gap:12px;align-items:center;font:10px 'IBM Plex Mono',monospace;color:var(--muted);padding-top:34px}.eyebrow>span:last-child{margin-left:auto}.hero{min-height:650px;display:grid;grid-template-columns:1.3fr .7fr;align-items:center;border-bottom:1px solid var(--line)}.index{font:10px 'IBM Plex Mono',monospace;color:var(--accent);letter-spacing:1px}h1,h2{font-weight:400;margin:22px 0;font-family:'Instrument Serif',serif;letter-spacing:-.045em;line-height:.94}h1{font-size:clamp(72px,10vw,150px)}h1 em,h2 em,.quote em{color:var(--accent);font-weight:400}.intro{color:var(--muted);font-size:16px;line-height:1.8;max-width:370px;margin:30px 0}.cta{display:inline-flex;gap:40px;align-items:center;background:var(--ink);color:#111512!important;padding:15px 20px;border:0;border-radius:3px;font-size:12px;font-weight:700}.art{height:430px;position:relative;overflow:hidden}.orbit{position:absolute;width:75%;aspect-ratio:1;border:1px solid #a5ad9140;border-radius:50%;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-30deg) scaleY(.52)}.o2{transform:translate(-50%,-50%) rotate(30deg) scaleY(.52)}.o3{transform:translate(-50%,-50%) rotate(90deg) scaleY(.52)}.axis{position:absolute;width:1px;height:85%;background:#a5ad9130;left:50%;top:7.5%}.dot{position:absolute;width:8px;height:8px;border-radius:50%;background:var(--accent);top:49%;left:49%;box-shadow:0 0 24px var(--accent)}.art small{position:absolute;bottom:30px;right:0;font:9px 'IBM Plex Mono',monospace;color:var(--muted)}.collection{padding:100px 0}.section-head{display:flex;justify-content:space-between;align-items:end;margin-bottom:45px}.section-head h2,.space h2{font-size:clamp(54px,7vw,95px)}label{border-bottom:1px solid var(--line);padding:12px;color:var(--muted);font-size:14px}input{background:none;border:0;color:var(--ink);outline:none;padding:5px}.notice{font:11px 'IBM Plex Mono',monospace;color:var(--muted);margin-bottom:20px}.books{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.cover{width:100%;aspect-ratio:4/5;background:var(--cover);border:0;color:#151a14;text-align:left;padding:24px;display:flex;flex-direction:column;justify-content:space-between;transition:transform .3s;box-shadow:inset 0 0 0 1px #ffffff20}.cover:hover{transform:translateY(-5px)}.cover small,.cover span{font:10px 'IBM Plex Mono',monospace}.cover strong{font:clamp(28px,4vw,60px)/.95 'Instrument Serif',serif;max-width:220px}.meta{display:flex;justify-content:space-between;padding:20px 0}.meta small{font:9px 'IBM Plex Mono',monospace;color:var(--accent)}.meta h3{font-size:15px;margin:8px 0}.meta p{font-size:12px;color:var(--muted);margin:0}.save{background:none;border:0;color:var(--ink);font-size:25px}.space{border-top:1px solid var(--line);padding:100px 0}.space p:not(.index){color:var(--muted);line-height:1.7}.space button{margin-top:25px}.quote{padding:80px 0;text-align:center;border-top:1px solid var(--line)}.quote p{font:clamp(45px,8vw,100px)/1 'Instrument Serif',serif}.quote small{font:10px 'IBM Plex Mono',monospace;color:var(--muted)}
  @media(max-width:700px){header{height:64px;padding:0 20px}nav{gap:14px;font-size:10px}header button{padding:8px;font-size:10px}.hero{grid-template-columns:1fr;min-height:auto;padding:85px 0 20px}.art{height:270px}.eyebrow{font-size:8px}.books{grid-template-columns:1fr 1fr;gap:14px}.cover{padding:14px}.cover small,.cover span{font-size:8px}.meta h3{font-size:12px}.section-head{align-items:start;flex-direction:column;gap:15px}.collection,.space{padding:65px 0}.quote{padding:40px 0}}
  @media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style>