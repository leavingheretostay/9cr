import {defineConfig} from 'vite';
import {svelte,vitePreprocess} from '@sveltejs/vite-plugin-svelte';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const archiveRoot=dirname(fileURLToPath(import.meta.url));
export default defineConfig({root:resolve(archiveRoot,'mobile'),publicDir:resolve(archiveRoot,'static'),plugins:[svelte({configFile:false,preprocess:vitePreprocess()})],build:{outDir:resolve(archiveRoot,'mobile-dist'),emptyOutDir:true}});
