<script lang="ts">
        export let likes: number[] = [];
        export let liked: boolean[] = [];
        export let comments: { name: string; text: string }[][] = [];
        export let commentInputs: string[] = [];
        export let commentNames: string[] = [];
        export let activeSheet: number;
        export let longPressTimer: ReturnType<typeof setTimeout> | null;
        export let handleLike: (index: number) => void;
        export let postComment: (index: number) => void;
        export let sharePoem: (text: string, index: number) => void;
        export let setActiveSheet: (index: number) => void;
        export let startDeleteComment: (poem: number, index: number) => void;

        let order = [0,1,2,3,4,5];
        let drag = 0, startX = 0, startY = 0, leaving = 0;
        let pointer: number | null = null;
        let timer: ReturnType<typeof setTimeout>;
        function move(direction: number) {
                if (leaving) return;
                leaving = direction;
                timer = setTimeout(() => {
                        order = [...order.slice(1), order[0]];
                        drag = 0; leaving = 0;
                }, 260);
        }
        function down(e: PointerEvent) {
                if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
                pointer = e.pointerId; startX = e.clientX; startY = e.clientY; drag = 0;
        }
        function motion(e: PointerEvent) {
                if (pointer !== e.pointerId || leaving) return;
                const x = e.clientX-startX, y=e.clientY-startY;
                if (Math.abs(x)>Math.abs(y) && Math.abs(x)>8) { drag=x; e.preventDefault(); }
        }
        function up(e: PointerEvent) {
                if(pointer!==e.pointerId)return;
                pointer=null;
                if(Math.abs(drag)>55) move(drag>0?1:-1); else drag=0;
        }
        function cancel(){pointer=null;drag=0;}
        function keys(e:KeyboardEvent){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}}
        import { onDestroy } from 'svelte';
        onDestroy(()=>clearTimeout(timer));

</script>

