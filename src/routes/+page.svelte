<svelte:head>
    <title>9cr — A quieter place to read</title>
    <meta name="description" content="Meet 9cr, a thoughtful Android reading app. Keep your EPUB library close, read at your pace and make the space your own." />
    <meta name="theme-color" content="#101715" />
    <meta property="og:title" content="9cr — A quieter place to read" />
    <meta property="og:description" content="Your books, your pace, your own reading space." />
</svelte:head>

<script lang="ts">
    const releasesUrl = 'https://github.com/leavingheretostay/9cr/releases';
    const repoUrl = 'https://github.com/leavingheretostay/9cr';
    const experienceUrl = '/experience';
</script>

<main>
    <header class="topbar">
        <a class="brand" href="/" aria-label="9cr home"><span class="brand-mark">9</span><span>cr</span></a>
        <nav aria-label="Main navigation">
            <a href="#features">Features</a>
            <a href="#about">About</a>
            <a class="github-link" href={repoUrl} target="_blank" rel="noreferrer">GitHub ↗</a>
        </nav>
    </header>

    <section class="hero">
        <div class="hero-copy">
            <div class="eyebrow"><span class="live-dot"></span> MADE FOR ANDROID</div>
            <h1>A quieter place<br />to <em>read.</em></h1>
            <p class="intro">A personal reading space for the books you want to keep close. Thoughtful by design, comfortable to return to, and yours to make your own.</p>
            <div class="actions">
                <a class="primary-button" href={releasesUrl} target="_blank" rel="noreferrer">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0 4-4m-4 4-4-4M4 17v3h16v-3" /></svg>
                    Get 9cr for Android
                </a>
                <a class="text-link" href={repoUrl} target="_blank" rel="noreferrer">Explore the project <span>↗</span></a>
            </div>
            <p class="availability">Android APK · Distributed through GitHub Releases · No Play Store required</p>
        </div>

        <div class="device-stage" aria-label="Preview of the 9cr Android app">
            <div class="glow"></div>
            <div class="phone">
                <div class="phone-top"><span>9:41</span><span class="system-icons">● ◖ ▰</span></div>
                <div class="app-screen">
                    <div class="app-brand">9cr<span> A little space to slow down.</span></div>
                    <div class="mock-card">
                        <div class="mock-icon">⌑</div>
                        <div class="mock-kicker">YOUR OWN READING RITUAL</div>
                        <div class="mock-title">A quieter place<br />to read.</div>
                        <div class="mock-description">Bring your books together, find your rhythm, and return whenever you need a little quiet.</div>
                        <div class="mock-cta">＋ Add your first book</div>
                    </div>
                    <div class="mock-section"><b>Recently added</b><span>View library</span></div>
                    <div class="mock-empty"><span>▤</span><b>Your next chapter starts here</b><small>Your books, kept close.</small></div>
                    <div class="mock-nav"><span>⌂<small>Home</small></span><span>▤<small>Library</small></span><span>⚙<small>Settings</small></span></div>
                </div>
            </div>
        </div>
    </section>

    <section class="features" id="features">
        <div class="section-heading">
            <div class="eyebrow">THE READING EXPERIENCE</div>
            <h2>Simple things, <em>thoughtfully made.</em></h2>
        </div>
        <div class="feature-grid">
            <article><span class="feature-icon">▤</span><h3>Your library</h3><p>Bring your EPUB books into one calm, personal space. Your imported files stay on your device.</p></article>
            <article><span class="feature-icon">◉</span><h3>Made for Android</h3><p>A native Android experience, with system-aware colours and controls that feel at home on your phone.</p></article>
            <article><span class="feature-icon">⌁</span><h3>Make it yours</h3><p>Shape the reading atmosphere around you, with a considered interface and room to grow.</p></article>
        </div>
    </section>

    <section class="about" id="about">
        <div>
            <div class="eyebrow">A SMALL NOTE</div>
            <h2>Built for the moments<br />between everything.</h2>
        </div>
        <p>9cr is growing into an Android-first reading app. The app is the main experience; this website is its home on the web—where you can discover the project, follow development and get the latest release.</p>
    </section>

    <section class="download">
        <div class="download-orb">9</div>
        <div class="eyebrow">YOUR NEXT CHAPTER</div>
        <h2>Take your reading space<br />with you.</h2>
        <p>Get the latest Android build from the official 9cr GitHub releases.</p>
        <a class="primary-button" href={releasesUrl} target="_blank" rel="noreferrer">Download from GitHub <span>↗</span></a>
        <small>For now, Android APK releases are distributed directly through GitHub.</small>
    </section>

    <footer>
        <a class="brand" href="/"><span class="brand-mark">9</span><span>cr</span></a>
        <span>Made with care. Made in Kashmir.</span>
        <div><a href={repoUrl} target="_blank" rel="noreferrer">GitHub</a><a href={experienceUrl}>The original 9cr website</a></div>
    </footer>
