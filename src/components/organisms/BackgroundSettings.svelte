<script lang="ts">
 import {preferences,initializePreferences} from '../../lib/background/preferences';
 import {onMount,tick} from 'svelte';
 let dialog:HTMLDialogElement;let trigger:HTMLElement|null=null;let tab:'home'|'appearance'|'motion'='home';let picker=false;let search='';
 const backgrounds=[{id:'none',name:'None',description:'Quiet, distraction-free reading'},{id:'grid',name:'Grid',description:'Animated flowing dot grid'},{id:'snow',name:'Snow',description:'The existing 9CR snowfall'}] as const;
 onMount(()=>{const stop=initializePreferences(localStorage);const handler=(event:Event)=>{trigger=(event as CustomEvent).detail;tab='home';picker=false;search='';open();};window.addEventListener('9cr:open-settings',handler);return()=>{window.removeEventListener('9cr:open-settings',handler);stop();};});
 async function open(){if(!dialog.open){dialog.showModal();await tick();dialog.querySelector<HTMLElement>('[data-close]')?.focus();}}
 function close(){if(picker){picker=false;return;}if(tab!=='home'){tab='home';return;}dialog.close();trigger?.focus();}
 function choose(background:'none'|'grid'|'snow'){preferences.update(p=>({...p,background,seasonal:false}));picker=false;}
 function changeTab(value:'appearance'|'motion'){tab=value;picker=false;}
