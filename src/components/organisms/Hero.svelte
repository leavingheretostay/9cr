<script>
        import HeroImage from '../../components/atoms/HeroImage.svelte';
        import Button from '../atoms/Button.svelte';
        import Socials from '../molecules/Socials.svelte';
        import { createEventDispatcher } from 'svelte';

        const dispatch = createEventDispatcher();

        function handleClick() {
                dispatch('cinematic');
        }
</script>

<section id="home" class="wrapper">
        <div class="hero-top">
                <span class="floating-tag">✦ Just a boy on the yellow brick road<br />searching for the wiz ✦</span>
        </div>
        <div class="hero-copy">
                <div class="edition"><span>01 / 9CR</span><span>PERSONAL INDEX · 2026</span></div>
                <p class="hero-kicker"><span class="kicker-dot"></span> PHYSICS · POETRY · THE WEB</p>
                <h1 aria-label="Nasir">
                        <span class="char">N</span><span class="char long">a</span><span class="char">s</span><span
                                class="char long">i</span
                        ><span class="char">r</span>
                </h1>
                <h4>Physical science at KU.<br /><span class="hero-line">Drawn to silence, poetry, atoms,</span><br /><span class="hero-line">and everything they become.</span></h4>
                <div class="socials">
                        <Socials />
                </div>
                <Button side on:click={handleClick}>Anyway, here ↓</Button>
        </div>
        <HeroImage />
</section>

