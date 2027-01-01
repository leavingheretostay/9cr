<script lang="ts">
        import { onMount } from 'svelte';
        import { get } from 'svelte/store';
        import '../styles/global.scss';
        import '../styles/fonts.scss';
        import Cursor from '../components/atoms/Cursor.svelte';
        import NewYearFireworks from '../components/organisms/NewYearFireworks.svelte';
        import BackgroundSettings from '../components/organisms/BackgroundSettings.svelte';
        import { mountSeasonal } from '../lib/background/seasonalCanvas';
        import AmbientGrid from '../components/organisms/AmbientGrid.svelte';
        import { preferences, regular, resolveEffect, seasonalEffect, activeEffect } from '../lib/background/preferences';
        import type { Effect, Preferences } from '../lib/background/preferences';
        import { referenceEffects } from '../lib/background/referenceEffects';
        import { mountEngine } from '../lib/background/engine';
        let settingsHost:HTMLElement|null=null;
        let calendarDate=new Date();
        function portal(node:HTMLElement,host:HTMLElement|null){const parent=node.parentNode!;const marker=document.createComment('background');parent.insertBefore(marker,node);function move(target:HTMLElement|null){if(target)target.prepend(node);else marker.parentNode?.insertBefore(node,marker.nextSibling);}move(host);return{update:move,destroy(){move(null);marker.remove();}};}
        let randomEffect: Effect = 'space';
        let ambientCanvas: HTMLCanvasElement;
        let effective: Effect | 'none' = 'none';
        let mounted=false;
        let activeMode='';
        let stopEngine: (()=>void)|undefined;
        let stopSeasonal: (()=>void)|undefined;
        $: effective = resolveEffect($preferences, calendarDate, randomEffect);
        $: activeEffect.set(effective);
        $: if(mounted && ambientCanvas && effective!==activeMode){ stopEngine?.(); ambientCanvas.getContext('2d')?.clearRect(0,0,ambientCanvas.width,ambientCanvas.height); activeMode=effective; stopSeasonal?.(); if(effective==='winter'||effective==='halloween')stopSeasonal=mountSeasonal(ambientCanvas,effective==='winter'?'snow':'halloween',()=>$preferences.reducedMotion); if(effective!=='none'&&effective!=='snow'&&effective!=='winter'&&effective!=='fireworks'&&effective!=='halloween'){ stopEngine=mountEngine(ambientCanvas,referenceEffects(effective),()=>$preferences.speed,()=>$preferences.parallax,()=>$preferences.reducedMotion); } }
        function chooseRandom(){const options=regular.filter(x=>x!==randomEffect);randomEffect=options[Math.floor(Math.random()*options.length)];try{localStorage.setItem('9cr.random.effect',randomEffect);localStorage.setItem('9cr.random.at',String(Date.now()));}catch{}}
        import { playSharedSFX } from '../util/audio';

        let loading = true;
        let playSFX: (() => void) | undefined;
        let showBackTop = false;
        let scrollTimeout: ReturnType<typeof setTimeout>;

        onMount(() => {
                mounted=true;
                const seasonKey='9cr.background.activeSeason';
                let previousSeason: Effect|undefined;
                try { const savedSeason=localStorage.getItem(seasonKey); if(savedSeason)previousSeason=savedSeason as Effect; } catch {}
                function checkSeason(now:Date){
                        const p=get(preferences);
                        const nextSeason=p.seasonal ? seasonalEffect(now) : undefined;
                        const ended=p.seasonal && !!previousSeason && !nextSeason;
                        if(ended && p.background==='random')chooseRandom();
                        previousSeason=nextSeason;
                        try{if(nextSeason)localStorage.setItem(seasonKey,nextSeason);else localStorage.removeItem(seasonKey);}catch{}
                        calendarDate=now;
                        return ended;
                }
                function refreshRandom(now:Date,launch=false){
                        const p=get(preferences);
                        if(p.background!=='random')return;
                        try {
                                const saved=localStorage.getItem('9cr.random.effect');
                                const last=Number(localStorage.getItem('9cr.random.at'));
                                const period=p.randomInterval==='daily'?86400000:259200000;
                                if(regular.includes(saved as typeof regular[number]))randomEffect=saved as Effect;
                                if(!last||(launch&&p.randomInterval==='launch')||(p.randomInterval!=='launch'&&now.getTime()-last>=period))chooseRandom();
                        }catch{if(launch)chooseRandom();}
                }
                const now=new Date();
                const ended=checkSeason(now);
                if(!ended)refreshRandom(now,true);
                const calendarTimer=setInterval(()=>{const now=new Date();if(!checkSeason(now))refreshRandom(now);},60000);
                const surface=(event:Event)=>{settingsHost=(event as CustomEvent<HTMLElement|null>).detail;};window.addEventListener('9cr:settings-surface',surface);
                const systemTheme=window.matchMedia('(prefers-color-scheme: dark)');
                const themeMeta=document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
                const syncBrowserTheme=()=>{
                        requestAnimationFrame(()=>{
                                const root=document.documentElement;
                                const styles=getComputedStyle(root);
                                const color=styles.getPropertyValue('--bg-color').trim() || styles.backgroundColor;
                                if(!color)return;
                                const activeTheme=get(preferences).theme;
                                root.style.colorScheme=activeTheme==='system'?(systemTheme.matches?'dark':'light'):activeTheme;
                                if(themeMeta)themeMeta.content=color;
                                // Keep the native Android status bar in sync when running inside Capacitor.
                                const capacitor = (window as Window & { Capacitor?: { Plugins?: { StatusBar?: { setBackgroundColor?: (options:{color:string})=>Promise<void>; setStyle?: (options:{style:'DARK'|'LIGHT'})=>Promise<void> } } } }).Capacitor;
                                const statusBar = capacitor?.Plugins?.StatusBar;
                                if(statusBar){
                                        const normalized = color.startsWith('#') ? color : '#1f1e1d';
                                        void statusBar.setBackgroundColor?.({color:normalized});
                                        void statusBar.setStyle?.({style:root.style.colorScheme==='dark'?'LIGHT':'DARK'});
                                }
                        });
                };
                const applyTheme=(p:Preferences)=>{
                        const root=document.documentElement;
                        if(p.theme==='system')root.removeAttribute('data-theme');
                        else root.dataset.theme=p.theme;
                        root.style.colorScheme=p.theme==='system'?(systemTheme.matches?'dark':'light'):p.theme;
                        syncBrowserTheme();
                };
                const stopPrefs=preferences.subscribe(applyTheme);
                const handleSystemThemeChange=()=>{if(get(preferences).theme==='system')applyTheme(get(preferences));};
                systemTheme.addEventListener('change',handleSystemThemeChange);
                playSFX = () => {
                        void playSharedSFX('/sounds/click.ogg');
                };

                if (document.readyState === 'complete') {
                        loading = false;
                } else {
                        window.addEventListener('load', () => {
                                loading = false;
                        }, { once: true });
                }

                const classes = document.body.classList;
                let resizeTimer: ReturnType<typeof setTimeout> | undefined;

                const handleResize = () => {
                        if (resizeTimer) clearTimeout(resizeTimer);
                        classes.add('stop-transitions');
                        resizeTimer = setTimeout(() => {
                                classes.remove('stop-transitions');
                                resizeTimer = undefined;
                        }, 120);
                };

                const handleScroll = () => {
                        if (window.scrollY > 300) {
                                showBackTop = true;
                                clearTimeout(scrollTimeout);
                                scrollTimeout = setTimeout(() => {
                                        showBackTop = false;
                                }, 1500);
                        } else {
                                showBackTop = false;
                                clearTimeout(scrollTimeout);
                        }
                };

                window.addEventListener('resize', handleResize, { passive: true });
                window.addEventListener('scroll', handleScroll, { passive: true });

                return () => {
                        mounted=false;clearInterval(calendarTimer);stopEngine?.();stopSeasonal?.();stopPrefs();systemTheme.removeEventListener('change',handleSystemThemeChange);window.removeEventListener('9cr:settings-surface',surface);
                        window.removeEventListener('resize', handleResize);
                        window.removeEventListener('scroll', handleScroll);
                        if (resizeTimer) clearTimeout(resizeTimer);
                        clearTimeout(scrollTimeout);
                };
        });
