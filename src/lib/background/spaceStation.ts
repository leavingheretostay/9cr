/** Original vector space station for the Space background. CSS-pixel canvas coordinates. */
export function drawSpaceStation(ctx:CanvasRenderingContext2D,w:number,h:number,time:number,tiltX:number,tiltY:number,light:boolean){
 const t=time/1000;
 const size=Math.min(w,h)*.105;
 const cx=w*.72+Math.sin(t*.13)*w*.09+tiltX*size*.55;
 const cy=h*.30+Math.cos(t*.17)*h*.065-tiltY*size*.55;
 const spin=t*.19;
 const pitch=.38+Math.sin(t*.16)*.18;
 const yaw=.25+Math.sin(t*.11)*.28;
 const roll=-.32+Math.sin(t*.09)*.12;
 const cp=Math.cos(pitch),sp=Math.sin(pitch),cyaw=Math.cos(yaw),syaw=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll);
 type P={x:number;y:number;z:number};
 const project=(x:number,y:number,z:number):P=>{
   const a=x*cyaw+z*syaw,b=-x*syaw+z*cyaw;
   const c=y*cp-b*sp,d=y*sp+b*cp;
   const f=5/(5+d);
   return{x:cx+(a*cr-c*sr)*size*f,y:cy+(a*sr+c*cr)*size*f,z:d};
 };
 const p=(a:P,b:P,c:P,d:P)=>{ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();};
 const line=(a:P,b:P,color:string,width:number)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();};
 const hull=light?'#405b73':'#a6bed0',dim=light?'#58758a':'#536d83',edge=light?'#24465e':'#b8d9e9',shadow=light?'#203d55':'#182e42',glass=light?'#16778e':'#72e6e8',gold=light?'#a16d24':'#f2bf75';
 const segments=48;
 const rings=[-.13,.13];
 const ring=(a:number,z:number)=>project(Math.cos(a+spin),Math.sin(a+spin),z);
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 // Far side first, then central hull and near side: avoids flat overlay.
 const panels:{a:P;b:P;c:P;d:P;front:boolean;idx:number}[]=[];
 for(let i=0;i<segments;i++){const a=i*Math.PI*2/segments,b=(i+1)*Math.PI*2/segments;const q=[ring(a,rings[0]),ring(b,rings[0]),ring(b,rings[1]),ring(a,rings[1])];panels.push({a:q[0],b:q[1],c:q[2],d:q[3],front:(q[0].z+q[1].z+q[2].z+q[3].z)/4<0,idx:i});}
 const drawRing=(front:boolean)=>{for(const q of panels){if(q.front!==front)continue;p(q.a,q.b,q.c,q.d);ctx.fillStyle=q.idx%4===0?gold:dim;ctx.globalAlpha=front?.78:.32;ctx.fill();ctx.globalAlpha=front?.82:.38;ctx.strokeStyle=edge;ctx.lineWidth=Math.max(.55,size*.012);ctx.stroke();}ctx.globalAlpha=1;};
 drawRing(false);
 // Six radial structural spokes and hub, with depth sorted.
 const spokes=Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return{a:project(0,0,0),b:project(Math.cos(a+spin),Math.sin(a+spin),0)};}).sort((a,b)=>b.b.z-a.b.z);
 for(const s of spokes){line(s.a,s.b,shadow,Math.max(2,size*.035));line(s.a,s.b,edge,Math.max(.7,size*.012));}
 // Central pressure module and docking collar.
 const body=[project(-.22,-.16,-.30),project(.22,-.16,-.30),project(.22,.16,-.30),project(-.22,.16,-.30)];
 p(body[0],body[1],body[2],body[3]);ctx.fillStyle=shadow;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=Math.max(.8,size*.015);ctx.stroke();
 const hub=project(0,0,-.34);ctx.beginPath();ctx.arc(hub.x,hub.y,size*.085,0,Math.PI*2);ctx.fillStyle=hull;ctx.fill();ctx.strokeStyle=edge;ctx.stroke();
 const lens=ctx.createRadialGradient(hub.x-size*.018,hub.y-size*.018,0,hub.x,hub.y,size*.045);lens.addColorStop(0,'#e5ffff');lens.addColorStop(.35,glass);lens.addColorStop(1,shadow);ctx.fillStyle=lens;ctx.beginPath();ctx.arc(hub.x,hub.y,size*.042,0,Math.PI*2);ctx.fill();
 // Paired solar arrays with fine photovoltaic cells.
 for(const side of [-1,1]){const q=[project(side*.30,-.12,.10),project(side*.83,-.12,.10),project(side*.83,.12,.10),project(side*.30,.12,.10)];p(q[0],q[1],q[2],q[3]);const g=ctx.createLinearGradient(q[0].x,q[0].y,q[2].x,q[2].y);g.addColorStop(0,light?'#1b4b70':'#245c89');g.addColorStop(.45,light?'#54849a':'#4487a8');g.addColorStop(1,shadow);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=Math.max(.6,size*.012);ctx.stroke();for(let i=1;i<8;i++){const x=side*(.30+.53*i/8);line(project(x,-.12,.10),project(x,.12,.10),dim,.45);}line(project(side*.30,0,.10),project(side*.83,0,.10),dim,.5);}
 drawRing(true);
 // Tiny navigation lights, no particle approximation.
 for(const a of [0,Math.PI]){const q=ring(a,0);const glow=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,size*.075);glow.addColorStop(0,'#e6ffff');glow.addColorStop(.22,glass);glow.addColorStop(1,'rgba(114,230,232,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(q.x,q.y,size*.075,0,Math.PI*2);ctx.fill();}
 ctx.restore();
}