<section id="fragments" class="poems wrapper">
        <h2>Daily Fragments</h2>
        <div class="deck" role="region" aria-label="Swipe through quotes" tabindex="0" on:keydown={keys} on:pointerdown={down} on:pointermove={motion} on:pointerup={up} on:pointercancel={cancel}>
        {#each order as i, position (i)}
        {#if i===0}<div class="quote" class:top={position===0} class:departing={position===0 && leaving!==0} style={`--depth:${position}; --x:${position===0?(leaving?leaving*120:drag):0}px; --turn:${position===0?(leaving?leaving*12:drag/20):position%2? -4:4}deg; --visible:${position<3?1:0};`} aria-hidden={position!==0} inert={position!==0}><p>"I woke up from the daydream of my twenties in a cold sweat, anxious for all the lives I hadn't lived."</p><span class="quote-author">— Atticus</span><div class="quote-actions"><button class="action-btn" class:liked={liked[0]} on:click={() => handleLike(0)}><svg class="heart-icon" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span>{likes[0]}</span></button><button class="action-btn" on:click={() => setActiveSheet(0)}><svg class="comment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>{comments[0]?.length || 0}</span></button><button class="action-btn" on:click={() => sharePoem('Love each other or perish.', 0)}><svg class="share-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button></div></div>{/if}
{#if i===1}<div class="quote" class:top={position===0} class:departing={position===0 && leaving!==0} style={`--depth:${position}; --x:${position===0?(leaving?leaving*120:drag):0}px; --turn:${position===0?(leaving?leaving*12:drag/20):position%2? -4:4}deg; --visible:${position<3?1:0};`} aria-hidden={position!==0} inert={position!==0}><p>"The finest souls are those who gulped pain and avoided making others taste it."</p><span class="quote-author">— Nizariat</span><div class="quote-actions"><button class="action-btn" class:liked={liked[1]} on:click={() => handleLike(1)}><svg class="heart-icon" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span>{likes[1]}</span></button><button class="action-btn" on:click={() => setActiveSheet(1)}><svg class="comment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>{comments[1]?.length || 0}</span></button><button class="action-btn" on:click={() => sharePoem('The finest souls are those who gulped pain and avoided making others taste it.', 1)}><svg class="share-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button></div></div>{/if}
{#if i===2}<div class="quote" class:top={position===0} class:departing={position===0 && leaving!==0} style={`--depth:${position}; --x:${position===0?(leaving?leaving*120:drag):0}px; --turn:${position===0?(leaving?leaving*12:drag/20):position%2? -4:4}deg; --visible:${position<3?1:0};`} aria-hidden={position!==0} inert={position!==0}><p>"Obsession is the price I pay for my flaws."</p><span class="quote-author">— 9cr</span><div class="quote-actions"><button class="action-btn" class:liked={liked[2]} on:click={() => handleLike(2)}><svg class="heart-icon" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span>{likes[2]}</span></button><button class="action-btn" on:click={() => setActiveSheet(2)}><svg class="comment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>{comments[2]?.length || 0}</span></button><button class="action-btn" on:click={() => sharePoem('Obsession is the price I pay for my flaws.', 2)}><svg class="share-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button></div></div>{/if}
{#if i===3}<div class="quote" class:top={position===0} class:departing={position===0 && leaving!==0} style={`--depth:${position}; --x:${position===0?(leaving?leaving*120:drag):0}px; --turn:${position===0?(leaving?leaving*12:drag/20):position%2? -4:4}deg; --visible:${position<3?1:0};`} aria-hidden={position!==0} inert={position!==0}><p>"Love one another, but make not a bond of love: Let it rather be a moving sea between the shores of your souls."</p><span class="quote-author">— Khalil Gibran</span><div class="quote-actions"><button class="action-btn" class:liked={liked[3]} on:click={() => handleLike(3)}><svg class="heart-icon" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span>{likes[3]}</span></button><button class="action-btn" on:click={() => setActiveSheet(3)}><svg class="comment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>{comments[3]?.length || 0}</span></button><button class="action-btn" on:click={() => sharePoem('Love one another, but make not a bond of love.', 3)}><svg class="share-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button></div></div>{/if}
{#if i===4}<div class="quote" class:top={position===0} class:departing={position===0 && leaving!==0} style={`--depth:${position}; --x:${position===0?(leaving?leaving*120:drag):0}px; --turn:${position===0?(leaving?leaving*12:drag/20):position%2? -4:4}deg; --visible:${position<3?1:0};`} aria-hidden={position!==0} inert={position!==0}><p>"Sometimes I am terrified of my intense hunger to live, because dying has always seemed like the easier option."</p><span class="quote-author">— Christopher Poindexter</span><div class="quote-actions"><button class="action-btn" class:liked={liked[4]} on:click={() => handleLike(4)}><svg class="heart-icon" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span>{likes[4]}</span></button><button class="action-btn" on:click={() => setActiveSheet(4)}><svg class="comment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>{comments[4]?.length || 0}</span></button><button class="action-btn" on:click={() => sharePoem('Sometimes I am terrified of my intense hunger to live...', 4)}><svg class="share-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button></div></div>{/if}
{#if i===5}<div class="quote" class:top={position===0} class:departing={position===0 && leaving!==0} style={`--depth:${position}; --x:${position===0?(leaving?leaving*120:drag):0}px; --turn:${position===0?(leaving?leaving*12:drag/20):position%2? -4:4}deg; --visible:${position<3?1:0};`} aria-hidden={position!==0} inert={position!==0}><p>"Having experienced both, I am not sure which is worse; intense feeling, or the absence of it."</p><span class="quote-author">— Margaret Atwood</span><div class="quote-actions"><button class="action-btn" class:liked={liked[5]} on:click={() => handleLike(5)}><svg class="heart-icon" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span>{likes[5]}</span></button><button class="action-btn" on:click={() => setActiveSheet(5)}><svg class="comment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>{comments[5]?.length || 0}</span></button><button class="action-btn" on:click={() => sharePoem('Having experienced both, I am not sure which is worse...', 5)}><svg class="share-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button></div></div>{/if}{/each}
</div>
<div class="deck-controls"><button type="button" on:click={()=>move(-1)} aria-label="Swipe quote left">←</button><span aria-live="polite">{order[0]+1} / 6</span><button type="button" on:click={()=>move(1)} aria-label="Swipe quote right">→</button></div>
</section>

<style lang="scss">
        .poems { margin-top: 3rem; max-width: 620px; }
        .poems h2 { margin-bottom: 1.5rem; }
        .deck { position: relative; display: grid; min-height: 20rem; padding: 1rem 1.4rem 2rem; isolation: isolate; perspective: 1200px; touch-action: pan-y; outline-offset: 4px; }
        .quote {
                grid-area: 1 / 1;
                padding: 1.8rem;
                align-self: center;
                margin: 0;
                min-height: 15rem;
                display: flex;
                flex-direction: column;
                justify-content: center;
                position: relative;
                z-index: calc(10 - var(--depth));
                opacity: var(--visible);
                pointer-events: none;
                overflow: hidden;
                border: 1px solid color-mix(in srgb, var(--text-primary) 17%, rgba(255,255,255,.22));
                border-radius: 22px;
                background: linear-gradient(145deg,
                        color-mix(in srgb, var(--bg-color) 72%, rgba(255,255,255,.18)),
                        color-mix(in srgb, var(--bg-color) 82%, transparent));
                -webkit-backdrop-filter: blur(24px) saturate(150%);
                backdrop-filter: blur(24px) saturate(150%);
                box-shadow:
                        0 22px 42px rgba(0,0,0,.14),
                        0 5px 13px rgba(0,0,0,.07),
                        inset 0 1px 0 rgba(255,255,255,.42),
                        inset 0 -1px 0 rgba(255,255,255,.08);
                transform: translate3d(calc(var(--x) + var(--depth)*5px), calc(var(--depth)*5px), calc(var(--depth)*-8px)) rotate(var(--turn)) rotateX(2deg);
                transition: transform .26s ease, opacity .26s ease, box-shadow .3s ease;
        }
        .quote::before {
                content: "";
                position: absolute;
                inset: 0 0 auto;
                height: 42%;
                pointer-events: none;
                background: linear-gradient(180deg, rgba(255,255,255,.16), rgba(255,255,255,0));
                opacity: .8;
        }
        .quote::after { content:""; position:absolute; left:1.2rem; right:1.2rem; bottom:0; height:5px; border-radius:50%; background:rgba(255,255,255,.18); filter:blur(3px); pointer-events:none; }
        .quote > * { position: relative; z-index: 1; }
        .quote p { line-height: 2rem; font-size: 1rem; white-space: pre-line; margin-bottom: .5rem; }
        .quote-author { display: block; opacity: .85; font-size: .9rem; font-style: italic; margin-bottom: .75rem; color: var(--text-secondary); }
        .quote.top { pointer-events: auto; touch-action: pan-y; cursor: grab; }
        .quote.departing { opacity: 0; pointer-events: none; }
        .quote-actions { display: flex; gap: 1.5rem; align-items: center; margin-top: .75rem; }
        .action-btn { display: flex; align-items: center; gap: .35rem; background: transparent; border: none; color: var(--text-secondary); cursor: pointer; padding: .25rem; font-size: .85rem; transition: color .2s; }
        .action-btn:hover { color: var(--text-primary); }
        .action-btn.liked { color: #ef4444; }
        .heart-icon, .comment-icon, .share-icon { width: 20px; height: 20px; }
        .heart-icon { fill: transparent; stroke: currentColor; stroke-width: 2; transition: all .3s ease; }
        .action-btn.liked .heart-icon { fill: #ef4444; stroke: #ef4444; animation: heartPop .4s ease; }
        @keyframes heartPop { 0% { transform: scale(1); } 30% { transform: scale(1.35); } 60% { transform: scale(.85); } 100% { transform: scale(1); } }
        .deck-controls { display: flex; justify-content: center; align-items: center; gap: 1.5rem; color: var(--text-secondary); font-size: .75rem; }
        .deck-controls button { border: 1px solid color-mix(in srgb, var(--text-primary) 20%, transparent); background: var(--elevation-one); color: var(--text-primary); border-radius: 50%; width: 2.4rem; height: 2.4rem; cursor: pointer; }
        .deck-controls button:focus-visible, .deck:focus-visible { outline: 2px solid var(--accent); }
        @media (hover: hover) and (pointer: fine) {
                .quote.top:hover { box-shadow: 0 18px 42px rgba(0,0,0,.16), 0 4px 12px rgba(0,0,0,.08), inset 0 1px 0 rgba(255,255,255,.42); }
        }
        @media (max-width: 600px) {
                .deck { min-height: 19rem; padding: 1rem 1rem 1.5rem; }
                .quote { padding: 1.35rem; min-height: 14rem; border-radius: 20px; }
                .poems { margin-top: 2.5rem; }
        }
        @media (prefers-reduced-motion: reduce) { .quote { transition: none; } }
</style>