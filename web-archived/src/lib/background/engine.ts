export interface Frame { width:number; height:number; density:number; time:number; dt:number; tiltX:number; tiltY:number; }
export type Renderer=(ctx:CanvasRenderingContext2D,frame:Frame)=>void;
export function mountEngine(canvas:HTMLCanvasElement,renderer:Renderer,speed:()=>number,parallax:()=>boolean,reduced:()=>boolean){
 const ctx=canvas.getContext('2d'); if(!ctx) return ()=>{};
 let w=0,h=0,dpr=1,time=0,last=0,raf=0,dirty=true,tx=0,ty=0,px=0,py=0;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const colorScheme=matchMedia('(prefers-color-scheme: dark)');
 const resize=()=>{const rect=canvas.getBoundingClientRect(); w=rect.width;h=rect.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));dirty=true;};
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 const pointer=(e:PointerEvent)=>{px=(e.clientX/Math.max(1,innerWidth)-.5)*2;py=(e.clientY/Math.max(1,innerHeight)-.5)*2;dirty=true;};
 const leave=()=>{px=0;py=0;dirty=true;};
 const invalidate=()=>{dirty=true;last=0;if(!raf&&!document.hidden)raf=requestAnimationFrame(tick);};
 const themeObserver=new MutationObserver(invalidate);themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 colorScheme.addEventListener('change',invalidate);
 const tick=(now:number)=>{raf=0;if(document.hidden)return;const dt=last?Math.min(64,now-last):0;last=now;const moving=!motion.matches&&!reduced()&&speed()>0;time=(time+(moving?dt*speed():0))%3600000;
 if(parallax()&&moving){tx+=(px-tx)*.05;ty+=(py-ty)*.05;}else{tx=0;ty=0;}
 if(moving||dirty){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);renderer(ctx,{width:w,height:h,density:dpr,time,dt,tiltX:tx,tiltY:ty});dirty=false;}
 if(moving)raf=requestAnimationFrame(tick);
 };
 const visibility=()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}else invalidate();};
 document.addEventListener('visibilitychange',visibility);window.addEventListener('pointermove',pointer,{passive:true});document.documentElement.addEventListener('pointerleave',leave);motion.addEventListener('change',invalidate);invalidate();
 return ()=>{if(raf)cancelAnimationFrame(raf);observer.disconnect();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pointermove',pointer);document.documentElement.removeEventListener('pointerleave',leave);motion.removeEventListener('change',invalidate);colorScheme.removeEventListener('change',invalidate);themeObserver.disconnect();};
}
export function palette(){if(typeof document==='undefined')return ['#8a8aff','#b28cff','#67a9ff'];const s=getComputedStyle(document.documentElement);return ['--accent','--secondary','--tertiary'].map((k,i)=>s.getPropertyValue(k).trim()||['#8a8aff','#b28cff','#67a9ff'][i]);}
export function withAlpha(ctx:CanvasRenderingContext2D,color:string,alpha:number){ctx.globalAlpha=alpha;ctx.fillStyle=color;}

