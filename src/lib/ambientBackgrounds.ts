import type { Effect } from './settings';
const fract=(x:number)=>x-Math.floor(x);
const hash=(x:number)=>fract(Math.sin(x*127.1+311.7)*43758.5453);
export function drawAmbient(ctx:CanvasRenderingContext2D,effect:Effect|'none',w:number,h:number,t:number,dark:boolean,tx:number,ty:number){
 const ox=tx*18,oy=ty*18;
 const dot=(x:number,y:number,r:number,color:string)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
 const line=(x:number,y:number,X:number,Y:number,color:string)=>{ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()};
 const glow=dark?'#a5b4fc':'#6366f1',dim=dark?'#5c6799':'#a5b4fc';
 if(effect==='mesh'){const step=56;for(let y=-step;y<h+step;y+=step){for(let x=-step;x<w+step;x+=step){const wave=(a:number,b:number)=>Math.sin(a*.009+t*.0005+b*.004)*13;ctx.globalAlpha=.16;line(x+wave(y,x)+ox,y,x+step+wave(y,x+step)+ox,y+oy,dim);line(x+wave(y,x)+ox,y+oy,x+wave(y+step,x)+ox,y+step+oy,dim)}}}
 if(effect==='grid'){
 const tau=Math.PI*2,spacing=40,cols=Math.max(2,Math.round(w/spacing))+1,rows=Math.max(2,Math.round(h/spacing))+1;
 const cw=w/(cols-1),ch=h/(rows-1),maxDist=Math.hypot(w,h)*.5;
 const ax=w*(.5+.32*Math.sin(t*tau/23000)),ay=h*(.5+.30*Math.sin(t*tau/31000+1.1));
 const bx=w*(.5+.32*Math.sin(t*tau/27000+2.4)),by=h*(.5+.30*Math.cos(t*tau/19000+.4));
 const colors=dark?['#a5b4fc','#c4b5fd','#93c5fd']:['#6366f1','#8b5cf6','#3b82f6'];
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const x=col*cw+ox*.6,y=row*ch+oy*.6,d=Math.hypot(x-w*.5,y-h*.5);
  const a=Math.hypot(x-ax,y-ay),b=Math.hypot(x-bx,y-by);
  const wave=.5*(Math.sin(t*tau/3800-a*.036)+Math.sin(t*tau/4300-b*.036+1.7));
  ctx.globalAlpha=Math.max(0,Math.min(.5,(.30+wave*.10)*Math.max(.55,1-d/maxDist)));
  dot(x,y,Math.max(.27,1.7+wave*.85),colors[(col+row)%colors.length]);
 }
}
 if(effect==='space'||effect==='particles'){for(let i=0;i<100;i++){const x=(hash(i+1)*w+t*(effect==='space'?.009:.018)*(i%2?1:-1)+w*2)%w+ox,y=(hash(i+90)*h+Math.sin(t*.0004+i)*18+oy+h)%h;ctx.globalAlpha=.18+.45*hash(i+300);dot(x,y,effect==='space'?(i%11===0?1.8:.7):1+hash(i+400)*2.8,glow);if(effect==='particles'&&i%3===0){ctx.globalAlpha=.07;line(x,y,x+35,y-22,dim)}}}
 if(effect==='shapes'){for(let i=0;i<16;i++){const x=hash(i+2)*w+Math.sin(t*.0004+i)*28+ox,y=hash(i+50)*h+Math.cos(t*.00035+i)*30+oy,r=10+hash(i+60)*24;ctx.globalAlpha=.18;ctx.strokeStyle=glow;ctx.lineWidth=1.5;ctx.beginPath();for(let j=0;j<5;j++){const a=j*Math.PI*2/5+t*.00015*(i%2?1:-1);const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;j?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}ctx.closePath();ctx.stroke()}}
 if(effect==='lava'){for(let i=0;i<7;i++){const x=hash(i+4)*w+Math.sin(t*.0003+i)*w*.08+ox,y=hash(i+33)*h+Math.cos(t*.00025+i)*h*.1+oy,r=65+hash(i+60)*75;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,dark?'#e55a42':'#fb923c');g.addColorStop(.45,dark?'#9f285c':'#fda4af');g.addColorStop(1,'transparent');ctx.globalAlpha=.22;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}}
 if(effect==='matrix'){ctx.font='13px monospace';for(let i=0;i<Math.ceil(w/24);i++){const y=(hash(i+8)*h+t*(.02+hash(i+90)*.03))%(h+160)-160;for(let j=0;j<9;j++){ctx.globalAlpha=(1-j/9)*.4;ctx.fillStyle=dark?'#65e89b':'#16834a';ctx.fillText(String.fromCharCode(0x30A0+Math.floor(hash(i*30+j+Math.floor(t/160))*96)),i*24+ox,y-j*16+oy)}}}
 if(effect==='halloween'){for(let i=0;i<5;i++){const x=hash(i+2)*w+Math.sin(t*.0003+i)*20+ox,y=hash(i+20)*h+oy,r=12+hash(i+80)*16;ctx.globalAlpha=.2;ctx.fillStyle='#f59e0b';ctx.beginPath();ctx.ellipse(x,y,r,r*.85,0,0,Math.PI*2);ctx.fill();dot(x-r*.3,y-r*.1,2,dark?'#17121b':'#78350f');dot(x+r*.3,y-r*.1,2,dark?'#17121b':'#78350f');line(x-r*.4,y+r*.35,x+r*.4,y+r*.35,dark?'#17121b':'#78350f')}}
 ctx.globalAlpha=1;
}