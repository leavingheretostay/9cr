import { cp, mkdir, rm, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const archivedOutput = resolve('web-archived/.svelte-kit/cloudflare');
const pagesOutput = resolve('.svelte-kit/cloudflare');

try {
  const outputInfo = await stat(archivedOutput);
  if (!outputInfo.isDirectory()) {
    throw new Error('The archived SvelteKit Cloudflare output is not a directory.');
  }
} catch {
  throw new Error(
    'Cloudflare output was not generated at web-archived/.svelte-kit/cloudflare. ' +
    'Check that the build ran with CF_PAGES=1 and that SvelteKit adapter-auto selected Cloudflare Pages.'
  );
}

await mkdir(resolve('.svelte-kit'), { recursive: true });
await rm(pagesOutput, { recursive: true, force: true });
await cp(archivedOutput, pagesOutput, { recursive: true });
console.log('Prepared Cloudflare Pages output at .svelte-kit/cloudflare.');
