<script lang="ts">
import {createEventDispatcher,tick} from 'svelte';
import {settings,resetSettings,effects,availableEffects,seasonalEffects,randomEffects,getSeasonalEffect,resolveEffect,resolvedRandom,type Preferences} from '../../lib/settings';
export let open=false;
const dispatch=createEventDispatcher<{close:void}>();let panel:HTMLElement;let choosing=false;
const icons:Record<string,string>={none:'◉',random:'⤨',circles:'○',rings:'◎',mesh:'⬡',space:'✦',shapes:'⬟',snow:'❄',grid:'⠿',particles:'⁙',lava:'♨',matrix:'⌘'};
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
<header><button class="back" aria-label="Back" on:click={()=>choosing?choosing=false:dispatch('close')}>‹</button><h2>{choosing?'Background':'Settings'}</h2><button aria-label="Close" on:click={close}>×</button></header>
{#if choosing}
<p class="intro">Choose a background that feels like you.</p><div class="tiles"><button class="tile" class:selected={$settings.background==='none'} on:click={()=>choose('none')}><span class="swatch none">{icons.none}</span><span>None</span></button>
<button class="tile" class:selected={$settings.background==='random'} on:click={()=>choose('random')}><span class="swatch random">{icons.random}</span><span>Random<small>{randomEffects.map(label).join(', ')}</small></span></button></div>
{#if $settings.seasonal && getSeasonalEffect() && resolveEffect($settings,new Date(),$resolvedRandom)!==$settings.background}<p class="notice">Seasonal background active: {label(getSeasonalEffect()||'')}</p>{/if}
<div class="tiles">{#each effects.filter(e=>e!=='matrix'&&!seasonalEffects.some(s=>s===e)) as effect}<button class="tile" class:selected={$settings.background===effect} disabled={!availableEffects.some(e=>e===effect)} on:click={()=>choose(effect)}><span class={'swatch '+effect}>{icons[effect]}</span><span>{label(effect)}</span></button>{/each}</div>
<h3>Background preferences</h3>{#if $settings.background!=='none'}<label class="setting"><span><strong>Parallax effect</strong><small>Backgrounds respond to device movement</small></span><input type="checkbox" bind:checked={$settings.parallax}/></label>{/if}<label class="setting"><span><strong>Seasonal themes</strong><small>Celebrate special days automatically</small></span><input type="checkbox" bind:checked={$settings.seasonal}/></label><button class="done" on:click={()=>choosing=false}>Close</button>
{:else}
<h3>Appearance</h3><label>Theme<select bind:value={$settings.theme}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
<button class="background-row" on:click={()=>choosing=true}><span><strong>Background</strong><small>Animated themes and seasonal effects</small></span><span>{label($settings.background)} ›</span></button>

<label>Reduce motion<input type="checkbox" bind:checked={$settings.reducedMotion}/></label>
<label>Animation speed<output>{$settings.speed.toFixed(1)}×</output><input type="range" min="0" max="2" step=".1" bind:value={$settings.speed}/></label>
<h3>Reader</h3><label>Font size<input type="range" min="12" max="36" value={$settings.reader.fontSize} on:input={e=>reader('fontSize',Number(e.currentTarget.value))}/></label><label>Line spacing<input type="range" min="1.2" max="2.4" step=".1" value={$settings.reader.lineHeight} on:input={e=>reader('lineHeight',Number(e.currentTarget.value))}/></label><label>Page margins<input type="range" min="0" max="60" value={$settings.reader.margin} on:input={e=>reader('margin',Number(e.currentTarget.value))}/></label><label>Reading mode<select value={$settings.reader.mode} on:change={e=>reader('mode',e.currentTarget.value)}><option value="paged">Pages</option><option value="scroll">Scroll</option></select></label><h3>General</h3><button on:click={resetSettings}>Reset preferences</button>
{/if}</section></div>{/if}
<style>
.shade{position:fixed;inset:0;z-index:10000;background:#08091280;backdrop-filter:blur(5px);display:grid;place-items:center;padding:16px;box-sizing:border-box;color-scheme:light dark}
.panel{--surface:#f5f3fa;--ink:#26232c;--muted:#6e6977;--tile:#e9e5ef;--accent:#6b50a6;width:min(100%,460px);max-height:min(88dvh,740px);overflow:auto;background:var(--surface);color:var(--ink);padding:24px;box-sizing:border-box;outline:none;border-radius:28px;box-shadow:0 24px 80px #0005;scrollbar-width:thin}
:global([data-theme="dark"]) .panel{--surface:#24212b;--ink:#eeeaf4;--muted:#aaa3b3;--tile:#302c38;--accent:#d0baff}
header{display:flex;align-items:center;gap:12px;margin-bottom:22px}header h2{font-size:23px;letter-spacing:-.5px;flex:1;margin:0;font-weight:650}button{font:inherit;cursor:pointer;color:inherit}header button{border:0;background:var(--tile);border-radius:50%;width:40px;height:40px;font-size:26px;line-height:1}header .back{display:none}header:has(+ .intro) .back{display:block}header:has(+ .intro) button:last-child{display:none}
.intro{font-size:13px;color:var(--muted);margin:-10px 0 18px}h3{font-size:14px;font-weight:650;margin:24px 0 10px;color:var(--muted)}
.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.tile{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:94px;padding:12px 5px;background:var(--tile);border:2px solid transparent;border-radius:14px;font-size:12px;font-weight:550;transition:background .2s,border-color .2s,transform .15s}.tile:hover{transform:translateY(-2px)}.tile.selected{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 15%,var(--tile))}.tile.selected:after{content:'✓';position:absolute;top:5px;right:7px;color:var(--accent);font-size:12px}.tile:disabled{opacity:.4;cursor:not-allowed}.tile small{display:none}.swatch{display:grid;place-items:center;font-size:27px;font-weight:400;line-height:1;color:var(--accent);height:34px;width:42px}
.notice{padding:12px;border-radius:12px;background:color-mix(in srgb,var(--accent) 14%,transparent);font-size:13px;color:var(--ink)}
label,.background-row{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:52px;padding:12px 14px;background:var(--tile);border:0;color:var(--ink);text-align:left;box-sizing:border-box}label:first-of-type,.background-row{border-radius:14px 14px 4px 4px}label+label,.background-row+label{margin-top:2px}label:last-of-type{border-radius:4px 4px 14px 14px}.background-row{width:100%;font-size:14px}.background-row strong,label strong{font-weight:600}.background-row small,label small{display:block;color:var(--muted);font-size:12px;margin-top:4px}input[type=checkbox]{appearance:none;width:42px;height:24px;flex:none;border-radius:20px;background:#8885;position:relative;cursor:pointer}input[type=checkbox]:before{content:'';position:absolute;width:18px;height:18px;top:3px;left:3px;background:#aaa;border-radius:50%;transition:.2s}input:checked{background:var(--accent)}input:checked:before{transform:translateX(18px);background:var(--surface)}input[type=range]{accent-color:var(--accent);max-width:130px}select{background:var(--surface);color:var(--ink);border:0;border-radius:8px;padding:8px}.done{width:100%;padding:13px;margin-top:24px;border:1px solid var(--accent);background:transparent;color:var(--accent);border-radius:14px;font-weight:600}.done:hover{background:var(--tile)}
@media(max-width:520px){.shade{padding:0;align-items:end}.panel{width:100%;max-height:94dvh;border-radius:28px 28px 0 0;padding:22px 20px max(24px,env(safe-area-inset-bottom))}.tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(min-width:700px){.tiles{grid-template-columns:repeat(4,minmax(0,1fr))}}
</style>