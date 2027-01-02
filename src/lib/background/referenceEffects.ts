import type {Renderer } from './engine';
import { glossyShapes } from './glossyShapes';
import { spaceBackground } from './space';
import { spiderweb } from './spiderweb';
const TAU=Math.PI*2;
const rand=()=>Math.random();
const wrap=(n:number,m=1)=>(n%m+m)%m;
export function referenceEffects(mode:string):Renderer {
 if(mode==='shapes')return glossyShapes();
 if(mode==='space')return spaceBackground();
 if(mode==='mesh')return spiderweb();
 const circles=[[.20,.05,8000,.225,.025,7000,133,0,.05,.8],[.85,.03,9000,.185,.035,6500,93,2,.035,.6],[.715,.035,7500,.44,.04,8500,67,2,.04,.4],[.815,.035,9500,.785,.035,7200,107,1,.035,.7],[.24,.04,8200,.765,.035,6800,60,0,.04,.5],[.525,.025,8800,.895,.025,7800,73,1,.04,.6]] as const;
 const rings=[[.2,.2,.3,.25,9000,8000,[47,63,80],.8],[.85,.15,.8,.2,10000,7500,[43,60],.6],[.5,.5,.55,.55,8500,9500,[37,53,70],.5],[.15,.75,.2,.8,7000,8000,[50,67],.7],[.8,.85,.85,.8,8800,7600,[40,57,73],.6],[.75,.4,.8,.45,9200,8400,[45,62],.4]] as const;
 const periods=[2600,3400,2200,3000,3700,2800];
 const mesh=Array.from({length:18},()=>({x:rand(),y:rand(),vx:(rand()-.5)*.00035,vy:(rand()-.5)*.00035}));
 const stars=Array.from({length:110},()=>({x:rand(),y:rand(),z:.25+rand()*.85,tw:rand()*TAU}));
 const particles=Array.from({length:46},()=>({x:rand(),y:rand(),vx:(rand()-.5)*.0005,vy:(rand()-.5)*.0005,r:2+rand()*2.5}));
 const blobs=Array.from({length:7},(_,i)=>({x:.15+(i%4)*.22,y:.2+(i%3)*.28,r:52+(i%3)*26,vy:(i%2===0?-1:1)*(.00035+rand()*.0003),phase:i*1.1}));
 let cols:{x:number;y:number;speed:number}[]=[];let matrixWidth=0;
 let cachedThemeKey='',dark=false,ink='#315bd8',ink2='#7954c7',ink3='#1785a8',matrixInk='#15803d';
 return (ctx,f)=>{
 const {width:w,height:h,time,dt,tiltX,tiltY}=f;
 const step=Math.min(4,dt/(1000/60));const root=document.documentElement;
 const themeKey=root.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'system-dark':'system-light');
 if(themeKey!==cachedThemeKey){
  cachedThemeKey=themeKey;dark=themeKey==='dark'||themeKey==='system-dark';
  const styles=getComputedStyle(root);
  ink=styles.getPropertyValue('--primary').trim()||'#315bd8';
  ink2=styles.getPropertyValue('--secondary').trim()||'#7954c7';
  ink3=styles.getPropertyValue('--tertiary').trim()||'#1785a8';
  matrixInk=styles.getPropertyValue('--matrix-ink').trim()||(dark?'#22c55e':'#15803d');
 }
 const circle=(x:number,y:number,r:number)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);};
 const move=(p:{x:number;y:number;vx:number;vy:number})=>{p.x=wrap(p.x+p.vx*step);p.y=wrap(p.y+p.vy*step);};
 ctx.save();if(mode!=='space'&&mode!=='circles'&&mode!=='rings')ctx.translate(tiltX*26,tiltY*26);
 if(mode==='circles'||mode==='rings'){
 const t=time*.75;
 const colors=[ink,ink2,ink3];
 if(mode==='circles'){
 for(const [x,sx,px,y,sy,py,r,c,a,depth] of circles){
 const cx=w*(x+sx*Math.sin(t*TAU/px))+tiltX*depth*17;
 const cy=h*(y+sy*Math.sin(t*TAU/py))+tiltY*depth*17;
 ctx.globalAlpha=a;ctx.fillStyle=colors[c];circle(cx,cy,r);ctx.fill();
 }
 }else{
 rings.forEach(([x,y,ex,ey,px,py,radii,depth],i)=>{
 const cx=w*(x+(ex-x)/2*(1+Math.sin(t*TAU/px)))+tiltX*depth*17;
 const cy=h*(y+(ey-y)/2*(1+Math.sin(t*TAU/py)))+tiltY*depth*17;
 const ripple=(t/periods[i])%1,inner=radii[0],outer=radii[radii.length-1],spacing=(outer-inner)/(radii.length-1);
 for(let j=0;j<radii.length;j++){
 const pos=j+ripple,travel=pos/radii.length;
 ctx.globalAlpha=.15*(1-travel)*Math.min(1,pos/.6);
 ctx.strokeStyle=colors[i%3];ctx.lineWidth=2-.8*travel;
 circle(cx,cy,inner+pos*spacing);ctx.stroke();
 }
 });
 }
 ctx.globalAlpha=1;
 }else if(mode==='mesh'){
 ctx.strokeStyle=ink2;ctx.fillStyle=ink;mesh.forEach(move);
 for(let i=0;i<mesh.length;i++){const a=mesh[i];for(let j=i+1;j<mesh.length;j++){const b=mesh[j],d=Math.hypot((a.x-b.x)*w,(a.y-b.y)*h);if(d<175){ctx.globalAlpha=(1-d/175)*(dark?.35:.24);ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(a.x*w,a.y*h);ctx.lineTo(b.x*w,b.y*h);ctx.stroke();}}ctx.globalAlpha=dark?.65:.45;circle(a.x*w,a.y*h,3);ctx.fill();}
 }else if(mode==='space'){
 for(const s of stars){s.tw+=.04*step;const x=wrap(s.x*w+tiltX*26*s.z*1.4,w),y=wrap(s.y*h+tiltY*26*s.z*1.4,h);ctx.globalAlpha=Math.max(0,(.35+.55*Math.sin(s.tw))*(dark?.95:.55));ctx.fillStyle=s.z>.8?ink2:ink;circle(x,y,s.z*2.2);ctx.fill();}
 }else if(mode==='grid'){
 ctx.fillStyle=ink;for(let x=0;x<w+34;x+=34)for(let y=0;y<h+34;y+=34){const wave=Math.sin(time*.002+(x+y)*.012);ctx.globalAlpha=(.14+.2*Math.max(0,wave))*(dark?1.2:.9);circle(x,y,1.8+wave*.6);ctx.fill();}
 }else if(mode==='particles'){
 ctx.fillStyle=ink;ctx.strokeStyle=ink2;particles.forEach(move);for(let i=0;i<particles.length;i++){const a=particles[i];ctx.globalAlpha=dark?.65:.45;circle(a.x*w,a.y*h,a.r);ctx.fill();for(let j=i+1;j<particles.length;j++){const b=particles[j],d=Math.hypot((a.x-b.x)*w,(a.y-b.y)*h);if(d<115){ctx.globalAlpha=(1-d/115)*.22;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x*w,a.y*h);ctx.lineTo(b.x*w,b.y*h);ctx.stroke();}}}
 }else if(mode==='lava'){
 const palette=[ink,ink2,ink3];for(let i=0;i<blobs.length;i++){const b=blobs[i];b.y+=b.vy*step;if(b.y<-.15)b.y=1.15;if(b.y>1.15)b.y=-.15;b.phase+=.012*step;const x=b.x*w+Math.sin(b.phase)*28,y=b.y*h,r=b.r*1.45;const grad=ctx.createRadialGradient(x,y,b.r*.1,x,y,r);grad.addColorStop(0,palette[i%3]);grad.addColorStop(1,'transparent');ctx.globalAlpha=dark?.42:.22;ctx.fillStyle=grad;circle(x,y,r);ctx.fill();}
 }else if(mode==='matrix'){
 if(matrixWidth!==w){matrixWidth=w;cols=Array.from({length:Math.ceil(w/16)+2},(_,i)=>({x:i*16,y:rand()*h,speed:2.5+rand()*5}));}
 ctx.font='600 14px monospace';ctx.fillStyle=matrixInk;ctx.globalAlpha=dark?.65:.35;for(const c of cols){ctx.fillText(String.fromCharCode(0x30A0+Math.floor(rand()*96)),c.x,c.y);c.y+=c.speed*step;if(c.y>h+20)c.y=-20;}
 }
 ctx.restore();
 };
}
