<script lang="ts">
 import {onMount} from 'svelte';
 import {settings,resolveEffect,randomEffects,resolvedRandom,initializeSettings} from '../../lib/settings';
 import {drawAmbient} from '../../lib/ambientBackgrounds';
 import NewYearFireworks from './NewYearFireworks.svelte';
 let canvas:HTMLCanvasElement; let effect=resolveEffect($settings); let random:typeof randomEffects[number]=randomEffects[0];
 let dark=true,systemDark=true,systemReduce=false,tiltX=0,tiltY=0;
 $: effect=resolveEffect($settings,new Date(),random);
 onMount(()=>{
  const cleanup=initializeSettings();const theme=matchMedia('(prefers-color-scheme: dark)'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>{systemDark=theme.matches;systemReduce=motion.matches;dark=$settings.theme==='system'?systemDark:$settings.theme==='dark';document.documentElement.style.colorScheme=dark?'dark':'light';document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.style.setProperty('--reader-font-size',$settings.reader.fontSize+'px');document.documentElement.style.setProperty('--reader-line-height',String($settings.reader.lineHeight));document.documentElement.style.setProperty('--reader-margin',$settings.reader.margin+'px')};
  const unsub=settings.subscribe(update);theme.addEventListener('change',update);motion.addEventListener('change',update);
  const daily=()=>{const d=new Date();const day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);return randomEffects[Math.abs(Math.imul(day,2654435761))%randomEffects.length]};
  random=daily();resolvedRandom.set(random);
  const timer=setInterval(()=>{random=daily();resolvedRandom.set(random);effect=resolveEffect($settings,new Date(),random)},60000);
  const move=(e:DeviceOrientationEvent)=>{tiltX=Math.max(-1,Math.min(1,(e.gamma||0)/45));tiltY=Math.max(-1,Math.min(1,(e.beta||0)/45))};
  window.addEventListener('deviceorientation',move);
  return ()=>{cleanup();unsub();theme.removeEventListener('change',update);motion.removeEventListener('change',update);clearInterval(timer);window.removeEventListener('deviceorientation',move)};
 });
 onMount(()=>{
  const ctx=canvas.getContext('2d');if(!ctx)return;let frame=0,last=0,t=0,w=0,h=0;
  const resize=()=>{const dpr=Math.min(devicePixelRatio||1,3);w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)};
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  const circles=[[.20,.05,8000,.225,.025,7000,133,0,.05,.8],[.85,.03,9000,.185,.035,6500,93,2,.035,.6],[.715,.035,7500,.44,.04,8500,67,2,.04,.4],[.815,.035,9500,.785,.035,7200,107,1,.035,.7],[.24,.04,8200,.765,.035,6800,60,0,.04,.5],[.525,.025,8800,.895,.025,7800,73,1,.04,.6]];
  const rings=[[.2,.2,.3,.25,9000,8000,[47,63,80],.8],[.85,.15,.8,.2,10000,7500,[43,60],.6],[.5,.5,.55,.55,8500,9500,[37,53,70],.5],[.15,.75,.2,.8,7000,8000,[50,67],.7],[.8,.85,.85,.8,8800,7600,[40,57,73],.6],[.75,.4,.8,.45,9200,8400,[45,62],.4]] as const;const periods=[2600,3400,2200,3000,3700,2800];
  function draw(now:number){frame=requestAnimationFrame(draw);if(document.hidden){last=now;return}const dt=last?Math.min(now-last,50):0;last=now;const s=$settings;const speed=(systemReduce||s.reducedMotion)?0:s.speed;t+=dt*speed;ctx.clearRect(0,0,w,h);
   const colors=dark?['#a5b4fc','#c4b5fd','#93c5fd']:['#6366f1','#8b5cf6','#3b82f6'];
   if(effect==='rings'){rings.forEach(([x,y,ex,ey,px,py,radii,depth],i)=>{const p=s.parallax&&speed!==0;const cx=w*(x+(ex-x)/2*(1+Math.sin(t*2*Math.PI/px)))+(p?tiltX*depth*17:0);const cy=h*(y+(ey-y)/2*(1+Math.sin(t*2*Math.PI/py)))+(p?tiltY*depth*17:0);const ripple=(t/periods[i])%1;const inner=radii[0],outer=radii[radii.length-1],spacing=(outer-inner)/(radii.length-1);for(let j=0;j<radii.length;j++){const pos=j+ripple,travel=pos/radii.length;ctx.globalAlpha=.15*(1-travel)*Math.min(1,pos/.6);ctx.strokeStyle=colors[i%3];ctx.lineWidth=2-.8*travel;ctx.beginPath();ctx.arc(cx,cy,inner+pos*spacing,0,2*Math.PI);ctx.stroke()}});ctx.globalAlpha=1;return}
   if(effect!=='circles'){drawAmbient(ctx,effect,w,h,t,dark,s.parallax&&speed!==0?tiltX:0,s.parallax&&speed!==0?tiltY:0);return;}
   for(const [x,sx,px,y,sy,py,r,c,a,depth] of circles){const p=s.parallax&&speed!==0;const cx=w*(x+sx*Math.sin(t*2*Math.PI/px))+(p?tiltX*depth*17:0);const cy=h*(y+sy*Math.sin(t*2*Math.PI/py))+(p?tiltY*depth*17:0);ctx.globalAlpha=a;ctx.fillStyle=colors[c];ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.fill()}ctx.globalAlpha=1;
  }
  frame=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(frame);observer.disconnect()};
 });
</script>
<canvas bind:this={canvas} aria-hidden="true"></canvas>
{#if effect==='fireworks'}<NewYearFireworks/>{/if}
<style>canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}</style>