<script lang="ts">
    import Nav from '../atoms/Nav.svelte';
    import { createEventDispatcher, onMount } from 'svelte';
    import { startSnow } from '../../util/snow';
    import { preferences } from '../../lib/background/preferences';

    let y = 0;
    let bar: HTMLDivElement;
    let activeSection = 'home';

    const dispatch = createEventDispatcher();

    onMount(() => {
        updateActiveSection();
        let stop: (() => void) | undefined;
        const unsubscribe = preferences.subscribe(p => {
            if (p.background !== 'snow') { stop?.(); stop = undefined; }
            else if (!stop) stop = startSnow(bar);
        });
        return () => { unsubscribe(); stop?.(); };
    });

    function openMuseum() {
        dispatch('museum');
    }

    function updateActiveSection() {
        const sections = [
            { id: 'home', el: document.getElementById('home') },
            { id: 'music', el: document.getElementById('music') },
            { id: 'fragments', el: document.getElementById('fragments') },
            { id: 'books', el: document.getElementById('books') },
            { id: 'museum', el: document.getElementById('aw') },
            { id: 'code', el: document.getElementById('code') }
        ];

        let current = 'home';

        for (const section of sections) {
            if (section.el) {
                const rect = section.el.getBoundingClientRect();

                if (rect.top <= 120) {
                    current = section.id;
                }
            }
        }

        activeSection = current;
    }

    $: if (typeof window !== 'undefined' && y >= 0) {
        updateActiveSection();
    }
</script>

<nav>
    <div
        bind:this={bar}
        class="nav-container"
        class:scrolled={y > 20}
    >
        <ul>
            <Nav href="#home" section="/" isSelected={activeSection === 'home'}>
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="var(--accent)" viewBox="0 0 24 24">
                    <path fill="none" d="M0 0h24v24H0z"/>
                    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
                </svg>
            </Nav>

            <Nav href="#music" section="Music" isSelected={activeSection === 'music'}>
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="var(--accent)" viewBox="0 0 24 24">
                    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                </svg>
            </Nav>

            <Nav href="#fragments" section="Fragments" isSelected={activeSection === 'fragments'}>
                <svg xmlns="http://www.w3.org/2000/svg" height="22px" viewBox="0 -960 960 960" width="22px" fill="var(--accent)">
                    <path d="M440-91 160-252q-19-11-29.5-29T120-321v-318q0-22 10.5-40t29.5-29l280-161q19-11 40-11t40 11l280 161q19 11 29.5 29t10.5 40v318q0 22-10.5 40T800-252L520-91q-19 11-40 11t-40-11Zm0-366v274l40 23 40-23v-274l240-139v-42l-43-25-237 137-237-137-43 25v42l240 139Z"/>
                </svg>
            </Nav>

            <Nav href="#books" section="Books" isSelected={activeSection === 'books'}>
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="var(--accent)" viewBox="0 0 24 24">
                    <path fill="none" d="M0 0h24v24H0z"/>
                    <path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H8V4h12v12zM10 9h8v2h-8V9zm0 3h4v2h-4v-2zm0-6h8v2h-8V6z"/>
                </svg>
            </Nav>

            <Nav
                href="#aw"
                section="Museum"
                isSelected={activeSection === 'museum'}
                on:click={openMuseum}
            >
                <svg xmlns="http://www.w3.org/2000/svg" height="22px" viewBox="0 -960 960 960" width="22px" fill="var(--accent)">
                    <path d="M160-80q-33 0-56.5-23.5T80-160v-480q0-33 23.5-56.5T160-720h160l160-160 160 160h160q33 0 56.5 23.5T880-640v480q0 33-23.5 56.5T800-80H160Zm80-160h480L570-440 450-280l-90-120-120 160Zm502.5-217.5Q760-475 760-500t-17.5-42.5Q725-560 700-560t-42.5 17.5Q640-525 640-500t17.5 42.5Q675-440 700-440t42.5-17.5ZM404-720h152l-76-76-76 76Z"/>
                </svg>
            </Nav>

            <Nav href="#code" section="OSS" isSelected={activeSection === 'code'}>
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" fill="var(--accent)" />
                    <path d="M9 9L7 12L9 15" fill="none" stroke="var(--bg-color)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    <path d="M15 9L17 12L15 15" fill="none" stroke="var(--bg-color)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
            </Nav>
            <li class="settings-item"><button type="button" class="settings-button" aria-label="Settings" title="Settings" on:click={(e) => window.dispatchEvent(new CustomEvent('9cr:open-settings', { detail: e.currentTarget }))}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.93 4.93l2.12 2.12m9.9 9.9 2.12 2.12m0-14.14-2.12 2.12m-9.9 9.9-2.12 2.12"/></svg></button></li>
        </ul>
    </div>
</nav>

<svelte:window bind:scrollY={y} on:scroll={updateActiveSection} />

<style lang="scss">
    nav {
        display: flex;
        align-items: center;
        justify-content: center;
        position: fixed;
        top: 0.75rem;
        left: 0;
        right: 0;
        z-index: 15;
    }

    .nav-container {
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--elevation-one);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 44px;
        padding: 0.5rem 1.5rem;
        width: 90%;
        max-width: 520px;
        margin: 0 auto;
        transition: all 0.4s ease;

        ul {
            display: flex;
            justify-content: space-between;
            width: 100%;
            margin: 0;
            padding: 0;
        }
    }

    .settings-item { list-style:none; }
    .settings-button { display:grid; place-items:center; width:42px; height:42px; border:0; border-radius:50%; background:transparent; color:var(--accent); cursor:pointer; transition:background .2s,transform .2s; }
    .settings-button:hover { background:var(--accent-opacity); transform:rotate(20deg); }
    .settings-button:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
    @media(max-width:868px){.settings-button{width:38px;height:38px}.nav-container ul{gap:clamp(0px,1.2vw,0.5rem)!important}.nav-container{max-width:calc(100vw - 1rem);box-sizing:border-box}}
    .scrolled {
        background: var(--elevation-two);
        box-shadow: 0 4px 24px rgba(0,0,0,0.3);
        border-color: rgba(255,255,255,0.12);
    }

    @media (max-width: 868px) {
        nav {
            top: auto;
            bottom: 0.5rem;
        }

        .nav-container {
            border-radius: 40px;
            padding: 0.4rem 0.7rem;
            width: auto;
            max-width: calc(100vw - 1rem);

            ul {
                gap: 0.5rem;
                justify-content: center;
            }
        }
    }
</style>