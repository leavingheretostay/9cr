import type { Renderer } from './engine';

type Point = [number,number,number];
type Solid = { vertices:Point[]; faces:number[][] };
const cube:Solid={vertices:[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],faces:[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]]};
const tetra:Solid={vertices:[[0,-1.35,0],[-1,1,.9],[1,1,.9],[0,1,-1.2]],faces:[[0,1,2],[0,2,3],[0,3,1],[1,3,2]]};
const octa:Solid={vertices:[[0,-1.3,0],[0,1.3,0],[-1,0,0],[0,0,1],[1,0,0],[0,0,-1]],faces:[[0,2,3],[0,3,4],[0,4,5],[0,5,2],[1,3,2],[1,4,3],[1,5,4],[1,2,5]]};
const solids=[cube,tetra,octa];
const colors=['#a78bfa','#7c9cff','#c084fc','#67a9ff'];
const mix=(hex:string,amount:number)=>{const v=parseInt(hex.slice(1),16),a=amount>0?255:0,k=Math.abs(amount);return 'rgb('+[v>>16,(v>>8)&255,v&255].map(c=>Math.round(c+(a-c)*k)).join(',')+')';};
function rotate([x,y,z]:Point,ax:number,ay:number,az:number):Point{
 const sx=Math.sin(ax),cx=Math.cos(ax),sy=Math.sin(ay),cy=Math.cos(ay),sz=Math.sin(az),cz=Math.cos(az);
 const y1=y*cx-z*sx,z1=y*sx+z*cx,x2=x*cy+z1*sy,z2=-x*sy+z1*cy;
 return [x2*cz-y1*sz,x2*sz+y1*cz,z2];
}
export function glossyShapes():Renderer{
 const objects=Array.from({length:12},(_,i)=>({x:(i*.61803398875)%1,y:(i*.38196601125)%1,depth:.72+(i%4)*.11,size:12+(i%4)*5,type:i%4,phase:i*1.73,color:colors[i%colors.length],speed:.000012+(i%3)*.000003}));
 return (ctx,{width:w,height:h,time,tiltX,tiltY})=>{
 const dark=document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);
 const t=time;
 for(const o of objects){
 const size=o.size*o.depth,span=h+size*4;
 const x=o.x*w+Math.sin(t*.00018+o.phase)*16+tiltX*o.depth*20;
 const y=((o.y*span+t*o.speed*span)%span)-size*2+tiltY*o.depth*20;
 ctx.save();ctx.globalAlpha=(dark?.40:.27)*o.depth;
 if(o.type===3){
 const grad=ctx.createRadialGradient(x-size*.35,y-size*.4,size*.03,x,y,size);
 grad.addColorStop(0,'#ffffff');grad.addColorStop(.16,mix(o.color,.65));grad.addColorStop(.5,o.color);grad.addColorStop(.85,mix(o.color,-.25));grad.addColorStop(1,mix(o.color,-.65));
 ctx.fillStyle=grad;ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill();
 ctx.globalAlpha*=.55;ctx.strokeStyle=mix(o.color,.7);ctx.lineWidth=.7;ctx.stroke();
 }else{
 const solid=solids[o.type],ax=o.phase+t*.00025,ay=o.phase*.7+t*.00035,az=o.phase*.4+t*.00014;
 const points=solid.vertices.map(v=>rotate(v,ax,ay,az));
 const project=(p:Point):[number,number]=>{const scale=size*3.8/(3.8-p[2]);return [x+p[0]*scale,y+p[1]*scale];};
 const faces=solid.faces.map(face=>{
 const a=points[face[0]],b=points[face[1]],c=points[face[2]];
 const u:[number,number,number]=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v:[number,number,number]=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
 const n:[number,number,number]=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 const length=Math.hypot(...n)||1;const light=Math.max(0,(n[0]*-.45+n[1]*-.65+n[2]*.65)/length);
 return {face,z:face.reduce((s,i)=>s+points[i][2],0)/face.length,light};
 }).sort((a,b)=>a.z-b.z);
 for(const {face,light} of faces){
 const p=face.map(i=>project(points[i]));ctx.beginPath();ctx.moveTo(...p[0]);p.slice(1).forEach(q=>ctx.lineTo(...q));ctx.closePath();
 const grad=ctx.createLinearGradient(x-size,y-size,x+size,y+size);
 grad.addColorStop(0,mix(o.color,.35+light*.5));grad.addColorStop(.45,mix(o.color,light*.25));grad.addColorStop(1,mix(o.color,-.35));
 ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle=mix(o.color,.45+light*.4);ctx.lineWidth=.65;ctx.lineJoin='round';ctx.stroke();
 }
 }
 ctx.restore();
 }
 };
}