import type {Renderer } from './engine';
const TAU=Math.PI*2;
const rand=()=>Math.random();
const wrap=(n:number,m=1)=>(n%m+m)%m;
export function referenceEffects(mode:string):Renderer {
 const circles=Array.from({length:14},(_,i)=>({x:rand(),y:rand(),r:22+(i%5)*20,vx:(rand()-.5)*.00025,vy:(rand()-.5)*.00025,phase:rand()*TAU}));
 const rings=Array.from({length:4},(_,i)=>({progress:i/4}));
 const mesh=Array.from({length:18},()=>({x:rand(),y:rand(),vx:(rand()-.5)*.00035,vy:(rand()-.5)*.00035}));
 const stars=Array.from({length:110},()=>({x:rand(),y:rand(),z:.25+rand()*.85,tw:rand()*TAU}));
 const shapes=Array.from({length:16},(_,i)=>({x:rand(),y:rand(),size:14+(i%4)*9,sides:[3,4,5,6][i%4],rot:rand()*TAU,vRot:(rand()-.5)*.015,vy:.00018+rand()*.00025}));
 const particles=Array.from({length:46},()=>({x:rand(),y:rand(),vx:(rand()-.5)*.0005,vy:(rand()-.5)*.0005,r:2+rand()*2.5}));
 const blobs=Array.from({length:7},(_,i)=>({x:.15+(i%4)*.22,y:.2+(i%3)*.28,r:52+(i%3)*26,vy:(i%2===0?-1:1)*(.00035+rand()*.0003),phase:i*1.1}));
 let cols:{x:number;y:number;speed:number}[]=[];let matrixWidth=0;
 return (ctx,f)=>{
 const {width:w,height:h,time,dt,tiltX,tiltY}=f;
 const step=Math.min(4,dt/(1000/60));const root=document.documentElement;
 const dark=root.dataset.theme==='dark'||(!root.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);
 const ink=dark?'#7c9cff':'#1b65c4',ink2=dark?'#38bdf8':'#4b7bec',ink3=dark?'#c084fc':'#6c5ce7';
 const circle=(x:number,y:number,r:number)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);};
 const move=(p:{x:number;y:number;vx:number;vy:number})=>{p.x=wrap(p.x+p.vx*step);p.y=wrap(p.y+p.vy*step);};
 ctx.save();if(mode!=='space')ctx.translate(tiltX*26,tiltY*26);
 if(mode==='circles'){
 ctx.strokeStyle=ink;for(const c of circles){move(c);c.phase+=.015*step;ctx.globalAlpha=dark?.28:.22;ctx.lineWidth=2;circle(c.x*w,c.y*h,c.r*(1+Math.sin(c.phase)*.14));ctx.stroke();}
 }else if(mode==='rings'){
 ctx.strokeStyle=ink;for(const r of rings){r.progress=wrap(r.progress+.0045*step);ctx.globalAlpha=(1-r.progress)*(dark?.45:.34);ctx.lineWidth=2.5;circle(w*.5,h*.42,r.progress*Math.hypot(w,h)*.55);ctx.stroke();}
 }else if(mode==='mesh'){
 ctx.strokeStyle=ink2;ctx.fillStyle=ink;mesh.forEach(move);
 for(let i=0;i<mesh.length;i++){const a=mesh[i];for(let j=i+1;j<mesh.length;j++){const b=mesh[j],d=Math.hypot((a.x-b.x)*w,(a.y-b.y)*h);if(d<175){ctx.globalAlpha=(1-d/175)*(dark?.35:.24);ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(a.x*w,a.y*h);ctx.lineTo(b.x*w,b.y*h);ctx.stroke();}}ctx.globalAlpha=dark?.65:.45;circle(a.x*w,a.y*h,3);ctx.fill();}
 }else if(mode==='space'){
 for(const s of stars){s.tw+=.04*step;const x=wrap(s.x*w+tiltX*26*s.z*1.4,w),y=wrap(s.y*h+tiltY*26*s.z*1.4,h);ctx.globalAlpha=Math.max(0,(.35+.55*Math.sin(s.tw))*(dark?.95:.55));ctx.fillStyle=s.z>.8?ink2:ink;circle(x,y,s.z*2.2);ctx.fill();}
 }else if(mode==='shapes'){
 ctx.strokeStyle=ink3;ctx.lineWidth=1.8;for(const s of shapes){s.y=wrap(s.y+s.vy*step+.1,1.2)-.1;s.rot+=s.vRot*step;ctx.globalAlpha=dark?.36:.25;ctx.save();ctx.translate(s.x*w,s.y*h);ctx.rotate(s.rot);ctx.beginPath();for(let i=0;i<s.sides;i++){const a=i/s.sides*TAU,x=Math.cos(a)*s.size,y=Math.sin(a)*s.size;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.closePath();ctx.stroke();ctx.restore();}
 }else if(mode==='grid'){
 ctx.fillStyle=ink;for(let x=0;x<w+34;x+=34)for(let y=0;y<h+34;y+=34){const wave=Math.sin(time*.002+(x+y)*.012);ctx.globalAlpha=(.14+.2*Math.max(0,wave))*(dark?1.2:.9);circle(x,y,1.8+wave*.6);ctx.fill();}
 }else if(mode==='particles'){
 ctx.fillStyle=ink;ctx.strokeStyle=ink2;particles.forEach(move);for(let i=0;i<particles.length;i++){const a=particles[i];ctx.globalAlpha=dark?.65:.45;circle(a.x*w,a.y*h,a.r);ctx.fill();for(let j=i+1;j<particles.length;j++){const b=particles[j],d=Math.hypot((a.x-b.x)*w,(a.y-b.y)*h);if(d<115){ctx.globalAlpha=(1-d/115)*.22;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x*w,a.y*h);ctx.lineTo(b.x*w,b.y*h);ctx.stroke();}}}
 }else if(mode==='lava'){
 const palette=[ink,ink2,ink3];for(let i=0;i<blobs.length;i++){const b=blobs[i];b.y+=b.vy*step;if(b.y<-.15)b.y=1.15;if(b.y>1.15)b.y=-.15;b.phase+=.012*step;const x=b.x*w+Math.sin(b.phase)*28,y=b.y*h,r=b.r*1.45;const grad=ctx.createRadialGradient(x,y,b.r*.1,x,y,r);grad.addColorStop(0,palette[i%3]);grad.addColorStop(1,'transparent');ctx.globalAlpha=dark?.42:.22;ctx.fillStyle=grad;circle(x,y,r);ctx.fill();}
 }else if(mode==='matrix'){
 if(matrixWidth!==w){matrixWidth=w;cols=Array.from({length:Math.ceil(w/16)+2},(_,i)=>({x:i*16,y:rand()*h,speed:2.5+rand()*5}));}
 ctx.font='600 14px monospace';ctx.fillStyle=dark?'#22c55e':'#15803d';ctx.globalAlpha=dark?.65:.35;for(const c of cols){ctx.fillText(String.fromCharCode(0x30A0+Math.floor(rand()*96)),c.x,c.y);c.y+=c.speed*step;if(c.y>h+20)c.y=-20;}
 }
 ctx.restore();
 };
}
