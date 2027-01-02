/** Lightweight, reversible navbar snowfall. */
export function startSnow(bar: HTMLElement, host: HTMLElement = document.body, winter = false): () => void {
 const canvas = document.createElement('canvas');
 canvas.setAttribute('aria-hidden', 'true');
 canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
 const ctx = canvas.getContext('2d');
 const cap = document.createElement('canvas');
 cap.setAttribute('aria-hidden','true');
 cap.style.cssText='position:absolute;left:0;top:-12px;width:100%;height:calc(100% + 12px);pointer-events:none;z-index:2';
 const capCtx=cap.getContext('2d');
 if (!ctx || !capCtx) return () => {};
 const oldPosition=bar.style.position;
 if(getComputedStyle(bar).position==='static')bar.style.position='relative';
 bar.appendChild(cap);
 host.prepend(canvas);
 const media = matchMedia('(prefers-reduced-motion: reduce)');
 const light = matchMedia('(prefers-color-scheme: light)');
 const random = (a:number,b:number) => a+Math.random()*(b-a);
 type Flake = {x:number;y:number;r:number;speed:number;phase:number;alpha:number};
 let w=0,h=0,box=bar.getBoundingClientRect(),radius=0,raf=0,last=performance.now();
 let depth=new Float32Array(0),flakes:Flake[]=[],released:Flake[]=[];
 const step=2, maxDepth=winter?18:6.5, cornerClearance=winter?4:14;
 const flake=(initial=false):Flake=>({x:random(0,w),y:initial?random(0,h):-5,r:winter?random(.55,1.35):random(.9,2.25),speed:winter?random(30,68):random(20,50),phase:random(0,6.28),alpha:random(.65,.95)});
 const edge=(x:number)=>{const d=Math.min(x,box.width-x);return d>=radius?0:radius-Math.sqrt(Math.max(0,radius*radius-(radius-d)*(radius-d)));};
 const limit=(x:number)=>{const d=Math.min(x,box.width-x);const t=Math.max(0,Math.min(1,(d-radius)/cornerClearance));return maxDepth*t*(.91+.09*Math.sin(x/23));};
 function measure(){
  const old=box; box=bar.getBoundingClientRect();
  radius=Math.min(parseFloat(getComputedStyle(bar).borderTopLeftRadius)||0,box.width/2,box.height/2);
  const n=Math.max(2,Math.ceil(box.width/step)+1);
  if(n!==depth.length){const previous=depth;depth=new Float32Array(n);if(previous.length)for(let i=0;i<n;i++)depth[i]=previous[Math.round(i*(previous.length-1)/(n-1))];}
  if(old.width!==box.width) for(let i=0;i<n;i++)depth[i]=Math.min(depth[i],limit(i*step));
 }
 function resize(){const dpr=Math.min(devicePixelRatio||1,2);w=document.documentElement.clientWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx!.setTransform(dpr,0,0,dpr,0,0);measure();cap.width=Math.round(bar.clientWidth*dpr);cap.height=Math.round((bar.clientHeight+12)*dpr);capCtx!.setTransform(dpr,0,0,dpr,0,0);}
 function deposit(x:number,amount:number){const c=Math.round(x/step);for(let i=Math.max(0,c-3);i<=Math.min(depth.length-1,c+3);i++){const dx=i-c;depth[i]=Math.min(limit(i*step),depth[i]+amount*Math.exp(-dx*dx/4));}}
 function sweep(e:PointerEvent){if(media.matches || !e.buttons)return;const x=e.clientX-box.left,y=e.clientY-box.top;if(x<0||x>box.width||y < -14||y>box.height)return;const c=Math.round(x/step);for(let i=Math.max(0,c-12);i<=Math.min(depth.length-1,c+12);i++)depth[i]*=Math.min(1,.35+Math.abs(i-c)/16);}
 function release(e:PointerEvent){
  if(media.matches)return;
  const x=e.clientX-box.left,y=e.clientY-box.top;
  if(x<0||x>box.width||y < -18||y>18)return;
  const c=Math.round(x/step);
  for(let i=Math.max(0,c-9);i<=Math.min(depth.length-1,c+9);i++){
   const amount=depth[i]; if(amount<.35)continue;
   depth[i]=0;
   for(let j=0;j<Math.ceil(amount*3);j++)
    released.push({x:box.left+i*step+random(-2,2),y:box.top+edge(i*step)-amount,r:random(.6,1.5),speed:random(55,125),phase:random(0,6.28),alpha:random(.65,.95)});
  }
 }
 function drawCap(){
  capCtx!.clearRect(0,0,cap.width,cap.height);
  if(!depth.length)return;
  capCtx!.save();
  capCtx!.beginPath();capCtx!.rect(0,0,box.width,bar.clientHeight+12);capCtx!.clip();capCtx!.translate(-box.left,-box.top+12);
  capCtx!.beginPath();
  const base=(i:number)=>box.top+edge(Math.min(i*step,box.width));
  capCtx!.moveTo(box.left,base(0));
  for(let i=0;i<depth.length;i++){const x=Math.min(i*step,box.width);capCtx!.lineTo(box.left+x,base(i)-depth[i]);}
  for(let i=depth.length-1;i>=0;i--)capCtx!.lineTo(box.left+Math.min(i*step,box.width),base(i)+.7);
  capCtx!.closePath();
  const gradient=capCtx!.createLinearGradient(0,box.top-5,0,box.top+5);gradient.addColorStop(0,light.matches?'#f1f7ff':'#ffffff');gradient.addColorStop(1,light.matches?'#c5d9f2':'#dce5ee');capCtx!.fillStyle=gradient;capCtx!.fill();capCtx!.restore();
 }
 function frame(now:number){
  const dt=Math.min((now-last)/1000,.05);last=now;measure();ctx!.clearRect(0,0,w,h);ctx!.shadowBlur=0;
  if(media.matches){for(let i=0;i<depth.length;i++)depth[i]=limit(i*step)*.65;}
  else if(!document.hidden){
   for(let k=0;k<3;k++)deposit(random(0,box.width),dt*(winter?.72:.48));
   flakes=flakes.filter(f=>{const before=f.y;f.phase+=dt;f.y+=f.speed*dt;f.x+=Math.sin(f.phase)*10*dt;
    const x=f.x-box.left;if(x>=0&&x<=box.width){const i=Math.min(depth.length-1,Math.max(0,Math.round(x/step)));const surface=box.top+edge(x)-depth[i];if(before<=surface&&f.y>=surface){deposit(x,f.r*.7);return false;}}
    if(f.y>h+5)return false;
    ctx!.beginPath();ctx!.fillStyle=light.matches?'rgba(157,187,214,'+f.alpha+')':'rgba(255,255,255,'+f.alpha+')';if(f.r>1.8){ctx!.shadowColor=light.matches?'rgba(135,174,207,.5)':'rgba(255,255,255,.7)';ctx!.shadowBlur=5;}ctx!.arc(f.x,f.y,f.r,0,Math.PI*2);ctx!.fill();ctx!.shadowBlur=0;return true;});
   released=released.filter(f=>{
    f.phase+=dt;f.y+=f.speed*dt;f.x+=Math.sin(f.phase)*18*dt;
    if(f.y>h+5)return false;
    ctx!.beginPath();ctx!.fillStyle='rgba(255,255,255,'+f.alpha+')';ctx!.arc(f.x,f.y,f.r,0,Math.PI*2);ctx!.fill();return true;
   });
   const wanted=Math.min(100,Math.max(42,Math.round(w*h/11000)));while(flakes.length<wanted)flakes.push(flake());
  }
  drawCap();raf=requestAnimationFrame(frame);
 }
 resize();if(!media.matches)flakes=Array.from({length:Math.min(100,Math.max(42,Math.round(w*h/11000)))},()=>flake(true));
 addEventListener('resize',resize);addEventListener('pointermove',sweep,{passive:true});addEventListener('pointerdown',release,{passive:true});const observer=new ResizeObserver(resize);observer.observe(bar);raf=requestAnimationFrame(frame);
 return ()=>{cancelAnimationFrame(raf);observer.disconnect();removeEventListener('resize',resize);removeEventListener('pointermove',sweep);removeEventListener('pointerdown',release);canvas.remove();cap.remove();bar.style.position=oldPosition;};
}
