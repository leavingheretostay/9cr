<script lang="ts">
 export let step=0; export let rtl=false; export let paper='#fff'; export let ink='#222';
 export let skip:()=>void=()=>{}; export let complete:()=>void=()=>{};
 $: side=step===3?'center':(step===1)!==rtl?'right':'left';
 $: hint=step===1?'Tap '+side+' edge or swipe '+(rtl?'right':'left')+' for next page.':step===2?'Tap '+side+' edge or swipe '+(rtl?'left':'right')+' to go back.':'Tap center to show controls, font settings, and bookmarks.';
</script>
{#if step>0}
<div class="guide" style:--paper={paper} style:--ink={ink}>
 <div class="edge {side}" aria-hidden="true"></div>
 <div class="hint" role="status"><small>STEP {step} OF 3</small><span>{hint}</span><div><button on:click={skip}>Skip</button>{#if step===3}<button on:click={complete}>Got it</button>{/if}</div></div>
</div>
{/if}
<style>
.guide{position:absolute;inset:0;z-index:7;pointer-events:none;font:500 13px/1.45 Inter,system-ui,sans-serif;color:var(--ink)}
.edge{position:absolute;inset:0;opacity:.45;animation:pulse 2s ease-in-out infinite alternate}
.edge.right{left:76%;border-right:3px solid #72b9bd;background:linear-gradient(90deg,transparent,#72b9bd30)}
.edge.left{right:76%;border-left:3px solid #72b9bd;background:linear-gradient(-90deg,transparent,#72b9bd30)}
.edge.center{inset:35% 25%;border:1px solid #72b9bd;border-radius:16px}
.hint{position:absolute;left:50%;top:68%;transform:translateX(-50%);width:max-content;max-width:80%;padding:12px 15px;border-radius:14px;background:var(--paper);color:var(--ink);border:1px solid #8885;box-shadow:0 4px 16px #0002;display:grid;gap:6px}
small{font-size:10px;opacity:.65}button{pointer-events:auto;color:inherit;background:transparent;border:1px solid #8885;border-radius:8px;padding:6px 12px;font:inherit;cursor:pointer}button+button{margin-left:8px}
@keyframes pulse{from{opacity:.25}to{opacity:.75}}
@media(prefers-reduced-motion:reduce){.edge{animation:none;opacity:.4}}
</style>