/*
 * Halloween and snow geometry and animation derived from Morphe HalloweenBackground.kt and SnowBackground.kt
 * Copyright 2026 Morphe — https://github.com/MorpheApp/morphe-manager
 */
const TAU=Math.PI*2,rand=(a:number,b:number)=>a+Math.random()*(b-a);
const frac=(x:number)=>x-Math.floor(x);
const hex=(s:string,a:number)=>{const n=parseInt(s,16);return `rgba(${n>>16},${n>>8&255},${n&255},${Math.max(0,Math.min(1,a))})`;};
export function mountSeasonal(canvas:HTMLCanvasElement,mode:'snow'|'halloween',reduced:()=>boolean){
 const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};const c=ctx;
 let frame=0,w=0,h=0,ratio=1,time=0,last=performance.now(),tiltX=0,tiltY=0;
 // SnowBackground.kt: 56 depth-sorted flakes, three cached bitmap levels.
 const density=()=>Math.min(Math.max(1,window.devicePixelRatio||1),2);
 const snow=Array.from({length:56},()=>{const d=Math.random(),layer=d>.66?0:d>.33?1:2,fall=layer===0?15000+Math.floor(rand(0,5000)):layer===1?22000+Math.floor(rand(0,6000)):30000+Math.floor(rand(0,8000)),passes=Math.max(1,Math.round(3600000/fall)),turnMs=fall*rand(8,30);return {d,layer,passes,x:Math.random(),initial:Math.random(),amp:layer===0?rand(.04,.07):layer===1?rand(.03,.05):rand(.02,.035),sways:Math.round(passes*rand(1.2,2.2)),size:layer===0?rand(.75,1.1):layer===1?rand(.6,.85):rand(.45,.65),turns:Math.round(3600000/turnMs)*(Math.random()<.5?-1:1),rotation:rand(0,360),phase:rand(0,TAU),seed:rand(0,1000)};}).sort((a,b)=>a.d-b.d);
 let bitmaps:HTMLCanvasElement[]=[];
 function makeBitmap(dp:number,level:number,bokeh:boolean){const px=Math.max(1,Math.round(dp*density())),bm=document.createElement('canvas');bm.width=bm.height=px;const p=bm.getContext('2d')!,color=dark()?'#ffffff':'#4A5F7A',center=px/2,main=px/2.2;p.strokeStyle=p.fillStyle=color;p.lineCap='round';const line=(x:number,y:number,X:number,Y:number)=>{p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);p.stroke();};if(bokeh){const g=p.createRadialGradient(center,center,0,center,center,center);g.addColorStop(0,color);g.addColorStop(.45,hex(dark()?'ffffff':'4A5F7A',.6));g.addColorStop(1,hex(dark()?'ffffff':'4A5F7A',0));p.fillStyle=g;p.beginPath();p.arc(center,center,center,0,TAU);p.fill();return bm;}for(let i=0;i<6;i++){const a=i*Math.PI/3,X=center+Math.cos(a)*main,Y=center+Math.sin(a)*main;p.lineWidth=px/(level===0?15:level===1?18:20);line(center,center,X,Y);if(level<2){p.lineWidth=px/(level===0?25:30);const branch=main*(level===0?.4:.25);for(let j=1;j<=(level===0?2:1);j++){const f=level===0?j/3:.5,bx=center+Math.cos(a)*main*f,by=center+Math.sin(a)*main*f,da=level===0?Math.PI/4:Math.PI/3;for(const side of [-1,1])line(bx,by,bx+Math.cos(a+side*da)*branch,by+Math.sin(a+side*da)*branch);}}if(level===0){p.beginPath();p.arc(X,Y,px/20,0,TAU);p.fill();}}p.beginPath();if(level===0){for(let i=0;i<6;i++){const a=i*Math.PI/3,x=center+Math.cos(a)*px/8,y=center+Math.sin(a)*px/8;if(i===0)p.moveTo(x,y);else p.lineTo(x,y);}p.closePath();}else p.arc(center,center,px/(level===1?12:15),0,TAU);p.fill();return bm;}
 function cacheSnow(){bitmaps=[makeBitmap(13.3,0,false),makeBitmap(10,1,false),makeBitmap(13.3,2,true)];}
 let snowTheme:boolean|undefined,snowDensity=0;
 const bats=Array.from({length:12},()=>{const d=Math.random();return {d,start:Math.random(),crossings:6+Math.floor(d*6),left:Math.random()<.5,y:rand(.08,.68),bobs:Math.floor(rand(20,40)),amp:rand(.01,.03),phase:rand(0,TAU),flaps:Math.floor(rand(420,600)),fp:rand(0,TAU)};}).sort((a,b)=>a.d-b.d);
 const lanterns=[.12,.38,.64,.88].map(x=>({x:x+rand(-.04,.04),bobs:Math.floor(rand(24,36)),phase:rand(0,TAU),flickers:Math.floor(rand(600,900)),d:rand(.4,1)}));
 const dark=()=>document.documentElement.classList.contains('dark')||document.documentElement.dataset.theme==='dark';
 function resize(){w=window.innerWidth;h=window.innerHeight;ratio=Math.min(Math.max(1,window.devicePixelRatio||1),2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);c.setTransform(ratio,0,0,ratio,0,0);}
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
  if(mode==='snow'){const d=dark(),den=density();if(snowTheme!==d||snowDensity!==den){snowTheme=d;snowDensity=den;cacheSnow();}const loop=(time%3600000)/3600000,edge=17,wave=.65*Math.sin(time*TAU/24000)+.35*Math.sin(time*TAU/8000+1.3),gust=wave*Math.abs(wave);for(const f of snow){const travel=f.initial+loop*f.passes,p=frac(travel),pass=Math.floor(travel)%f.passes,column=frac(Math.sin(pass*12.9898+f.seed)*43758.547),melt=.4+.6*Math.pow(frac(Math.sin(pass*78.233+f.seed)*12543.123),1.4),fi=Math.max(0,Math.min(1,p/.12)),fo=Math.max(0,Math.min(1,(melt-p)/.12)),v=Math.min(fi,fo),life=v*v*(3-2*v);if(life<=0)continue;const sway=Math.sin(loop*TAU*f.sways+f.phase)*f.amp,rotation=loop*360*f.turns+f.rotation,wind=gust*(.03+.07*f.d),bx=(frac(f.x+column)+sway+wind)*w+tiltX*f.d*13,by=p*(h+edge*2)-edge+tiltY*f.d*13,x=bx< -edge?bx+w+edge*2:bx>w+edge?bx-w-edge*2:bx,ef=by<0?Math.max(0,Math.min(1,(by+edge)/edge)):by>h?Math.max(0,Math.min(1,(h+edge-by)/edge)):1,alpha=(.35+f.d*.55)*(.7+f.size*.3)*ef*life,bm=bitmaps[f.layer],size=(bm.width/den)*f.size;if(alpha>.01&&by> -edge&&by<h+edge){c.save();c.globalAlpha=alpha;c.translate(x,by);c.rotate(rotation*Math.PI/180);c.drawImage(bm,-size/2,-size/2,size,size);c.restore();}}}
  else {const d=dark(),cycle=(time%120000)/120000,ma=d?.5:.4,la=d?.35:.3,moon=d?'FFCC80':'FFA726',bc=d?'9C7FC4':'3B2A4F',r=Math.min(w,h)*.09,mx=w*.78+tiltX*3,my=h*.14+tiltY*3;
   glow(mx,my,r*3.5,moon,ma*.45);circle(mx,my,r,hex(moon,ma));circle(mx-r*.3,my-r*.2,r*.22,'rgba(0,0,0,.06)');circle(mx+r*.35,my+r*.3,r*.15,'rgba(0,0,0,.05)');
   for(const b of bats){const s=24+b.d*36,p=frac(b.start+cycle*b.crossings),travel=p*(w+s*2)-s,x=(b.left?w-travel:travel)+tiltX*b.d*13,y=b.y*h+Math.sin(TAU*cycle*b.bobs+b.phase)*b.amp*h+tiltY*b.d*13;bat(x,y,s,Math.sin(TAU*cycle*b.flaps+b.fp),hex(bc,.3+b.d*.5));}
   for(const l of lanterns){const r=20+l.d*14,y=h-120-r*1.4+Math.sin(TAU*cycle*l.bobs+l.phase)*r*.25+tiltY*l.d*10;lantern(l.x*w+tiltX*l.d*10,y,r,la,.8+.2*Math.sin(TAU*cycle*l.flickers));}
  }frame=requestAnimationFrame(draw);
 }
 const pointer=(e:PointerEvent)=>{tiltX=(e.clientX/Math.max(w,1)-.5)*1.2;tiltY=(e.clientY/Math.max(h,1)-.5)*1.2;};
 resize();window.addEventListener('resize',resize);window.addEventListener('pointermove',pointer,{passive:true});frame=requestAnimationFrame(draw);
 return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',pointer);c.clearRect(0,0,w,h);};
}
