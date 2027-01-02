import adapter from '@sveltejs/adapter-auto';
import preprocess from 'svelte-preprocess';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: preprocess(),
  kit: {
    adapter: adapter(),
    // Keep the existing Cloudflare Pages output path at repository root.
    outDir: '../.svelte-kit'
  }
};

export default config;
