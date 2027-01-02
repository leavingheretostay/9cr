import { building } from '$app/environment';
import type { Handle } from '@sveltejs/kit';

const maintenancePage = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#101411">
  <meta name="robots" content="noindex, nofollow">
  <title>9cr — A new chapter is taking shape</title>
  <style>
    :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #101411; color: #f2f4ef; }
    * { box-sizing: border-box; }
    body { min-height: 100svh; margin: 0; display: grid; place-items: center; overflow: hidden; padding: 28px; background: radial-gradient(ellipse at 50% 42%, rgba(77, 125, 105, .19), transparent 48%), #101411; }
    body::before, body::after { content: ""; position: fixed; width: 34rem; height: 34rem; border: 1px solid rgba(190, 215, 194, .07); border-radius: 50%; pointer-events: none; }
    body::before { transform: translate(-34%, 28%); }
    body::after { width: 48rem; height: 48rem; transform: translate(30%, -22%); }
    main { position: relative; z-index: 1; width: min(100%, 620px); text-align: center; padding: clamp(30px, 7vw, 64px); border: 1px solid rgba(218, 231, 218, .12); border-radius: 28px; background: rgba(24, 31, 26, .76); box-shadow: 0 28px 90px rgba(0, 0, 0, .28); backdrop-filter: blur(18px); }
    .brand { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 42px; color: #e7eee6; font-size: 1.1rem; font-weight: 650; letter-spacing: .02em; }
    .mark { display: grid; width: 34px; height: 34px; place-items: center; border: 1px solid rgba(190, 215, 194, .28); border-radius: 11px; color: #c5e0ce; font-size: .95rem; }
    .status { display: inline-flex; align-items: center; gap: 9px; padding: 8px 12px; border: 1px solid rgba(174, 207, 184, .2); border-radius: 999px; color: #b9d5c1; font-size: .69rem; font-weight: 650; letter-spacing: .14em; }
    .status::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: #9ac9a7; box-shadow: 0 0 13px rgba(154, 201, 167, .8); }
    h1 { margin: 25px 0 16px; font-size: clamp(2.15rem, 7vw, 3.65rem); line-height: 1.08; letter-spacing: -.055em; font-weight: 570; }
    h1 span { color: #a9c9b1; }
    p { max-width: 440px; margin: 0 auto; color: #aab5ac; font-size: clamp(.98rem, 2.4vw, 1.08rem); line-height: 1.8; }
    .rule { width: 42px; height: 1px; margin: 32px auto 22px; background: #72947b; opacity: .75; }
    .thanks { color: #d0d9d0; font-size: .9rem; }
    footer { margin-top: 38px; color: #748078; font-size: .76rem; letter-spacing: .04em; }
    @media (prefers-reduced-motion: no-preference) { main { animation: arrive .7s cubic-bezier(.2,.7,.2,1) both; } @keyframes arrive { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } } }
  </style>
</head>
<body>
  <main>
    <div class="brand"><span class="mark">9</span><span>9cr</span></div>
    <div class="status">TEMPORARILY UNDER MAINTENANCE</div>
    <h1>A new chapter<br><span>is taking shape.</span></h1>
    <p>We’re rebuilding 9cr around a dedicated Android experience. The website is taking a short pause while we prepare what comes next.</p>
    <div class="rule"></div>
    <p class="thanks">Thank you for your patience. We’ll see you soon.</p>
    <footer>9cr · Made for the next chapter</footer>
  </main>
</body>
</html>`;

export const handle: Handle = async ({ event, resolve }) => {
  // SvelteKit must be able to render its prerender fallback during production builds.
  if (building) {
    return resolve(event);
  }

  const { pathname } = event.url;

  const isApiRequest = pathname === '/api' || pathname.startsWith('/api/');
  const isFrameworkAsset = pathname.startsWith('/_app/') || pathname.startsWith('/_image/');
  const isFileRequest = /\.[a-zA-Z0-9]+$/.test(pathname);

  if (isApiRequest || isFrameworkAsset || isFileRequest) {
    return resolve(event);
  }

  return new Response(maintenancePage, {
    status: 503,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store, no-cache, must-revalidate, max-age=0',
      'retry-after': '3600',
      'x-robots-tag': 'noindex, nofollow'
    }
  });
};
