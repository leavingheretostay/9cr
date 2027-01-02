
import type { Renderer } from './engine';
const R=10,S=20,T=Math.PI*2;
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const rgba=(c:string,a:number)=>`rgba(${parseInt(c.slice(1,3),16)},${parseInt(c.slice(3,5),16)},${parseInt(c.slice(5,7),16)},${clamp(a,0,1)})`;
function rng(seed:number){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
type Node={ox:number;oy:number;vx:number;vy:number;phase:number};
type Leg={side:number;rank:number;baseAngle:number;reach:number;footX:number;footY:number;startX:number;startY:number;targetX:number;targetY:number;stepT:number;stepping:boolean};
export function spiderweb():Renderer{
 const random=rng(20270101);
 const nodes:Node[][]=Array.from({length:R},()=>Array.from({length:S},()=>({ox:0,oy:0,vx:0,vy:0,phase:random()*T})));
 const spider={x:0,y:0,angle:Math.PI*.5,ring:4,spoke:0,tr:6,ts:4,pause:0,orbit:0,legs:[] as Leg[]};
 const ripples:{x:number;y:number;radius:number;strength:number}[]=[];
 let lastTime:number|undefined,tx=0,ty=0,w0=0,h0=0;
 const anchor=(r:number,s:number,t:number,cx:number,cy:number,maxR:number)=>{
 const n=(r+1)/R,rad=Math.pow(n,.92)*maxR*1.18,a=s/S*T,amp=14*(.25+n*.95);
 const x=cx+Math.cos(a)*rad*(1+.032*Math.sin(t*.55+n*2.4))+Math.sin(t*.42+n*3.1+a*2)*amp+Math.sin(t*.78-n*4.7+s*.45)*amp*.42+tx*n*26;
 const y=cy+Math.sin(a)*rad*(1+.032*Math.sin(t*.55+n*2.4))+Math.cos(t*.36+n*2.6-a*2)*amp+Math.cos(t*.67+n*5.2-s*.38)*amp*.42+ty*n*26;
 return {x,y};
 };
 const trigger=(x:number,y:number,strength=1.35)=>ripples.push({x,y,radius:10,strength});
 return(ctx,{width:w,height:h,dt,time,tiltX,tiltY})=>{
 const cx=w*.5,cy=h*.5,maxR=Math.hypot(w,h)*.62;
 if(w!==w0||h!==h0){w0=w;h0=h;spider.x=cx+maxR*.42;spider.y=cy;spider.legs=Array.from({length:8},(_,i)=>{const side=i<4?-1:1,rank=i%4,baseAngle=side*(.42+rank*.48),reach=34+(rank===1||rank===2?12:4),footX=spider.x+Math.cos(spider.angle+baseAngle)*reach,footY=spider.y+Math.sin(spider.angle+baseAngle)*reach;return{side,rank,baseAngle,reach,footX,footY,startX:footX,startY:footY,targetX:footX,targetY:footY,stepT:1,stepping:false};});}
 const elapsed=lastTime===undefined?0:(time-lastTime+3600000)%3600000;lastTime=time;
 const step=dt>0?clamp(elapsed/dt,0,2)*dt:0,t=time*.001;
 tx+=(tiltX*.9-tx)*.08;ty+=(-tiltY*.9-ty)*.08;
 for(let i=ripples.length-1;i>=0;i--){const p=ripples[i];p.radius+=step*.52;p.strength*=Math.pow(.96,step/16);if(p.strength<.02||p.radius>maxR*1.35)ripples.splice(i,1);}
 for(let r=0;r<R;r++)for(let s=0;s<S;s++){const n=nodes[r][s],a=anchor(r,s,t,cx,cy,maxR);let fx=0,fy=0;
 for(const p of ripples){const dx=a.x-p.x,dy=a.y-p.y,d=Math.hypot(dx,dy)||1,b=Math.exp(-Math.pow((d-p.radius)/58,2));if(b>.02){fx+=dx/d*b*p.strength*2.8;fy+=dy/d*b*p.strength*2.8;}}
 const dx=a.x-spider.x,dy=a.y-spider.y,d=Math.hypot(dx,dy);if(d<70&&d>1){const pull=(1-d/70)*.14;fx-=dx/d*pull;fy-=dy/d*pull;}
 n.vx=(n.vx-n.ox*.045+fx)*.90;n.vy=(n.vy-n.oy*.045+fy)*.90;n.ox+=n.vx;n.oy+=n.vy;
 }
 const sp=spider;
 if(step>0){if(sp.pause>0)sp.pause-=step;else{const n=nodes[sp.tr][sp.ts],a=anchor(sp.tr,sp.ts,t,cx,cy,maxR),dx=a.x+n.ox-sp.x,dy=a.y+n.oy-sp.y,d=Math.hypot(dx,dy);if(d<10){sp.ring=sp.tr;sp.spoke=sp.ts;if(random()<.28)sp.pause=380+random()*680;sp.tr=clamp(sp.ring+Math.floor(random()*3)-1,1,R-2);sp.ts=(sp.spoke+Math.floor(random()*5)-2+S)%S;}else{const speed=step*.11;sp.x+=dx/d*speed;sp.y+=dy/d*speed;let diff=Math.atan2(dy,dx)-sp.angle;while(diff>Math.PI)diff-=T;while(diff<-Math.PI)diff+=T;sp.angle+=diff*.12;}}}
 for(const leg of sp.legs){const ix=sp.x+Math.cos(sp.angle+leg.baseAngle)*leg.reach,iy=sp.y+Math.sin(sp.angle+leg.baseAngle)*leg.reach;if(!leg.stepping&&Math.hypot(ix-leg.footX,iy-leg.footY)>22&&step>0){leg.stepping=true;leg.stepT=0;leg.startX=leg.footX;leg.startY=leg.footY;leg.targetX=ix;leg.targetY=iy;}if(leg.stepping&&step>0){leg.stepT+=step*.0065;if(leg.stepT>=1){leg.stepT=1;leg.stepping=false;leg.footX=leg.targetX;leg.footY=leg.targetY;const r=clamp(Math.round(Math.hypot(leg.footX-cx,leg.footY-cy)/maxR*R),0,R-1),s=((Math.round(Math.atan2(leg.footY-cy,leg.footX-cx)/T*S)%S)+S)%S;nodes[r][s].vx+=(random()-.5)*1.4;nodes[r][s].vy+=(random()-.5)*1.4;}else{const e=1-Math.pow(1-leg.stepT,2);leg.footX=lerp(leg.startX,leg.targetX,e);leg.footY=lerp(leg.startY,leg.targetY,e);}}}
 const light=document.documentElement.dataset.theme==='light'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme: light)').matches),blue='#1E5AA8',teal='#00AFAE';
 ctx.save();
 const glow=(x:number,y:number,r:number,c:string,a:number)=>{const g=ctx.createRadialGradient(x,y,10,x,y,r);g.addColorStop(0,rgba(c,a));g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);};
 glow(cx*.55+tx*18,cy*.55+ty*18,Math.max(w,h)*.55,blue,light?.14:.22);glow(cx*1.45-tx*20,cy*1.35-ty*20,Math.max(w,h)*.52,teal,light?.12:.18);
 const pts=nodes.map((row,r)=>row.map((n,s)=>{const a=anchor(r,s,t,cx,cy,maxR);return{x:a.x+n.ox,y:a.y+n.oy};}));
 const base=light?.34:.30;
 ctx.lineWidth=1.05;for(let s=0;s<S;s++){const p=pts[R-1][s],g=ctx.createLinearGradient(cx,cy,p.x,p.y);g.addColorStop(0,rgba(teal,base*.55));g.addColorStop(.55,rgba(blue,base));g.addColorStop(1,rgba(teal,base*.35));ctx.strokeStyle=g;ctx.beginPath();ctx.moveTo(cx+tx*6,cy+ty*6);for(let r=0;r<R;r++)ctx.lineTo(pts[r][s].x,pts[r][s].y);ctx.stroke();}
 for(let r=0;r<R;r++){ctx.strokeStyle=rgba(r%2===0?blue:teal,base*(.65+r/R*.55));ctx.lineWidth=.95;ctx.beginPath();for(let s=0;s<=S;s++){const p=pts[r][s%S];if(s===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}ctx.stroke();}
 for(let r=1;r<R-1;r+=2)for(let s=0;s<S;s+=2){const p=pts[r][s];ctx.fillStyle=rgba(teal,light?.42:.48);ctx.beginPath();ctx.arc(p.x,p.y,1.5,0,T);ctx.fill();}
 ctx.save();ctx.strokeStyle=light?'rgba(15,23,42,.14)':'rgba(0,0,0,.42)';ctx.lineWidth=2.2;
 for(const l of sp.legs){const lift=l.stepping?Math.sin(l.stepT*Math.PI)*10:0,mx=(sp.x+l.footX)*.5+Math.cos(sp.angle+l.side*1.4)*10,my=(sp.y+l.footY)*.5+Math.sin(sp.angle+l.side*1.4)*10-lift*.5;ctx.beginPath();ctx.moveTo(sp.x+4,sp.y+6);ctx.lineTo(mx+4,my+6);ctx.lineTo(l.footX+4,l.footY+6);ctx.stroke();}
 for(const l of sp.legs){const lift=l.stepping?Math.sin(l.stepT*Math.PI)*12:0,mx=(sp.x+l.footX)*.5+Math.cos(sp.angle+l.side*1.35)*12,my=(sp.y+l.footY)*.5+Math.sin(sp.angle+l.side*1.35)*12-lift;ctx.strokeStyle=light?'#1E293B':'#E2E8F0';ctx.lineWidth=2.1;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sp.x,sp.y);ctx.lineTo(mx,my);ctx.lineTo(l.footX,l.footY);ctx.stroke();}
 ctx.translate(sp.x,sp.y);ctx.rotate(sp.angle);
 const ellipse=(x:number,y:number,rx:number,ry:number)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,T);ctx.fill();};
 ctx.fillStyle=light?'#1E293B':'#11151B';ctx.strokeStyle=rgba(teal,.85);ctx.lineWidth=1.4;ellipse(-11,0,11,8);ctx.stroke();ctx.fillStyle=rgba(blue,.75);ellipse(-12,0,5.5,3.2);ctx.fillStyle=light?'#0F172A':'#1E242D';ellipse(4,0,7,5.6);ctx.fillStyle=teal;ctx.beginPath();ctx.arc(9.5,-2.1,1.3,0,T);ctx.arc(9.5,2.1,1.3,0,T);ctx.fill();ctx.restore();ctx.restore();
 };
}
