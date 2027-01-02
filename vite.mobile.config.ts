import {defineConfig} from 'vite';
import {svelte,vitePreprocess} from '@sveltejs/vite-plugin-svelte';
import {resolve} from 'node:path';
export default defineConfig({root:resolve('mobile'),publicDir:resolve('static'),plugins:[svelte({configFile:false,preprocess:vitePreprocess()})],build:{outDir:resolve('mobile-dist'),emptyOutDir:true}});