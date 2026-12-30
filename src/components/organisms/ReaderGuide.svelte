<script lang="ts">
 export let step=0; export let rtl=false; export let paper='#fff'; export let ink='#222';
 export let skip:()=>void=()=>{}; export let complete:()=>void=()=>{};
 export let next:()=>void=()=>{}; export let previous:()=>void=()=>{}; export let menu:()=>void=()=>{};
 $: side=step===3?'center':(step===1)!==rtl?'right':'left';
 $: title=step===1?'Tap here to continue':step===2?'Tap here to go back':'Tap center for menu & settings';
 $: hint=step===1?'Ready for the next page? Tap the '+side+' edge—or swipe '+(rtl?'right':'left')+'—to turn forward.':step===2?'Missed a sentence? Tap the '+side+' edge—or swipe '+(rtl?'left':'right')+'—to flip back to the previous page.':'Reveal font size (Aa), brightness, themes, bookmarks, table of contents, and reader controls anytime.';
</script>
{#if step>0}
<div class="guide" style:--paper={paper} style:--ink={ink}>
 <div class="shade"></div><div class="zone {side}"></div>
 <div class="progress" aria-label={'Step '+step+' of 3'}>{#each [1,2,3] as n}<span class:active={step===n}></span>{/each}</div>
 <button class="skip" on:click={skip}>Skip</button>
 {#if step!==3}<div class="target {side}"><span></span><span></span><i></i></div>{/if}
 <div class="hint {side}" role="status">
  <small>STEP {step} OF 3</small><strong>{title}</strong><p>{hint}</p>
  <button class="primary" on:click={step===1?next:step===2?previous:menu}>{step===3?'Open Reader Menu':'Got it, next tip'}</button>
 </div>
</div>
{/if}
<style>
.guide{position:absolute;inset:0;z-index:7;pointer-events:none;font:500 15px/1.5 Inter,system-ui,sans-serif;color:var(--ink)}
.shade{position:absolute;inset:0;background:#10182770}
.zone{position:absolute;inset:0;background:#6e9fe04a;animation:pulse 2s ease-in-out infinite alternate}
.zone.left{right:65%;border-right:2px dashed #e5efff}
.zone.right{left:65%;border-left:2px dashed #e5efff}
.zone.center{left:27%;right:27%;border-inline:2px dashed #e5efff}
.progress{position:absolute;top:7%;left:6%;display:flex;gap:6px;align-items:center;padding:9px 12px;background:#10182766;border-radius:30px}
.progress span{width:7px;height:7px;border-radius:9px;background:#fff7}.progress .active{width:20px;background:#fff}
button{pointer-events:auto;font:inherit;cursor:pointer;border:0}
.skip{position:absolute;top:7%;right:6%;background:#10182799;color:white;padding:6px 17px;border-radius:24px}
.target{position:absolute;top:48%;width:22px;height:22px;transform:translate(-50%,-50%);display:grid;place-items:center}.target span,.target i{position:absolute;border-radius:50%;width:22px;height:22px}.target i{background:white;box-shadow:0 0 8px #6ea9ff99}.target span{border:2px solid #a9caff;background:#75a9ee40;animation:ripple 2.2s ease-out infinite}.target span:nth-child(2){animation-delay:1.1s}
.target.left{left:17.5%}.target.right{left:82.5%}
.hint{position:absolute;top:50%;transform:translateY(-50%);box-sizing:border-box;width:66%;max-width:340px;padding:22px;border-radius:22px;background:var(--paper);color:var(--ink);box-shadow:0 8px 28px #0003;display:grid;gap:9px;pointer-events:none}
.hint.left{left:calc(35% + 18px);right:auto;width:min(56%,340px)}.hint.right{right:calc(35% + 18px);left:auto;width:min(56%,340px)}.hint.center{left:10%;width:80%;max-width:none}
small{font-size:12px;font-weight:700;letter-spacing:.04em;color:#2476d4}
strong{font-size:22px;line-height:1.2;font-weight:700}
p{margin:0;font-size:15px;line-height:1.55;opacity:.78}
.primary{width:100%;margin-top:9px;padding:12px 8px;border-radius:15px;background:#2375df;color:white;font-size:15px;font-weight:650;line-height:1.3}
button:focus-visible{outline:2px solid #85baff;outline-offset:3px}
@keyframes pulse{from{opacity:.65}to{opacity:1}}@keyframes ripple{0%{transform:scale(1);opacity:.85}100%{transform:scale(3.2);opacity:0}}
@media(prefers-reduced-motion:reduce){.zone,.target span{animation:none}.target span{opacity:.35;transform:scale(1.6)}}
</style>