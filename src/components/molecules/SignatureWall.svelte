<script lang="ts">
        import { createEventDispatcher, onMount } from 'svelte';
        import Tooltip from '../atoms/Tooltip.svelte';
        import type { FooterSignature } from '../../util/types';
        import {
                getSignatureInkOpacity,
                getSignatureOrder,
                getSignatureRotation
        } from '../../util/signatureVisuals';

        export let signatures: FooterSignature[] = [];
        export let hideAddButton = false;
        export let loading = false;
        export let errorMessage = '';

        const dispatch = createEventDispatcher<{ open: void }>();
        let signatureGridEl: HTMLDivElement | null = null;
        let gridColumns = 1;

        onMount(() => {
                updateGridColumns();
                window.addEventListener('resize', updateGridColumns);
                return () => window.removeEventListener('resize', updateGridColumns);
        });

        function updateGridColumns() {
                if (!signatureGridEl || typeof window === 'undefined') return;
                const computed = window.getComputedStyle(signatureGridEl).gridTemplateColumns;
                const columns = computed.split(' ').filter(Boolean).length;
                gridColumns = Math.max(1, columns || 1);
        }

        function getRowStagger(index: number): number {
                if (gridColumns <= 1) return 0;
                const row = Math.floor(index / gridColumns);
                return row % 2 === 1 ? 12 : 0;
        }

        function getSignatureTip(signature: FooterSignature): string {
                const message = signature.message?.trim();
                return message ? `[${signature.name}] ${message}` : signature.name;
        }

        function openSignatureFlow() {
                dispatch('open');
        }

        $: shuffledSignatures = [...signatures].sort(
                (a, b) => getSignatureOrder(a.id) - getSignatureOrder(b.id)
        );
</script>

<section id="signature-wall" class="wrapper signature-wall" aria-labelledby="signature-wall-title">
        <div class="signature-header">
                <div>
                        <h3 id="signature-wall-title" class="signature-name" aria-label="nasir">
                                <span class="char">n</span><span class="char long">a</span><span class="char">s</span><span class="char long">i</span><span class="char">r</span>
                        </h3>
                        <p>Sign my website!</p>
                </div>
                {#if !hideAddButton}
                        <button
                                type="button"
                                class="cta"
                                on:click={openSignatureFlow}
                                aria-label="Sign in or add your signature"
                        >
                                Add your signature &#8599;
                        </button>
                {:else}
                        <p class="signed-status" role="status">You’ve already signed. Thank you! ✦</p>
                {/if}
        </div>

        {#if errorMessage}
                <p class="notice error" role="alert">{errorMessage}</p>
        {/if}
        {#if loading}
                <p class="notice" role="status">Loading signatures…</p>
        {:else if signatures.length === 0}
                <p class="notice">No signatures yet :&#123;</p>
        {/if}

        <div class="signature-grid" aria-live="polite" bind:this={signatureGridEl}>
                {#each shuffledSignatures as signature, index (signature.id)}
                        <div
                                class="signature-cell"
                                style="--rotation: {getSignatureRotation(signature.id)}deg; --order: {getSignatureOrder(signature.id)}; --stagger-x: {getRowStagger(index)}px"
                        >
                                <Tooltip tip={getSignatureTip(signature)}>
                                        <div
                                                class="signature-item"
                                                role="img"
                                                aria-label="Signature by {signature.name}"
                                        >
                                                <span
                                                        class="signature-ink"
                                                        style="--signature-image: url('{signature.signature_data}'); --ink-opacity: {getSignatureInkOpacity(signature.id)}"
                                                ></span>
                                        </div>
                                </Tooltip>
                        </div>
                {/each}
        </div>
</section>

<style lang="scss">
        .signature-wall {
                margin-bottom: 2rem;
                @media (max-width: 768px) { margin-bottom: 1.1rem; }
        }

        .signature-header {
                display: flex;
                justify-content: space-between;
                gap: 1.25rem;
                align-items: center;
                margin-bottom: 2rem;

                .signature-name {
                        transform: scaleY(1.3);
                        transform-origin: left bottom;
                        line-height: 1;
                        font-size: clamp(2.35rem, 4vw, 2.8rem);
                        .char { display: inline-block; }
                }

                p { font-size: 0.95rem; }

                @media (max-width: 768px) {
                        flex-direction: column;
                        gap: 1rem;
                        margin-bottom: 1.5rem;
                        p { font-size: 0.82rem; }
                }
        }

        .notice {
                font-size: 0.9rem;
                margin-bottom: 0.75rem;
                color: var(--text-secondary);
        }

        .error { color: #ef4444; }
        .signed-status {
                color: var(--text-secondary);
                font-size: 0.85rem;
                font-family: var(--font-two);
        }

        .cta {
                font-family: var(--font-two);
                font-size: 1rem;
                padding: 0.7rem 1.1rem;
                border-radius: 12px;
                border: 1px solid var(--elevation-four);
                background: var(--elevation-one);
                color: var(--text-primary);
                cursor: pointer;
                transition: all 0.2s var(--bezier-one);

                &:hover { filter: brightness(108%); transform: translateY(-1px); }
                &:focus-visible {
                        outline: 2px solid var(--accent);
                        outline-offset: 3px;
                }

                @media (max-width: 768px) {
                        font-size: 0.85rem;
                        padding: 0.5rem 0.75rem;
                }
        }

        .signature-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
                gap: 0.35rem 0.55rem;
                align-items: center;
                min-height: 8.5rem;
                padding-right: 0.75rem;

                @media (max-width: 768px) {
                        grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
                        gap: 0.15rem 0.3rem;
                        min-height: 5.5rem;
                        padding-right: 0.45rem;
                }
        }

        .signature-cell {
                order: var(--order);
                display: flex;
                justify-content: center;
                transform: translateX(var(--stagger-x));
        }

        .signature-item {
                position: relative;
                padding: 0;
                margin: 0;
                border: 0;
                background: transparent;
                cursor: default;
                transform: rotate(var(--rotation));
                transition: transform 0.18s var(--bezier-one), filter 0.18s var(--bezier-one);
                will-change: transform;

                &:hover { transform: rotate(0deg); }
        }

        .signature-ink {
                display: block;
                width: clamp(92px, 15vw, 160px);
                height: 64px;
                background-color: var(--accent);
                -webkit-mask-image: var(--signature-image);
                mask-image: var(--signature-image);
                -webkit-mask-repeat: no-repeat;
                mask-repeat: no-repeat;
                -webkit-mask-position: center;
                mask-position: center;
                -webkit-mask-size: contain;
                mask-size: contain;
                opacity: var(--ink-opacity, 0.82);
                transition: filter 0.18s ease, opacity 0.18s ease;

                .signature-item:hover &, .signature-item:focus-visible & {
                        filter: brightness(1.08) saturate(1.2);
                        opacity: 1;
                }

                @media (max-width: 768px) {
                        width: clamp(70px, 20vw, 106px);
                        height: 42px;
                }
        }
</style>
