<script lang="ts">
 import { onDestroy, tick } from 'svelte';
 import art from '../../util/art.json';
 import { playSharedSFX } from '../../util/audio';
 type GalleryItem={name:string;src?:string;position?:string;subtitle?:string;commission?:boolean;tall?:boolean};
 const galleryArt:GalleryItem[]=[{name:'Portrait',src:'/art/my-photo.png',position:'center'},...art];
 let order=galleryArt.map((_,i)=>i), drag=0, startX=0, startY=0, leaving=0, pointer:number|null=null, moved=false, timer:ReturnType<typeof setTimeout>, zoom:number|null=null, closeButton:HTMLButtonElement, trigger:HTMLElement;
 function move(direction:number){if(leaving||galleryArt.length<2)return;void playSharedSFX('/sounds/paper.mp3',0.42);leaving=direction;timer=setTimeout(()=>{order=direction<0?[...order.slice(1),order[0]]:[order[order.length-1],...order.slice(0,-1)];drag=0;leaving=0;},260);}
 function down(e:PointerEvent){if(e.button!==0||zoom!==null)return;pointer=e.pointerId;startX=e.clientX;startY=e.clientY;drag=0;moved=false;}
 function motion(e:PointerEvent){if(pointer!==e.pointerId||leaving)return;const x=e.clientX-startX,y=e.clientY-startY;if(Math.abs(x)>Math.abs(y)&&Math.abs(x)>8){drag=x;moved=true;}}
 function up(e:PointerEvent){if(pointer!==e.pointerId)return;pointer=null;if(Math.abs(drag)>55)move(drag>0?1:-1);else drag=0;}
 function open(e:MouseEvent,i:number){if(moved){moved=false;return;}trigger=e.currentTarget as HTMLElement;zoom=i;void playSharedSFX('/sounds/paper.mp3',0.55);tick().then(()=>closeButton?.focus());}
 function close(){if(zoom===null)return;zoom=null;void playSharedSFX('/sounds/crumple.mp3',0.48);tick().then(()=>trigger?.focus());}
 function keys(e:KeyboardEvent){if(e.key==='Escape'&&zoom!==null){close();return;}if(zoom===null&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}}
 onDestroy(()=>clearTimeout(timer));
</script>
<svelte:window on:keydown={keys}/>
<div class="gallery">
 <div class="deck" role="region" aria-label="Swipe through artwork" on:pointerdown={down} on:pointermove={motion} on:pointerup={up} on:pointercancel={()=>{pointer=null;drag=0;}} >
 {#each order as i,pos (i)}
 <button class="art" class:top={pos===0} class:departing={pos===0&&leaving!==0} style={`--depth:${pos};--visible:${pos<3?1:0};--x:${pos===0?(leaving?leaving*140:drag):0}px;--turn:${pos===0?(leaving?leaving*12:drag/20):pos%2?-5:5}deg;--offset:${pos%2?-9:9}px;`} tabindex={pos===0?0:-1} aria-label={'Zoom '+galleryArt[i].name} on:click={(e)=>open(e,i)}><img src={(galleryArt[i].src||'/art/'+galleryArt[i].name+'.webp')} alt={galleryArt[i].name} draggable="false" style:object-position={galleryArt[i].position||'center'}/></button>
 {/each}
 </div>
 <div class="controls"><button on:click={()=>move(-1)} aria-label="Previous artwork">←</button><span aria-live="polite">{order[0]+1} / {galleryArt.length}</span><button on:click={()=>move(1)} aria-label="Next artwork">→</button></div>
</div>
{#if zoom!==null}
<div class="overlay" role="presentation" on:click={close}>
 <div class="viewer" role="dialog" aria-modal="true" aria-label={galleryArt[zoom].name} on:click|stopPropagation>
 <button bind:this={closeButton} class="close" aria-label="Close artwork" on:click={close}>×</button>
 <img src={(galleryArt[zoom].src||'/art/'+galleryArt[zoom].name+'.webp')} alt={galleryArt[zoom].name} on:contextmenu={(e)=>{if(zoom!==null&&galleryArt[zoom].commission)e.preventDefault();}}/>
 <p>{galleryArt[zoom].name}</p>{#if galleryArt[zoom].subtitle}<small>{galleryArt[zoom].subtitle}</small>{/if}
 </div>
</div>
{/if}
<style>
 .gallery{width:min(100%,620px);margin:auto}.deck{position:relative;display:grid;min-height:25rem;padding:1rem 2rem 2rem;isolation:isolate;touch-action:pan-y;overflow:hidden}.art{grid-area:1/1;align-self:center;justify-self:center;width:min(78%,310px);height:20rem;padding:0;border:1px solid #ffffff30;border-radius:16px;background:var(--elevation-one);overflow:hidden;opacity:var(--visible);z-index:calc(10 - var(--depth));pointer-events:none;transform:translate(calc(var(--x) + var(--depth)*var(--offset)),calc(var(--depth)*6px)) rotate(var(--turn));transition:transform .26s ease,opacity .26s ease;box-shadow:0 12px 28px #0005;cursor:grab}.art.top{pointer-events:auto}.art.departing{opacity:0;pointer-events:none}.art img{width:100%;height:100%;object-fit:cover;user-select:none}.controls{display:flex;justify-content:center;align-items:center;gap:1.5rem;color:var(--text-secondary)}.controls button,.close{border:1px solid #8885;background:var(--elevation-one);color:var(--text-primary);border-radius:50%;width:2.4rem;height:2.4rem;cursor:pointer}.overlay{position:fixed;inset:0;z-index:1000;background:#000b;backdrop-filter:blur(12px);display:grid;place-items:center;padding:20px}.viewer{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px;max-width:95vw;color:white}.viewer img{max-width:90vw;max-height:75vh;object-fit:contain;border-radius:10px}.viewer p{margin:0}.viewer small{color:#ddd}.close{position:absolute;right:0;top:-44px;font-size:24px}@media(max-width:600px){.deck{min-height:21rem;padding:1rem 1rem 2rem}.art{height:17rem;width:75%}}@media(prefers-reduced-motion:reduce){.art{transition:none}}
</style>