</script>

<svelte:head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="og:title" content="9cr" />
        <meta content="https://i.postimg.cc/s2Hmshnf/1778611198152.jpg" property="og:image" />
        <meta property="og:description" content="Just a boy on the yellow brick road, searching for the viz!" />
        <meta name="twitter:image" itemprop="image" content="https://i.postimg.cc/s2Hmshnf/1778611198152.jpg" />
        <meta name="twitter:card" content="summary" />
        <title>9cr</title>
</svelte:head>

<svelte:window on:click={playSFX} />



{#if showBackTop}
        <button class="back-to-top" on:click={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="18 15 12 9 6 15"/>
                </svg>
        </button>
{/if}

<canvas bind:this={ambientCanvas} use:portal={settingsHost} class="ambient-background" aria-hidden="true"></canvas>
{#if effective === 'fireworks'}
        <NewYearFireworks host={settingsHost} />
{/if}
<BackgroundSettings />
<Cursor />
<span class:loading>
        <slot />
</span>

<style>
        .loading * { transition: none; }
        .ambient-background{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;}

        #particles {
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                z-index: 0; pointer-events: none;
        }

        .back-to-top {
                position: fixed; bottom: 2rem; right: 1.5rem;
                width: 44px; height: 44px; border-radius: 50%;
                background: var(--accent); border: none; color: white;
                cursor: pointer; display: flex; align-items: center; justify-content: center;
                z-index: 9998; box-shadow: 0 4px 15px rgba(0,0,0,0.3);
                animation: fadeInUp 0.3s ease;
                transition: transform 0.2s, filter 0.2s, opacity 0.3s;
        }

        .back-to-top:hover {
                transform: translateY(-3px); filter: brightness(1.15);
        }

        @media (max-width: 768px) {
                .back-to-top { bottom: 5rem; right: 1rem; width: 44px; height: 44px; }
        }

        @media (prefers-reduced-motion: reduce) {
                #particles { display: none; }
        }
</style>