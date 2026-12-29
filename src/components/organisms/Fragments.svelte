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
        <h2>fragments</h2>
        <div class="deck" role="region" aria-label="Swipe through quotes" tabindex="0" on:keydown={keys} on:pointerdown={down} on:pointermove={motion} on:pointerup={up} on:pointercancel={cancel}>
        {#each order as i, position (i)}
        <div class="quote" class:top={position===0} class:departing={position===0 && leaving!==0} style={`--depth:${position}; --x:${position===0?(leaving?leaving*120:drag):0}px; --turn:${position===0?(leaving?leaving*12:drag/20):position%2? -4:4}deg; --visible:${position<3?1:0};`} aria-hidden={position!==0} inert={position!==0}><p>"I woke up from the daydream of my twenties in a cold sweat, anxious for all the lives I hadn't lived."</p><span class="quote-author">— Atticus</span><div class="quote-actions"><button class="action-btn" class:liked={liked[i]} on:click={() => handleLike(i)}><svg class="heart-icon" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span>{likes[i]}</span></button><button class="action-btn" on:click={() => setActiveSheet(i)}><svg class="comment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>{comments[i]?.length || 0}</span></button><button class="action-btn" on:click={() => sharePoem("Love each other or perish.", i)}><svg class="share-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button></div></div>{/each}
</div>
<div class="deck-controls"><button type="button" on:click={()=>move(-1)} aria-label="Swipe quote left">←</button><span aria-live="polite">{order[0]+1} / 6</span><button type="button" on:click={()=>move(1)} aria-label="Swipe quote right">→</button></div>
</section>

<style lang="scss">
        .poems { margin-top: 5rem; width: 100%; max-width: 700px; } .poems h2 { font-size: 2rem; margin-bottom: 2.5rem; }
        .quote { padding: 1.8rem; margin-bottom: 2rem; border: 1px solid rgba(0,0,0,0.08); border-radius: 18px; background: var(--elevation-one); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); box-shadow: 0 4px 16px rgba(0,0,0,0.04); }
        .quote p { line-height: 2rem; font-size: 1rem; white-space: pre-line; margin-bottom: 0.5rem; }
        .quote-author { display: block; opacity: 0.85; font-size: 0.9rem; font-style: italic; margin-bottom: 0.75rem; color: var(--text-secondary); }
        .quote-actions { display: flex; gap: 1.5rem; align-items: center; }
        .action-btn { display: flex; align-items: center; gap: 0.35rem; background: transparent; border: none; color: var(--text-secondary); cursor: pointer; padding: 0.25rem; font-size: 0.85rem; transition: color 0.2s; } .action-btn:hover { color: var(--text-primary); } .action-btn.liked { color: #ef4444; }
        .heart-icon, .comment-icon, .share-icon { width: 20px; height: 20px; } .heart-icon { fill: transparent; stroke: currentColor; stroke-width: 2; transition: all 0.3s ease; } .action-btn.liked .heart-icon { fill: #ef4444; stroke: #ef4444; animation: heartPop 0.4s ease; }
        @keyframes heartPop { 0% { transform: scale(1); } 30% { transform: scale(1.35); } 60% { transform: scale(0.85); } 100% { transform: scale(1); } }

        .poems { margin-top:3rem; max-width:620px; }
        .poems h2 { margin-bottom:1.5rem; }
        .deck { position:relative; display:grid; min-height:20rem; padding:1rem 1.4rem 2rem; isolation:isolate; touch-action:pan-y; outline-offset:4px; }
        .quote { grid-area:1/1; align-self:center; margin:0; min-height:15rem; display:flex; flex-direction:column; justify-content:center; position:relative; z-index:calc(10 - var(--depth)); opacity:var(--visible); pointer-events:none; border-color:color-mix(in srgb,var(--text-primary) 18%,transparent); transform:translate(calc(var(--x) + var(--depth)*5px),calc(var(--depth)*5px)) rotate(var(--turn)); transition:transform .26s ease,opacity .26s ease; }
        .quote.top { pointer-events:auto; touch-action:pan-y; cursor:grab; }
        .quote.departing { opacity:0; pointer-events:none; }
        .quote-actions { margin-top:.75rem; }
        .deck-controls { display:flex; justify-content:center; align-items:center; gap:1.5rem; color:var(--text-secondary); font-size:.75rem; }
        .deck-controls button { border:1px solid color-mix(in srgb,var(--text-primary) 20%,transparent); background:var(--elevation-one); color:var(--text-primary); border-radius:50%; width:2.4rem; height:2.4rem; cursor:pointer; }
        .deck-controls button:focus-visible,.deck:focus-visible { outline:2px solid var(--accent); }
        @media(max-width:600px){.deck{min-height:19rem;padding:1rem 1rem 1.5rem}.quote{padding:1.35rem;min-height:14rem}.poems{margin-top:2.5rem}}
        @media(prefers-reduced-motion:reduce){.quote{transition:none}}
</style>