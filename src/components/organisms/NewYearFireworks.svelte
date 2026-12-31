<script lang="ts">
import { onMount } from 'svelte';
export let host: HTMLElement | null = null;
function portal(node:HTMLElement,target:HTMLElement|null){const parent=node.parentNode!;const marker=document.createComment('fireworks');parent.insertBefore(marker,node);function move(next:HTMLElement|null){if(next)next.prepend(node);else marker.parentNode?.insertBefore(node,marker.nextSibling);}move(target);return{update:move,destroy(){move(null);marker.remove();}};}
let canvas: HTMLCanvasElement;
const dark=[[255,213,79],[255,110,110],[100,255,218],[179,136,255],[130,177,255],[255,255,255]],light=[[224,160,0],[211,47,47],[0,137,123],[123,31,162],[30,99,214],[69,90,100]];
const rand=(a:number,b:number)=>a+Math.random()*(b-a),rgba=(c:number[],a:number)=>`rgba(${c.join(',')},${Math.max(0,Math.min(1,a))})`;
type Rocket={x:number;y:number;vy:number;d:number;color:number};
type Spark={x:number;y:number;vx:number;vy:number;d:number;color:number;life:number;max:number};
type Flash={x:number;y:number;d:number;color:number;life:number};
onMount(()=>{
const date=new Date();
if(!((date.getMonth()===11&&date.getDate()===31)||(date.getMonth()===0&&date.getDate()===1)))return;
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');if(motion.matches)return;
const ctx=canvas.getContext('2d');if(!ctx)return;const g=ctx;
let rockets:Rocket[]=[],sparks:Spark[]=[],flashes:Flash[]=[],next=.4,last=performance.now(),w=400,h=440,raf=0;
const launch=(x?:number)=>{if(rockets.length>=6)return;let aspect=h/w,start=aspect+.02,peak=aspect*rand(.12,.45);rockets.push({x:x??rand(.12,.88),y:start,vy:-Math.sqrt(2*.6*Math.max(.05,start-peak)),d:rand(.4,1),color:Math.floor(rand(0,6))})};
const burst=(x:number,y:number,d:number,color:number)=>{let speed=rand(.32,.46)*(.7+d*.5),accent=Math.random()<.35?Math.floor(rand(0,6)):color;for(let n=0;n<64;n++){let a=(n+Math.random()*.6)/64*Math.PI*2,v=speed*(.3+.75*Math.sqrt(Math.random())),life=rand(1.3,2);if(sparks.length>=640)sparks.shift();sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,d,color:n%3===0?accent:color,life,max:life})}flashes.push({x,y,d,color,life:.3})};
const update=(dt:number)=>{next-=dt;if(next<=0){launch();next=rand(.6,1.3)}for(let i=rockets.length-1;i>=0;i--){let r=rockets[i];r.vy+=.6*dt;r.y+=r.vy*dt;if(r.vy>=0){burst(r.x,r.y,r.d,r.color);rockets.splice(i,1)}}let drag=Math.max(0,1-1.3*dt);for(let i=sparks.length-1;i>=0;i--){let s=sparks[i];s.life-=dt;if(s.life<=0){sparks.splice(i,1);continue}s.vx*=drag;s.vy=s.vy*drag+.16*dt;s.x+=s.vx*dt;s.y+=s.vy*dt}for(let i=flashes.length-1;i>=0;i--){flashes[i].life-=dt;if(flashes[i].life<=0)flashes.splice(i,1)}};
const resize=()=>{const rect=canvas.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);let d=Math.min(window.devicePixelRatio||1,3);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}g.setTransform(d,0,0,d,0,0)};
const frame=(now:number)=>{resize();let dt=Math.min(.05,(now-last)/1000);last=now;if(!document.hidden)update(dt);g.clearRect(0,0,w,h);const pal=window.matchMedia('(prefers-color-scheme: dark)').matches?dark:light,isDark=window.matchMedia('(prefers-color-scheme: dark)').matches;
for(let r of rockets){let x=r.x*w,y=r.y*w;g.strokeStyle=rgba(isDark?[255,243,214]:[109,76,65],.6);g.lineWidth=2.2;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+Math.max(0,-r.vy*.06)*w);g.stroke();g.fillStyle=rgba(isDark?[255,243,214]:[109,76,65],.9);g.beginPath();g.arc(x,y,2.42,0,Math.PI*2);g.fill()}
for(let f of flashes){let x=f.x*w,y=f.y*w,a=f.life/.3,rad=Math.max(1,w*.14*(1.4-a*.4)),grad=g.createRadialGradient(x,y,0,x,y,rad);grad.addColorStop(0,rgba(pal[f.color],.35*a));grad.addColorStop(1,rgba(pal[f.color],0));g.fillStyle=grad;g.fillRect(x-rad,y-rad,rad*2,rad*2)}
g.lineCap='round';for(let s of sparks){let fade=Math.pow(Math.max(0,s.life/s.max),1.3),crackle=fade<.35?.55+.45*Math.sin(s.life*60):1,a=fade*crackle,x=s.x*w,y=s.y*w,r=2.2*(.6+.6*s.d);if(a<.02)continue;if(s.vx*s.vx+s.vy*s.vy>.08*.08){g.strokeStyle=rgba(pal[s.color],a*.6);g.lineWidth=r*1.2;g.beginPath();g.moveTo(x-s.vx*.05*w,y-s.vy*.05*w);g.lineTo(x,y);g.stroke()}g.fillStyle=rgba(pal[s.color],a);g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}raf=requestAnimationFrame(frame)};
resize();burst(.5,Math.min(h/w*.36,.75),.85,0);launch(.28);launch(.74);rockets[0].y=h/w*.72;rockets[1].y=h/w*.84;raf=requestAnimationFrame(frame);const visibility=()=>{last=performance.now()};document.addEventListener('visibilitychange',visibility);window.addEventListener('resize',resize);return()=>{cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('resize',resize)};
});
</script>
<canvas bind:this={canvas} use:portal={host} class="fireworks" aria-hidden="true"></canvas>
<style>.fireworks{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}@media(prefers-reduced-motion:reduce){.fireworks{display:none}}</style>