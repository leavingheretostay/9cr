import {defineConfig} from 'vite';
import {svelte,vitePreprocess} from '@sveltejs/vite-plugin-svelte';
import {resolve} from 'node:path';
export default defineConfig({root:resolve('web-archived/mobile'),publicDir:resolve('web-archived/static'),plugins:[svelte({configFile:false,preprocess:vitePreprocess()})],build:{outDir:resolve('web-archived/mobile-dist'),emptyOutDir:true}});