/*
 * Halloween geometry and animation derived from Morphe HalloweenBackground.kt
 * Copyright 2026 Morphe — https://github.com/MorpheApp/morphe-manager
 */
const TAU=Math.PI*2,rand=(a:number,b:number)=>a+Math.random()*(b-a);
const frac=(x:number)=>x-Math.floor(x);
const hex=(s:string,a:number)=>{const n=parseInt(s,16);return `rgba(${n>>16},${n>>8&255},${n&255},${Math.max(0,Math.min(1,a))})`;};
export function mountSeasonal(canvas:HTMLCanvasElement,mode:'snow'|'halloween',reduced:()=>boolean){
 const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};const c=ctx;
 let frame=0,w=0,h=0,ratio=1,time=0,last=performance.now(),tiltX=0,tiltY=0;
 const particles=Array.from({length:65},()=>({x:Math.random(),y:Math.random(),r:1+Math.random()*3,s:.2+Math.random()*.5,a:Math.random()*6}));
 const bats=Array.from({length:12},()=>{const d=Math.random();return {d,start:Math.random(),crossings:6+Math.floor(d*6),left:Math.random()<.5,y:rand(.08,.68),bobs:Math.floor(rand(20,40)),amp:rand(.01,.03),phase:rand(0,TAU),flaps:Math.floor(rand(420,600)),fp:rand(0,TAU)};}).sort((a,b)=>a.d-b.d);
 const lanterns=[.12,.38,.64,.88].map(x=>({x:x+rand(-.04,.04),bobs:Math.floor(rand(24,36)),phase:rand(0,TAU),flickers:Math.floor(rand(600,900)),d:rand(.4,1)}));
 const dark=()=>document.documentElement.classList.contains('dark')||document.documentElement.dataset.theme==='dark';
 function resize(){w=window.innerWidth;h=window.innerHeight;ratio=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);c.setTransform(ratio,0,0,ratio,0,0);}
 function circle(x:number,y:number,r:number,color:string){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
 function glow(x:number,y:number,r:number,color:string,alpha:number){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,hex(color,alpha));g.addColorStop(1,hex(color,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
 function bat(x:number,y:number,s:number,flap:number,color:string){
  const t=-flap*s*.3;c.save();c.translate(x,y);c.fillStyle=color;c.beginPath();c.moveTo(0,-s*.08);c.lineTo(s*.1,-s*.05);c.quadraticCurveTo(s*.3,-s*.12+t*.5,s*.5,t);c.quadraticCurveTo(s*.42,t*.4+s*.02,s*.34,s*.06+t*.3);c.quadraticCurveTo(s*.26,t*.2,s*.18,s*.09);c.quadraticCurveTo(s*.1,s*.04,0,s*.12);c.quadraticCurveTo(-s*.1,s*.04,-s*.18,s*.09);c.quadraticCurveTo(-s*.26,t*.2,-s*.34,s*.06+t*.3);c.quadraticCurveTo(-s*.42,t*.4+s*.02,-s*.5,t);c.quadraticCurveTo(-s*.3,-s*.12+t*.5,-s*.1,-s*.05);c.closePath();c.moveTo(-s*.06,-s*.06);c.lineTo(-s*.05,-s*.15);c.lineTo(-s*.01,-s*.08);c.closePath();c.moveTo(s*.06,-s*.06);c.lineTo(s*.05,-s*.15);c.lineTo(s*.01,-s*.08);c.closePath();c.fill();c.restore();
 }
 function lantern(x:number,y:number,r:number,alpha:number,flicker:number){
  glow(x,y,r*2.6,'FFD54F',.22*flicker);
  c.fillStyle=hex('E65100',alpha);c.beginPath();c.ellipse(x-r*.45,y,r*.65,r*.8,0,0,TAU);c.ellipse(x+r*.45,y,r*.65,r*.8,0,0,TAU);c.fill();
  c.fillStyle=hex('F57C00',alpha);c.beginPath();c.ellipse(x,y,r*.6,r*.8,0,0,TAU);c.fill();
  c.fillStyle=hex('5D4037',alpha);c.fillRect(x-r*.08,y-r,r*.16,r*.3);
  c.fillStyle=hex('FFD54F',alpha*flicker);c.beginPath();c.moveTo(x-r*.42,y-r*.05);c.lineTo(x-r*.26,y-r*.38);c.lineTo(x-r*.1,y-r*.05);c.closePath();c.moveTo(x+r*.1,y-r*.05);c.lineTo(x+r*.26,y-r*.38);c.lineTo(x+r*.42,y-r*.05);c.closePath();c.moveTo(x-r*.5,y+r*.15);for(const [a,b] of [[-.25,.28],[-.12,.18],[0,.3],[.12,.18],[.25,.28],[.5,.15],[.3,.5],[-.3,.5]])c.lineTo(x+r*a,y+r*b);c.closePath();c.fill();
 }
 function draw(now:number){const dt=Math.min(50,now-last);last=now;if(!reduced()&&!document.hidden)time+=dt;c.clearRect(0,0,w,h);
  if(mode==='snow'){if(!reduced())for(const p of particles){const x=p.x*w+Math.sin(p.a)*15,y=p.y*h;c.fillStyle='rgba(255,255,255,.65)';c.beginPath();c.arc(x,y,p.r,0,TAU);c.fill();p.y=(p.y+p.s/Math.max(h,1))%1;p.a+=.015;}}
  else {const d=dark(),cycle=(time%120000)/120000,ma=d?.5:.4,la=d?.35:.3,moon=d?'FFCC80':'FFA726',bc=d?'9C7FC4':'3B2A4F',r=Math.min(w,h)*.09,mx=w*.78+tiltX*3,my=h*.14+tiltY*3;
   glow(mx,my,r*3.5,moon,ma*.45);circle(mx,my,r,hex(moon,ma));circle(mx-r*.3,my-r*.2,r*.22,'rgba(0,0,0,.06)');circle(mx+r*.35,my+r*.3,r*.15,'rgba(0,0,0,.05)');
   for(const b of bats){const s=24+b.d*36,p=frac(b.start+cycle*b.crossings),travel=p*(w+s*2)-s,x=(b.left?w-travel:travel)+tiltX*b.d*13,y=b.y*h+Math.sin(TAU*cycle*b.bobs+b.phase)*b.amp*h+tiltY*b.d*13;bat(x,y,s,Math.sin(TAU*cycle*b.flaps+b.fp),hex(bc,.3+b.d*.5));}
   for(const l of lanterns){const r=20+l.d*14,y=h-120-r*1.4+Math.sin(TAU*cycle*l.bobs+l.phase)*r*.25+tiltY*l.d*10;lantern(l.x*w+tiltX*l.d*10,y,r,la,.8+.2*Math.sin(TAU*cycle*l.flickers));}
  }frame=requestAnimationFrame(draw);
 }
 const pointer=(e:PointerEvent)=>{tiltX=(e.clientX/Math.max(w,1)-.5)*.2;tiltY=(e.clientY/Math.max(h,1)-.5)*.2;};
 resize();window.addEventListener('resize',resize);window.addEventListener('pointermove',pointer,{passive:true});frame=requestAnimationFrame(draw);
 return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',pointer);c.clearRect(0,0,w,h);};
}