<style lang="scss">
        @import '../../styles/mixins.scss';

        section {
                isolation: isolate;
                scroll-margin-top: 8rem;
                gap: clamp(1.5rem, 4vw, 3rem);
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 5.75rem;
                margin-top: 7rem;
                position: relative;

                &::before {
                        content: "";
                        position: absolute;
                        z-index: -1;
                        width: min(58vw, 42rem);
                        aspect-ratio: 1;
                        left: -12%;
                        top: -22%;
                        border-radius: 50%;
                        background: radial-gradient(circle, var(--accent-opacity) 0%, transparent 68%);
                        opacity: 0.42;
                        pointer-events: none;
                }

                @media screen and (max-width: 868px) {
                        margin-top: 4rem;
                }

                @media screen and (max-width: 768px) {
                        margin-bottom: 2.75rem;
                }

                @media screen and (max-width: 500px) {
                        display: block;
                }
        }

        .hero-top {
                position: absolute;
                top: -1.8rem;              /* lowered from -2.8rem → more breathing room above the name */
                left: 50%;
                transform: translateX(-50%);
                z-index: 1;
                width: 100%;
                text-align: center;
                padding: 0 1rem;
                
                @media screen and (max-width: 868px) {
                        top: -2.5rem;         /* tablet – unchanged */
                }
                @media screen and (max-width: 600px) {
                        top: -3.2rem;
                }
        }

        .floating-tag {
                font-family: var(--font-one);
                font-size: 0.75rem;
                color: var(--accent);
                opacity: 0.5;
                letter-spacing: 1.5px;
                text-transform: lowercase;
                animation: floatTag 4s ease-in-out infinite;
                line-height: 1.3;
                display: inline-block;
                max-width: 90vw;
                
                @media screen and (max-width: 600px) {
                        font-size: 0.85rem;
                }
                @media screen and (max-width: 400px) {
                        font-size: 0.78rem;
                }
        }

        @keyframes floatTag {
                0%, 100% { transform: translateY(0); opacity: 0.45; }
                50%      { transform: translateY(-4px); opacity: 0.6; }
        }

        .hero-copy {
                min-width: 0;
                flex: 1 1 54%;
                position: relative;
                z-index: 2;
        }

        .hero-kicker {
                display: flex;
                align-items: center;
                gap: 0.55rem;
                margin-bottom: 0.6rem;
                font: 600 0.68rem/1.4 var(--font-two);
                letter-spacing: 0.12em;
                color: var(--text-secondary);
                opacity: 0.82;
        }

        .kicker-dot {
                width: 0.42rem;
                height: 0.42rem;
                border-radius: 50%;
                background: var(--accent);
                box-shadow: 0 0 0.85rem var(--accent-opacity);
                flex: 0 0 auto;
        }

        .hero-line { display: inline; }

        .socials {
                margin-top: 1.1rem;
                margin-bottom: 1.45rem;
                max-width: 22rem;
        }

        h4 {
                margin-top: 1.1rem;
                max-width: 34rem;
                font-size: clamp(1.15rem, 2.1vw, 1.55rem);
                line-height: 1.5;
                letter-spacing: -0.035em;
        }

        h1 {
                transform: scaleY(1.12);
                line-height: 1.12;
                font-size: clamp(4.8rem, 9.5vw, 7.8rem);
                letter-spacing: -0.09em;

                .char.long { color: var(--accent); }

                .char {
                        display: inline-block;
                        animation: header-flicker 0.45s linear 2;
                        animation-fill-mode: forwards;
                }

                .char:nth-child(1) { animation-delay: 0.05s; }
                .char:nth-child(2) { animation-delay: 0.06s; }
                .char:nth-child(3) { animation-delay: 0.1s; }
                .char:nth-child(4) { animation-delay: 0.14s; }
                .char:nth-child(5) { animation-delay: 0.18s; }

                .char.long {
                        animation-name: header-flicker-long;
                        animation-duration: 0.9s;
                }
        }

        h4::before {
                @include outlineText(
                        $content: '///',
                        $translateX: -95%,
                        $translateY: -75%,
                        $letterSpacing: -0.1em
                );
        }

        @keyframes header-flicker {
                0%, 100% { opacity: 1; filter: brightness(1); }
                6% { opacity: 0.35; filter: brightness(0.7); }
                10% { opacity: 1; }
                18% { opacity: 0.55; }
                22%, 62% { opacity: 1; }
                66% { opacity: 0.45; }
                70% { opacity: 1; }
                92% { opacity: 0.7; }
        }

        @keyframes header-flicker-long {
                0%, 100% { opacity: 1; filter: brightness(1); }
                4%, 8% { opacity: 0.3; filter: brightness(0.6); }
                12%, 22% { opacity: 1; }
                28% { opacity: 0.25; }
                34%, 44% { opacity: 1; }
                52% { opacity: 0.4; }
                60%, 74% { opacity: 1; }
                82% { opacity: 0.35; }
                90% { opacity: 1; }
        }

        @media screen and (max-width: 1240px) {
                h1 {
                        min-height: 0;
                        font-size: clamp(4.4rem, 9.5vw, 6.4rem);
                        line-height: 1.08;
                }
                h4 {
                        min-height: 0;
                        font-size: clamp(1.2rem, 2.4vw, 1.5rem);
                }
        }

        @media screen and (max-width: 500px) {
                section {
                        margin-top: 5.5rem;
                        margin-bottom: 2.5rem;
                        gap: 1.5rem;
                }

                section::before {
                        width: 95vw;
                        left: -28%;
                        top: -8%;
                }

                .hero-copy { width: 100%; }

                .hero-kicker { font-size: 0.6rem; margin-bottom: 0.9rem; }

                h1 {
                        font-size: clamp(4rem, 18vw, 6rem);
                        line-height: 1.05;
                }

                h4 {
                        font-size: clamp(1.05rem, 4.8vw, 1.3rem);
                        line-height: 1.55;
                        max-width: 34rem;
                }

                .floating-tag {
                        max-width: 100%;
                        letter-spacing: 0.04em;
                        overflow-wrap: anywhere;
                }

                .socials {
                        margin-top: 0.8rem;
                        margin-bottom: 1.25rem;
                }
        }

        @media screen and (max-width: 360px) {
                .hero-top {
                        padding-inline: 0.25rem;
                }

                .floating-tag {
                        font-size: 0.72rem;
                }
        }

        /* Editorial hero: deliberate rhythm and readable display type. */
        section { margin-top: clamp(6rem, 12vw, 9rem); gap: clamp(2.5rem, 6vw, 5rem); }
        .floating-tag { font-family: "Geist Pixel", monospace; letter-spacing: 0.06em; opacity: 0.65; }
        .hero-kicker { margin-bottom: 1rem; letter-spacing: 0.1em; }
        h1 { transform: none; font-weight: 600; letter-spacing: -0.075em; line-height: 0.98; }
        h4 { margin-top: 1.5rem; line-height: 1.45; font-weight: 400; }
        .socials { margin-top: 1.5rem; margin-bottom: 1.75rem; }
        @media (max-width: 500px) {
                section { margin-top: 6.5rem; margin-bottom: 3.75rem; }
                .hero-kicker { margin-bottom: 0.8rem; }
                h1 { font-size: clamp(4.2rem, 19vw, 6rem); }
                h4 { margin-top: 1.25rem; font-size: 1.15rem; line-height: 1.55; }
        }

        /* Component-level redesign: intentionally visible in the first viewport. */
        section#home { padding: 2rem; border: 1px solid color-mix(in srgb,var(--text-primary) 18%,transparent); border-radius: 2rem; background: linear-gradient(135deg,var(--elevation-one),transparent 70%); }
        .edition { display:flex; justify-content:space-between; gap:1rem; border-bottom:1px solid color-mix(in srgb,var(--text-primary) 20%,transparent); padding-bottom:1rem; margin-bottom:2rem; color:var(--text-secondary); font: 500 .68rem/1.4 var(--font-two); letter-spacing:.06em; }
        .hero-copy h1 { font-family:"Space Grotesk",sans-serif; font-size:clamp(4rem,10vw,8rem); font-weight:700; }
        @media(max-width:500px){section#home {padding:1.25rem;border-radius:1.4rem;display:block;} .edition {margin-bottom:1.5rem;} .hero-copy h1 {font-size:clamp(3.5rem,17vw,5rem);} }

</style>