</main>

<style>
    :global(html) { scroll-behavior: smooth; background: #101715; }
    :global(body) { margin: 0; background: #101715; color: #edf3ef; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    :global(*) { box-sizing: border-box; }
    main { overflow: hidden; background: radial-gradient(ellipse at 78% 14%, rgba(101,153,137,.13), transparent 35%), #101715; }
    .topbar { width: min(1160px, calc(100% - 64px)); height: 86px; margin: auto; display: flex; align-items: center; justify-content: space-between; }
    .brand { display: inline-flex; align-items: center; gap: 2px; color: #f2f6f3; text-decoration: none; font-size: 24px; font-weight: 700; letter-spacing: -1.5px; }
    .brand-mark { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 10px; background: #b5d9cc; color: #17241f; font-size: 19px; }
    nav { display: flex; align-items: center; gap: 32px; }
    nav a, footer a { color: #b3c1ba; text-decoration: none; font-size: 13px; transition: color .2s; }
    nav a:hover, footer a:hover { color: #fff; }
    nav .github-link { color: #e8f0eb; border: 1px solid rgba(215,235,224,.18); border-radius: 999px; padding: 10px 17px; }
    .hero { width: min(1160px, calc(100% - 64px)); min-height: 650px; margin: auto; display: grid; grid-template-columns: 1.02fr .98fr; align-items: center; gap: 50px; padding: 58px 0 90px; }
    .hero-copy { position: relative; z-index: 1; }
    .eyebrow { color: #9dc6b5; font-size: 10px; font-weight: 700; letter-spacing: 2.1px; }
    .live-dot { display: inline-block; width: 7px; height: 7px; margin-right: 9px; border-radius: 50%; background: #a7d7bd; box-shadow: 0 0 12px rgba(167,215,189,.65); }
    h1 { margin: 25px 0 22px; font-size: clamp(58px, 7vw, 88px); line-height: .99; font-weight: 550; letter-spacing: -5px; }
    h1 em, h2 em { color: #a8d2c0; font-family: Georgia, "Times New Roman", serif; font-weight: 400; }
    .intro { max-width: 480px; color: #a8b6af; font-size: 16px; line-height: 1.85; }
    .actions { display: flex; align-items: center; flex-wrap: wrap; gap: 25px; margin-top: 32px; }
    .primary-button { display: inline-flex; align-items: center; justify-content: center; gap: 11px; min-height: 50px; padding: 0 21px; border-radius: 999px; background: #b5d9cc; color: #17231e; font-size: 13px; font-weight: 700; text-decoration: none; box-shadow: 0 10px 32px rgba(125,184,157,.13); transition: transform .2s, background .2s; }
    .primary-button:hover { transform: translateY(-2px); background: #c8e5d8; }
    .primary-button svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .text-link { color: #d1ddd5; text-decoration: none; font-size: 13px; }
    .text-link span { color: #a8d2c0; margin-left: 4px; }
    .availability { margin-top: 22px; color: #71837a; font-size: 11px; }
    .device-stage { position: relative; display: flex; justify-content: center; align-items: center; min-height: 550px; }
    .glow { position: absolute; width: 420px; height: 420px; border-radius: 50%; background: rgba(105,166,143,.15); filter: blur(75px); }
    .phone { position: relative; width: 278px; height: 550px; padding: 9px; border: 1px solid rgba(222,243,231,.28); border-radius: 39px; background: #090e0c; box-shadow: 0 35px 90px rgba(0,0,0,.55), 0 0 0 5px rgba(255,255,255,.025); transform: rotate(3deg); }
    .phone-top { height: 28px; padding: 1px 12px 0; display: flex; justify-content: space-between; color: #dce9e1; font-size: 9px; }
    .system-icons { letter-spacing: 2px; }
    .app-screen { position: relative; height: calc(100% - 28px); padding: 17px 13px; border-radius: 29px; overflow: hidden; background: #111a17; }
    .app-brand { font-size: 18px; font-weight: 750; letter-spacing: 1px; }
    .app-brand span { display: block; margin-top: 3px; color: #879990; font-size: 8px; font-weight: 400; letter-spacing: 0; }
    .mock-card { margin-top: 21px; padding: 17px 15px; border: 1px solid rgba(185,222,202,.12); border-radius: 22px; background: linear-gradient(145deg, #273b33, #1a2924 65%, #17211d); }
    .mock-icon { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: #385b4b; color: #c1e2ce; font-size: 18px; }
    .mock-kicker { margin-top: 14px; color: #a9d2b9; font-size: 7px; letter-spacing: 1.3px; }
    .mock-title { margin-top: 8px; color: #f0f4ef; font-size: 28px; line-height: 1.04; letter-spacing: -1px; }
    .mock-description { margin-top: 10px; color: #aebbb3; font-size: 8px; line-height: 1.7; }
    .mock-cta { margin-top: 14px; padding: 9px; border-radius: 20px; background: #b5d9c5; color: #18261f; text-align: center; font-size: 8px; font-weight: 700; }
    .mock-section { display: flex; justify-content: space-between; margin-top: 22px; font-size: 9px; }
    .mock-section span { color: #a8d2c0; font-size: 8px; }
    .mock-empty { display: flex; flex-direction: column; align-items: center; gap: 7px; margin-top: 11px; padding: 18px 8px; border-radius: 17px; background: #1a2520; }
    .mock-empty span { color: #a8d2c0; font-size: 22px; }
    .mock-empty b { font-size: 9px; }
    .mock-empty small { color: #879990; font-size: 8px; }
    .mock-nav { position: absolute; right: 0; bottom: 0; left: 0; display: flex; justify-content: space-around; padding: 12px 5px 17px; background: rgba(25,37,31,.96); color: #b6d9c5; font-size: 15px; }
    .mock-nav span { display: flex; flex-direction: column; align-items: center; gap: 3px; }
    .mock-nav small { color: #a9b9af; font-size: 7px; }
    .features { width: min(1160px, calc(100% - 64px)); margin: 0 auto; padding: 90px 0 110px; border-top: 1px solid rgba(220,240,228,.09); }
    .section-heading h2, .about h2, .download h2 { margin: 18px 0 0; font-size: clamp(34px, 4vw, 48px); line-height: 1.12; letter-spacing: -2px; font-weight: 500; }
    .feature-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-top: 46px; }
    .feature-grid article { min-height: 205px; padding: 26px; border: 1px solid rgba(220,240,228,.1); border-radius: 22px; background: rgba(255,255,255,.018); }
    .feature-icon { display: grid; place-items: center; width: 39px; height: 39px; border-radius: 13px; background: rgba(166,210,188,.12); color: #b4ddc7; font-size: 20px; }
    .feature-grid h3 { margin: 23px 0 9px; font-size: 17px; font-weight: 600; }
    .feature-grid p { margin: 0; color: #94a59b; font-size: 13px; line-height: 1.8; }
    .about { width: min(1160px, calc(100% - 64px)); margin: auto; padding: 70px 0 95px; border-top: 1px solid rgba(220,240,228,.09); display: grid; grid-template-columns: 1fr 1fr; gap: 50px; align-items: center; }
    .about p { max-width: 490px; color: #9eafa5; font-size: 15px; line-height: 1.9; }
    .download { position: relative; display: flex; flex-direction: column; align-items: center; padding: 80px 24px 75px; text-align: center; background: radial-gradient(ellipse at center top, rgba(104,162,138,.16), transparent 60%), #141e19; border-top: 1px solid rgba(220,240,228,.08); }
    .download-orb { display: grid; place-items: center; width: 48px; height: 48px; margin-bottom: 23px; border: 1px solid rgba(180,220,197,.35); border-radius: 17px; color: #c5e4d2; font-size: 27px; font-weight: 700; }
    .download h2 { margin-top: 15px; }
    .download p { margin: 15px 0 24px; color: #9eafa5; font-size: 14px; }
    .download small { margin-top: 17px; color: #72837a; font-size: 10px; }
    footer { width: min(1160px, calc(100% - 64px)); min-height: 100px; margin: auto; display: flex; align-items: center; justify-content: space-between; gap: 18px; }
    footer > span { color: #74867b; font-size: 11px; }
    footer div { display: flex; gap: 22px; }
    @media (max-width: 760px) {
        .topbar, .hero, .features, .about, footer { width: min(100% - 38px, 560px); }
        .topbar { height: 72px; }
        nav { gap: 15px; }
        nav a { font-size: 11px; }
        nav a:first-child, nav a:nth-child(2) { display: none; }
        .hero { grid-template-columns: 1fr; gap: 25px; padding: 58px 0 58px; }
        h1 { font-size: clamp(58px, 15vw, 78px); letter-spacing: -3.8px; }
        .intro { font-size: 14px; }
        .device-stage { min-height: 520px; }
        .phone { transform: rotate(2deg) scale(.94); }
        .features { padding: 65px 0 75px; }
        .feature-grid { grid-template-columns: 1fr; gap: 12px; margin-top: 30px; }
        .feature-grid article { min-height: auto; padding: 22px; }
        .about { grid-template-columns: 1fr; gap: 10px; padding: 60px 0 70px; }
        .about p { font-size: 14px; }
        footer { flex-wrap: wrap; justify-content: space-between; padding: 22px 0; }
        footer > span { order: 3; width: 100%; }
        footer div { gap: 14px; }
        footer div a { font-size: 10px; }
    }
    @media (prefers-reduced-motion: reduce) {
        :global(html) { scroll-behavior: auto; }
        .primary-button { transition: none; }
    }
</style>