</script>
<dialog bind:this={dialog} on:click={(e)=>{if(e.target===dialog)close();}} on:cancel|preventDefault={close} aria-labelledby="settings-title">
 <div class="shell">
 <header><div><span class="eyebrow">9CR / PREFERENCES</span><h2 id="settings-title">{picker?'Background animation':tab==='home'?'Settings':tab==='appearance'?'Appearance':'Motion'}</h2></div><button class="close" data-close aria-label={picker||tab!=='home'?'Go back':'Close settings'} on:click={close}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>
 <div class="layout">
 {#if tab==='home'}<label class="search"><span aria-hidden="true">⌕</span><input type="search" placeholder="Search settings" aria-label="Search settings" bind:value={search}/></label>{/if}
 {#if tab==='home'}<nav aria-label="Settings categories">{#if !search.trim()||'appearance background animation atmosphere'.includes(search.toLowerCase())}<button class:active={tab==='appearance'} aria-pressed={tab==='appearance'} on:click={()=>changeTab('appearance')}><span class="nav-icon">◐</span><span>Appearance<small>Background &amp; atmosphere</small></span></button>{/if}{#if !search.trim()||'motion movement accessibility speed parallax'.includes(search.toLowerCase())}<button class:active={tab==='motion'} aria-pressed={tab==='motion'} on:click={()=>changeTab('motion')}><span class="nav-icon">⌁</span><span>Motion<small>Movement &amp; accessibility</small></span></button>{/if}{#if search.trim()&&!('appearance background animation atmosphere motion movement accessibility speed parallax'.includes(search.toLowerCase()))}<p>No settings found.</p>{/if}</nav>{/if}
 {#if tab!=='home'}<section>
 {#if picker}
 <h3>Background animation</h3><p>Choose the atmosphere behind your reading space.</p>
 <div class="choices">{#each backgrounds as bg}<button class="tile" aria-pressed={$preferences.background===bg.id} on:click={()=>choose(bg.id)}><span class={'preview '+bg.id}><span></span></span><span class="tile-copy"><strong>{bg.name}</strong><small>{bg.description}</small></span>{#if $preferences.background===bg.id}<span class="check">✓</span>{/if}</button>{/each}</div>
 {:else if tab==='appearance'}
 <h3>Appearance</h3><p>Make the space around your books feel like yours.</p>
 <div class="group"><div class="group-title">ATMOSPHERE</div><button class="setting-row" on:click={()=>picker=true}><span class="row-icon">◌</span><span class="row-copy"><strong>Background animation</strong><small>Choose your ambient animation</small></span><span class="value">{backgrounds.find(b=>b.id===$preferences.background)?.name ?? 'None'}</span><span class="arrow">›</span></button></div>
 {:else}
 <h3>Motion</h3><p>Control how the background moves and responds.</p>
 <div class="group"><div class="group-title">ANIMATION</div><label class="setting-row"><span class="row-icon">⌖</span><span class="row-copy"><strong>Parallax</strong><small>Let the grid follow your movement</small></span><input type="checkbox" checked={$preferences.parallax} role="switch" on:change={(e)=>preferences.update(p=>({...p,parallax:e.currentTarget.checked}))}/></label><label class="setting-row"><span class="row-icon">◒</span><span class="row-copy"><strong>Reduce motion</strong><small>Keep supported animations still</small></span><input type="checkbox" checked={$preferences.reducedMotion} role="switch" on:change={(e)=>preferences.update(p=>({...p,reducedMotion:e.currentTarget.checked}))}/></label><label class="speed"><span><strong>Animation speed</strong><output>{$preferences.speed.toFixed(1)}×</output></span><input type="range" min="0" max="2" step=".1" value={$preferences.speed} on:input={(e)=>preferences.update(p=>({...p,speed:Number(e.currentTarget.value)}))}/></label></div><p class="motion-note">Motion controls currently apply to the grid engine.</p>
 {/if}
 </section>{/if}</div><footer>Changes are saved automatically on this device.</footer>
 </div>
</dialog>
<style>
 dialog{--panel:var(--bg-color);--line:color-mix(in srgb,var(--text-secondary) 22%,transparent);--muted:var(--text-secondary);--surface:color-mix(in srgb,var(--bg-color) 93%,var(--text-secondary));position:fixed;inset:0;margin:0;box-sizing:border-box;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;border:0;border-radius:0;background:var(--bg-color);color:var(--text-primary);padding:0;z-index:10000;font-family:Inter,system-ui,sans-serif;letter-spacing:normal}
 dialog::backdrop{background:var(--bg-color)}
 .shell{display:flex;flex-direction:column;height:100%;height:100dvh;max-height:none}header{display:flex;justify-content:space-between;align-items:center;padding:24px 28px 20px;border-bottom:1px solid var(--line)}.eyebrow{font-size:10px;letter-spacing:.16em;opacity:.55}h2{font-size:28px;letter-spacing:-.04em;margin:5px 0 0}h3{font-size:24px;letter-spacing:-.03em;margin:0 0 6px}p{opacity:.65;font-size:14px;margin:0 0 26px}button{font:inherit;color:inherit;cursor:pointer}.close{display:grid;place-items:center;width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:transparent}.close:hover{background:var(--line)}
 .search{display:flex;align-items:center;gap:12px;max-width:680px;margin:20px auto 0;padding:0 20px;height:56px;border-radius:28px;background:var(--surface);color:var(--text-secondary)}.search input{flex:1;min-width:0;border:0;background:none;color:var(--text-primary);font:400 16px Inter,system-ui,sans-serif;outline:none}.layout{display:block;flex:1;min-height:0;overflow:auto;overscroll-behavior:contain}nav{display:flex;flex-direction:column;gap:3px;padding:20px;max-width:720px;margin:auto}nav button{display:flex;gap:16px;align-items:center;width:100%;min-height:72px;border:1px solid var(--line);border-radius:6px;background:var(--surface);padding:16px;text-align:left}nav button:first-child{border-radius:22px 22px 6px 6px}nav button:last-child{border-radius:6px 6px 22px 22px}nav button.active{background:color-mix(in srgb,var(--accent) 13%,transparent);color:var(--accent)}nav small{display:block;font-size:10px;opacity:.65;margin-top:3px}.nav-icon{font-size:22px;width:24px;text-align:center}section{padding:26px 20px;min-width:0;max-width:720px;margin:auto}section:empty{display:none}.group{border:1px solid var(--line);border-radius:16px;overflow:hidden}.group-title{padding:14px 16px 5px;font-size:10px;letter-spacing:.12em;opacity:.6}.setting-row{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;border:0;background:transparent;text-align:left}.setting-row+.setting-row{border-top:1px solid var(--line)}button.setting-row:hover{background:color-mix(in srgb,var(--accent) 8%,transparent)}.row-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--accent);font-size:20px}.row-copy{flex:1;min-width:0}.row-copy strong,.row-copy small{display:block}.row-copy strong{font-size:14px}.row-copy small{font-size:12px;opacity:.6;margin-top:4px}.value{font-size:13px;opacity:.7}.arrow{font-size:24px;opacity:.5}input{accent-color:var(--accent)}.speed{display:block;padding:16px;border-top:1px solid var(--line);font-size:14px}.speed span{display:flex;justify-content:space-between}.speed input{width:100%;margin:18px 0 4px}.back{border:0;background:none;color:var(--accent);padding:0;margin:0 0 18px}.choices{display:grid;gap:10px}.tile{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:14px;background:transparent;padding:8px;text-align:left}.tile[aria-pressed=true]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 7%,transparent)}.preview{width:76px;height:52px;border-radius:9px;flex:none;background:#171720}.grid{background-image:radial-gradient(circle,#8888ee 1px,transparent 2px);background-size:12px 12px}.snow{background-image:radial-gradient(circle,#fff 1px,transparent 2px);background-size:15px 15px}.tile-copy{flex:1}.tile-copy strong,.tile-copy small{display:block}.tile-copy small{font-size:11px;opacity:.6;margin-top:4px}.check{color:var(--accent);padding:8px}footer{padding:14px 28px calc(14px + env(safe-area-inset-bottom));border-top:1px solid var(--line);font-size:11px;opacity:.65}.motion-note{font-size:12px;margin-top:16px}button:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
 @media(max-width:600px){header{padding:calc(16px + env(safe-area-inset-top)) 20px 16px}h2{font-size:25px}nav{padding:20px}section{padding:20px}footer{padding:12px 20px calc(12px + env(safe-area-inset-bottom))}}
 @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}

 /* Material expressive connected surfaces */
 .group{border:0;border-radius:0;overflow:visible;display:flex;flex-direction:column;gap:3px}
 .group-title{padding:0 4px 10px;color:var(--accent);opacity:1;font-weight:600}
 .setting-row{min-height:74px;background:color-mix(in srgb,var(--panel) 94%,var(--accent));border:1px solid var(--line);border-radius:6px;transition:border-radius 180ms cubic-bezier(.2,0,0,1),background 180ms,transform 130ms}
 .setting-row:nth-child(2){border-radius:20px 20px 6px 6px}
 .setting-row:last-child{border-radius:6px 6px 20px 20px}
 .setting-row:nth-child(2):last-child{border-radius:20px}
 .setting-row+.setting-row{border-top:1px solid var(--line)}
 button.setting-row:active{transform:scale(.985);border-radius:14px}
 .speed{background:color-mix(in srgb,var(--panel) 94%,var(--accent));border:1px solid var(--line);border-radius:6px 6px 20px 20px}
 .setting-row input[type=checkbox]{appearance:none;position:relative;width:50px;height:30px;flex:none;border-radius:30px;border:2px solid var(--line);background:color-mix(in srgb,var(--panel) 75%,var(--accent));cursor:pointer;transition:background 180ms,border-color 180ms}
 .setting-row input[type=checkbox]::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:currentColor;opacity:.6;transition:transform 200ms cubic-bezier(.2,0,0,1),width 160ms}
 .setting-row input[type=checkbox]:checked{background:var(--accent);border-color:var(--accent)}
 .setting-row input[type=checkbox]:checked::after{transform:translateX(20px);background:var(--panel);opacity:1}
 .choices{gap:3px}
 .tile{border-radius:6px;min-height:72px;transition:border-radius 180ms,background 180ms}
 .tile:first-child{border-radius:20px 20px 6px 6px}
 .tile:last-child{border-radius:6px 6px 20px 20px}
 .tile:active{border-radius:14px;transform:scale(.985)}
 .preview{border-radius:14px;width:82px;height:54px}
 .close:active{transform:scale(.94)}
 @keyframes settings-enter{from{opacity:0;transform:scale(.94) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
 dialog[open] .shell{animation:settings-enter 260ms cubic-bezier(.2,0,0,1) both}
 @media(prefers-reduced-motion:reduce){dialog[open] .shell{animation:none}.setting-row,.tile,.setting-row input[type=checkbox],.setting-row input[type=checkbox]::after{transition:none}}
</style>