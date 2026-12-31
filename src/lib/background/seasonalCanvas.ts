export function mountSeasonal(canvas:HTMLCanvasElement,mode:'snow'|'halloween',reduced:()=>boolean){
 const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};
 let frame=0,w=0,h=0,ratio=1;
 const particles=Array.from({length:65},()=>({x:Math.random(),y:Math.random(),r:1+Math.random()*3,s:.2+Math.random()*.5,a:Math.random()*6}));
 function resize(){w=innerWidth;h=innerHeight;ratio=Math.min(devicePixelRatio||1,2);canvas.width=w*ratio;canvas.height=h*ratio;ctx!.setTransform(ratio,0,0,ratio,0,0);}
 function draw(){ctx!.clearRect(0,0,w,h);if(!reduced())for(const p of particles){const x=p.x*w+Math.sin(p.a)*15,y=p.y*h;ctx!.fillStyle=mode==='snow'?'rgba(255,255,255,.65)':'rgba(255,132,40,.65)';ctx!.beginPath();ctx!.arc(x,y,p.r,0,Math.PI*2);ctx!.fill();p.y=(p.y+p.s/Math.max(h,1))%1;p.a+=.015;}frame=requestAnimationFrame(draw);}
 resize();window.addEventListener('resize',resize);frame=requestAnimationFrame(draw);
 return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);ctx.clearRect(0,0,w,h);};
}