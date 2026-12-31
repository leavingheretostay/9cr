<script lang="ts">
import {createEventDispatcher,tick} from 'svelte';
import {settings,resetSettings,effects,availableEffects,seasonalEffects,randomEffects,getSeasonalEffect,resolveEffect,resolvedRandom,type Preferences} from '../../lib/settings';
export let open=false;
const dispatch=createEventDispatcher<{close:void}>();let panel:HTMLElement;let choosing=false;
$: if(open) focusPanel();
async function focusPanel(){await tick();if(open)panel?.focus()}
function close(){if(choosing)choosing=false;else dispatch('close')}
function keys(e:KeyboardEvent){if(open&&e.key==='Escape')close()}
function choose(background:Preferences['background']){settings.update(s=>({...s,background}))}
function label(e:string){return e[0].toUpperCase()+e.slice(1)}
function reader(k:keyof Preferences['reader'],v:string|number){settings.update(s=>({...s,reader:{...s.reader,[k]:v}}))}
</script>
<svelte:window on:keydown={keys}/>
{#if open}<div class="shade" on:click|self={close}><section class="panel" role="dialog" aria-modal="true" aria-label="Settings" tabindex="-1" bind:this={panel}>
<header><h2>{choosing?'Background':'Settings'}</h2><button aria-label="Close" on:click={close}>×</button></header>
{#if choosing}
<button class="tile" class:selected={$settings.background==='none'} on:click={()=>choose('none')}><span class="swatch none"></span><span>None</span></button>
<button class="tile" class:selected={$settings.background==='random'} on:click={()=>choose('random')}><span class="swatch random">✦</span><span>Random<small>{randomEffects.map(label).join(', ')}</small></span></button>
{#if $settings.seasonal && getSeasonalEffect() && resolveEffect($settings,new Date(),$resolvedRandom)!==$settings.background}<p class="notice">Seasonal background active: {label(getSeasonalEffect()||'')}</p>{/if}
<h3>Backgrounds</h3><div class="tiles">{#each effects.filter(e=>e!=='matrix'&&!seasonalEffects.some(s=>s===e)) as effect}<button class="tile" class:selected={$settings.background===effect} disabled={!availableEffects.some(e=>e===effect)} on:click={()=>choose(effect)}><span class={'swatch '+effect}></span><span>{label(effect)}</span></button>{/each}</div>
<button class="background-row" on:click={()=>choosing=false}>Close</button>
{:else}
<h3>Appearance</h3><label>Theme<select bind:value={$settings.theme}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
<button class="background-row" on:click={()=>choosing=true}><span><strong>Background</strong><small>Animated themes and seasonal effects</small></span><span>{label($settings.background)} ›</span></button>
<label>Seasonal themes<input type="checkbox" bind:checked={$settings.seasonal}/></label>
<label>Parallax<input type="checkbox" bind:checked={$settings.parallax}/></label>
<label>Reduce motion<input type="checkbox" bind:checked={$settings.reducedMotion}/></label>
<label>Animation speed<output>{$settings.speed.toFixed(1)}×</output><input type="range" min="0" max="2" step=".1" bind:value={$settings.speed}/></label>
<h3>Reader</h3><label>Font size<input type="range" min="12" max="36" value={$settings.reader.fontSize} on:input={e=>reader('fontSize',Number(e.currentTarget.value))}/></label><label>Line spacing<input type="range" min="1.2" max="2.4" step=".1" value={$settings.reader.lineHeight} on:input={e=>reader('lineHeight',Number(e.currentTarget.value))}/></label><label>Page margins<input type="range" min="0" max="60" value={$settings.reader.margin} on:input={e=>reader('margin',Number(e.currentTarget.value))}/></label><label>Reading mode<select value={$settings.reader.mode} on:change={e=>reader('mode',e.currentTarget.value)}><option value="paged">Pages</option><option value="scroll">Scroll</option></select></label><h3>General</h3><button on:click={resetSettings}>Reset preferences</button>
{/if}</section></div>{/if}
<style>
.notice{padding:12px;border-radius:8px;background:#35314d;color:#dcd6ff;font-size:13px}.shade{position:fixed;inset:0;z-index:10000;background:#0009;display:flex;justify-content:flex-end}.panel{width:min(100%,420px);height:100%;overflow:auto;background:#18181b;color:#f4f4f5;padding:24px;box-sizing:border-box;outline:none;box-shadow:-8px 0 35px #0005}header,label,.background-row{display:flex;align-items:center;justify-content:space-between;gap:12px}h2{margin:0}h3{margin-top:28px;font-size:16px}label{min-height:48px;border-bottom:1px solid #333;flex-wrap:wrap}.background-row{width:100%;text-align:left;padding:14px 0;border:0;border-bottom:1px solid #333;background:none}.background-row small,.tile small{display:block;color:#a1a1aa;font-size:11px;margin-top:4px}.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.tile{display:flex;flex-direction:column;text-align:left;gap:8px;padding:8px;min-width:0;border:1px solid #3f3f46}.tile.selected{border:2px solid #a5b4fc}.tile:disabled{opacity:.45;cursor:not-allowed}.swatch{display:grid;place-items:center;width:100%;height:64px;border-radius:6px;background:#252532}.swatch.random{background:linear-gradient(135deg,#504478,#254a6b,#51416c)}.swatch.circles{background:radial-gradient(circle at 30% 40%,#a5b4fc 0 18%,transparent 19%),radial-gradient(circle at 75% 70%,#93c5fd 0 22%,transparent 23%),#252532}.swatch.rings{background:repeating-radial-gradient(circle,#a5b4fc 0 2px,#252532 3px 12px)}.swatch.snow{background:radial-gradient(circle at 20% 30%,white 0 2px,transparent 3px),radial-gradient(circle at 70% 65%,white 0 3px,transparent 4px),#34465d}.swatch.fireworks{background:radial-gradient(circle at 35% 40%,#ffd54f 0 3px,transparent 4px),radial-gradient(circle at 65% 65%,#ff6e6e 0 3px,transparent 4px),#17172a}input[type=range]{width:100%;accent-color:#a5b4fc}button,select{color:inherit;background:#27272a;border:1px solid #3f3f46;border-radius:8px;padding:8px;cursor:pointer}
</style>