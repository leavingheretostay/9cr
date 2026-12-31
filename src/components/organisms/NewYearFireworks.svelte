<script lang="ts">
 import { onMount } from 'svelte';
 let canvas: HTMLCanvasElement;
 const dark=[[255,213,79],[255,110,110],[100,255,218],[179,136,255],[130,177,255],[255,255,255]],light=[[224,160,0],[211,47,47],[0,137,123],[123,31,162],[30,99,214],[69,90,100]];
 const random=(a:number,b:number)=>a+Math.random()*(b-a);
 const rgba=(c:number[],a:number)=>`rgba(${c.join(',')},${Math.max(0,Math.min(1,a))})`;
 onMount(()=>{
 const date=new Date();if(!((date.getMonth()===11&&date.getDate()===31)||(date.getMonth()===0&&date.getDate()===1)))return;
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 type P={x:number;y:number;vx:number;vy:number;d:number;color:number;life:number;max:number};
 let w=1,h=1,raf=0,next=.3,last=performance.now(),hidden=document.hidden;
 const rockets:P[]=[],sparks:P[]=[],flashes:P[]=[];
 const resize=()=>{w=window.innerWidth;h=window.innerHeight;const ratio=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0)};
 const launch=()=>{if(rockets.length>=6)return;const start=h/w+.02,peak=h/w*random(.12,.45);rockets.push({x:random(.12,.88),y:start,vx:0,vy:-Math.sqrt(1.2*Math.max(.05,start-peak)),d:random(.4,1),color:Math.floor(random(0,6)),life:1,max:1})};
 const burst=(r:P)=>{const speed=random(.32,.46)*(.7+r.d*.5),accent=Math.random()<.35?Math.floor(random(0,6)):r.color;for(let n=0;n<64;n++){const angle=(n+Math.random()*.6)/64*Math.PI*2,v=speed*(.3+.75*Math.sqrt(Math.random())),life=random(1.3,2);if(sparks.length>=640)sparks.shift();sparks.push({x:r.x,y:r.y,vx:Math.cos(angle)*v,vy:Math.sin(angle)*v,d:r.d,color:n%3===0?accent:r.color,life,max:life})}flashes.push({...r,life:.3,max:.3})};
 const tick=(now:number)=>{const dt=Math.min(.05,(now-last)/1000);last=now;ctx.clearRect(0,0,w,h);if(!hidden){next-=dt;if(next<=0){launch();next=random(.6,1.3)}for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.vy+=.6*dt;r.y+=r.vy*dt;if(r.vy>=0){burst(r);rockets.splice(i,1)}}const drag=Math.max(0,1-1.3*dt);for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.life-=dt;if(s.life<=0){sparks.splice(i,1);continue}s.vx*=drag;s.vy=s.vy*drag+.16*dt;s.x+=s.vx*dt;s.y+=s.vy*dt}for(let i=flashes.length-1;i>=0;i--){flashes[i].life-=dt;if(flashes[i].life<=0)flashes.splice(i,1)}
 const pal=window.matchMedia('(prefers-color-scheme: dark)').matches?dark:light;
 for(const r of rockets){const x=r.x*w,y=r.y*w;ctx.strokeStyle=rgba(pal[5],.6);ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+Math.max(0,-r.vy*.06)*w);ctx.stroke();ctx.fillStyle=rgba(pal[5],.9);ctx.beginPath();ctx.arc(x,y,2.42,0,Math.PI*2);ctx.fill()}
 for(const f of flashes){const x=f.x*w,y=f.y*w,a=f.life/.3,rad=Math.max(1,w*.14*(1.4-a*.4)),grad=ctx.createRadialGradient(x,y,0,x,y,rad);grad.addColorStop(0,rgba(pal[f.color],.35*a));grad.addColorStop(1,rgba(pal[f.color],0));ctx.fillStyle=grad;ctx.fillRect(x-rad,y-rad,rad*2,rad*2)}
 ctx.lineCap='round';for(const s of sparks){const fade=Math.pow(Math.max(0,s.life/s.max),1.3),a=fade*(fade<.35?.55+.45*Math.sin(s.life*60):1),x=s.x*w,y=s.y*w,r=2.2*(.6+.6*s.d);if(a<.02)continue;if(s.vx*s.vx+s.vy*s.vy>.08*.08){ctx.strokeStyle=rgba(pal[s.color],a*.6);ctx.lineWidth=r*1.2;ctx.beginPath();ctx.moveTo(x-s.vx*.05*w,y-s.vy*.05*w);ctx.lineTo(x,y);ctx.stroke()}ctx.fillStyle=rgba(pal[s.color],a);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}}
 raf=requestAnimationFrame(tick)};
 const visibility=()=>{hidden=document.hidden;last=performance.now()};
 resize();window.addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);raf=requestAnimationFrame(tick);
 return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility)};
 });
</script>
<canvas bind:this={canvas} class="fireworks" aria-hidden="true"></canvas>
<style>.fireworks{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}@media(prefers-reduced-motion:reduce){.fireworks{display:none}}</style>