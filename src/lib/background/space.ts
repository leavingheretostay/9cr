import type {Renderer } from './engine';
import { drawSpaceStation } from './spaceStation';
const N=300, TAU=Math.PI*2, LOOP=3600000;
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const fract=(v:number)=>v-Math.floor(v);
export function spaceBackground():Renderer {
 let seed=20260101;const rng=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
 const x=new Float32Array(N),y=new Float32Array(N),size=new Float32Array(N),alpha=new Float32Array(N),tint=new Int8Array(N),depth=new Float32Array(N),progress=new Float32Array(N),twinkle=new Float32Array(N),speed=new Float32Array(N),rate=new Float32Array(N);
 const place=(i:number,deg:number)=>{let d;do{d=Math.sqrt(rng())*1.5;}while(d<.15);const a=deg*Math.PI/180;x[i]=Math.cos(a)*d;y[i]=Math.sin(a)*d;};
 for(let i=0;i<N;i++){place(i,(i*137.5)%360);size[i]=.67+rng()*1.17;alpha[i]=.6+rng()*.4;const r=rng();tint[i]=r<.7?0:r<.88?1:2;rate[i]=.5+rng();twinkle[i]=rng()*TAU;depth[i]=i/N;speed[i]=.3+depth[i]*2.2;progress[i]=rng();}
 let current=1,warp=1,pending=0,elapsed=0,lastTime:number|undefined,meteor:{x:number;y:number;angle:number;p:number}|null=null,cooldown=4500;
 const rgba=(hex:string,a:number)=>`rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${clamp(a,0,1)})`;
 return (ctx,{width:w,height:h,dt,time,tiltX,tiltY})=>{
 const step=clamp(dt,0,64);const delta=lastTime===undefined?0:(time-lastTime+LOOP)%LOOP;lastTime=time;const target=step>0?clamp(delta/step,0,2):1;const boosted=1+(target-1)*3;current+=(target-current)*clamp(step/1000*2.5,0,1);warp+=(boosted-warp)*clamp(step/1000*5,0,1);elapsed+=step;pending+=step*warp;
 if(elapsed>=16){const travel=.0025*(pending/16.67);for(let i=0;i<N;i++){twinkle[i]=(twinkle[i]+travel*40*rate[i])%TAU;progress[i]+=travel*speed[i];if(progress[i]>=1){progress[i]=fract(progress[i]);place(i,rng()*360);}}elapsed-=16;pending=0;}
 cooldown-=step;if(!meteor&&cooldown<=0){meteor={x:rng()*w*.85,y:rng()*h*.35,angle:(128+rng()*24)*Math.PI/180,p:0};cooldown=6500+rng()*8500;}if(meteor){meteor.p+=step/1100*Math.max(.4,current);if(meteor.p>=1)meteor=null;}
 const root=document.documentElement,light=root.dataset.theme==='light'||(!root.dataset.theme&&matchMedia('(prefers-color-scheme: light)').matches),mono=root.dataset.monochrome==='true',accents=root.dataset.colorAccents!=='false';
 const blue=mono?'#9BA3B0':accents?'#1E5AA8':light?'#005FAC':'#A4C9FF',teal=mono?'#C8CED8':accents?'#00AFAE':light?'#005FAC':'#A4C9FF';
 const glow=(cx:number,cy:number,rx:number,ry:number,color:string,a:number,center:number,mid:number)=>{ctx.save();ctx.translate(cx,cy);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,rgba(color,center));g.addColorStop(.55,rgba(color,mid));g.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=a;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,TAU);ctx.fill();ctx.restore();};
 const n=.85*(light?.14:.24),tx=tiltX*.9,ty=-tiltY*.9;glow(w*.22+tx*14,h*.26+ty*14,w*.45,h*.38,blue,n,.7,.22);glow(w*.78-tx*16,h*.72-ty*16,w*.48,h*.42,teal,n*.9,.65,.18);
 const colors=mono?(light?['#2B303A','#565E68','#7A828C']:['#FFFFFF','#D2D8E2','#9BA3B0']):(light?['#1A2530','#213A6B','#5C4223']:['#FFFFFF','#CAD8FF','#FFE6C2']);
 const streak=clamp((warp-1.3)/4,0,1)*.12;
 for(let i=0;i<N;i++){const z=Math.max(.01,1-progress[i]);if(z<.05||z>1.5)continue;const pf=1/z,bx=x[i]*w*.5,by=y[i]*h*.5,px=tx*depth[i]*50*(1-clamp(z,0,1)),py=ty*depth[i]*50*(1-clamp(z,0,1)),hx=w*.5+bx*pf+px,hy=h*.5+by*pf+py,tw=z>.5?.7+.3*Math.sin(twinkle[i]):1,a=clamp(alpha[i]*tw,0,1),col=colors[tint[i]];ctx.strokeStyle=col;ctx.fillStyle=col;if(streak>0&&z<.85){const tf=1/(z+streak);ctx.globalAlpha=a*.82;ctx.lineWidth=Math.max(1,size[i]*pf*.65);ctx.beginPath();ctx.moveTo(w*.5+bx*tf+px,h*.5+by*tf+py);ctx.lineTo(hx,hy);ctx.stroke();}else{ctx.globalAlpha=a*.2;ctx.beginPath();ctx.arc(hx,hy,size[i]*pf*.8,0,TAU);ctx.fill();}ctx.globalAlpha=a;ctx.beginPath();ctx.arc(hx,hy,Math.max(.7,size[i]*pf*.5),0,TAU);ctx.fill();}
 ctx.globalAlpha=1;
 drawSpaceStation(ctx,w,h,time,tx,ty,light);
 if(meteor){const m=meteor,d=Math.max(w,h)*1.15*m.p,cx=m.x+Math.cos(m.angle)*d,cy=m.y+Math.sin(m.angle)*d;ctx.strokeStyle=colors[0];ctx.globalAlpha=(1-m.p)*.85;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx-Math.cos(m.angle)*110,cy-Math.sin(m.angle)*110);ctx.stroke();}
 ctx.globalAlpha=1;
 };
}
