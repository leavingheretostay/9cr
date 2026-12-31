<script lang="ts">
 import {createEventDispatcher,tick} from 'svelte';
 import {settings,resetSettings,effects,type Preferences} from '../../lib/settings';
 export let open=false;
 const dispatch=createEventDispatcher<{close:void}>(); let panel:HTMLElement;
 $: if(open) focusPanel();
 async function focusPanel(){await tick();if(open)panel?.focus()}
 function close(){dispatch('close')}
 function keys(e:KeyboardEvent){if(!open)return;if(e.key==='Escape')close();if(e.key==='Tab'&&panel){const f=Array.from(panel.querySelectorAll<HTMLElement>('button,select,input'));if(!f.length)return;const i=f.indexOf(document.activeElement as HTMLElement);if(e.shiftKey&&i===0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}}
 function reader(k:keyof Preferences['reader'],v:string|number){settings.update(s=>({...s,reader:{...s.reader,[k]:v}}))}
</script>
<svelte:window on:keydown={keys}/>
{#if open}<div class="shade" on:click|self={close}><section class="panel" role="dialog" aria-modal="true" aria-label="Settings" tabindex="-1" bind:this={panel}>
<header><h2>Settings</h2><button aria-label="Close settings" on:click={close}>×</button></header>
<p>Make 9CR yours. Preferences are saved on this device.</p>
<h3>Appearance</h3>
<label>Theme <select bind:value={$settings.theme}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
<label>Background <select bind:value={$settings.background}><option value="none">None</option><option value="random">Random</option>{#each effects as effect}<option value={effect} disabled={!['circles','rings'].includes(effect)}>{effect[0].toUpperCase()+effect.slice(1)}{['circles','rings'].includes(effect)?'':' — coming soon'}</option>{/each}</select></label>
<label>Seasonal themes <input type="checkbox" bind:checked={$settings.seasonal}/></label>
<label>Parallax <input type="checkbox" bind:checked={$settings.parallax}/></label>
<label>Reduce motion <input type="checkbox" bind:checked={$settings.reducedMotion}/></label>
<label>Animation speed <output>{$settings.speed.toFixed(1)}×</output><input type="range" min="0" max="2" step=".1" bind:value={$settings.speed}/></label>
<h3>Reader</h3>
<label>Font size <output>{$settings.reader.fontSize}px</output><input type="range" min="12" max="36" value={$settings.reader.fontSize} on:input={e=>reader('fontSize',Number(e.currentTarget.value))}/></label>
<label>Line spacing <output>{$settings.reader.lineHeight.toFixed(1)}</output><input type="range" min="1.2" max="2.4" step=".1" value={$settings.reader.lineHeight} on:input={e=>reader('lineHeight',Number(e.currentTarget.value))}/></label>
<label>Page margins <output>{$settings.reader.margin}px</output><input type="range" min="0" max="60" value={$settings.reader.margin} on:input={e=>reader('margin',Number(e.currentTarget.value))}/></label>
<label>Reading mode <select value={$settings.reader.mode} on:change={e=>reader('mode',e.currentTarget.value)}><option value="paged">Pages</option><option value="scroll">Scroll</option></select></label>
<h3>General</h3><button class="reset" on:click={resetSettings}>Reset preferences</button><p>Reader preferences are saved for future integration. Circles and Rings are available. Other effects are being developed.</p>
</section></div>{/if}
<style>
.shade{position:fixed;inset:0;z-index:10000;background:#0009;display:flex;justify-content:flex-end}.panel{width:min(100%,420px);height:100%;overflow:auto;background:#18181b;color:#f4f4f5;padding:24px;box-sizing:border-box;outline:none;box-shadow:-8px 0 35px #0005}header,label{display:flex;align-items:center;justify-content:space-between;gap:12px}h2{margin:0}h3{margin-top:28px;font-size:16px}p{color:#a1a1aa;font-size:13px}label{min-height:48px;border-bottom:1px solid #333;flex-wrap:wrap}input[type=range]{width:100%;margin:0 0 12px;accent-color:#a5b4fc}input[type=checkbox]{accent-color:#a5b4fc;width:18px;height:18px}button,select{color:inherit;background:#27272a;border:1px solid #3f3f46;border-radius:8px;padding:8px;cursor:pointer}button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid #a5b4fc}header button{font-size:22px}output{margin-left:auto}.reset{width:100%;margin-top:8px}
</style>