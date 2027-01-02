<script lang="ts">
 import {onMount} from 'svelte';
 import {preferences} from '../../lib/background/preferences';
 import {mountEngine} from '../../lib/background/engine';
 import {grid} from '../../lib/background/grid';
 let canvas:HTMLCanvasElement;
 onMount(()=>mountEngine(canvas,grid,()=>$preferences.speed,()=>$preferences.parallax,()=>$preferences.reducedMotion));
</script>
<canvas bind:this={canvas} aria-hidden="true"></canvas>
<style>canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}</style>