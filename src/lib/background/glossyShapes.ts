import type { Renderer } from './engine';

// Direct web adaptation of the supplied ShapesBackground canvas drawing routine.
const TWO_PI = Math.PI * 2;
const BACKGROUND_LOOP_MS = 3_600_000;
const WANDER_BASE_MS = 18_000;
const DRIFT_MARGIN = 0.15;
const LIGHT_X = -0.45, LIGHT_Y = -0.55, LIGHT_Z = -0.70;
const PERSPECTIVE_FOCAL = 2000, PERSPECTIVE_CAMERA_Z = 4, PERSPECTIVE_Z_SCALE = 70;
const EDGE_STROKE_WIDTH_DP = 0.7, RESTING_ALPHA_BASE = 0.20, RESTING_ALPHA_NEARNESS = 0.25;
const SCATTER_RISE_MS = 1000, SCATTER_FALL_MS = 600, SCATTER_DIR_SCALE = 1.4;
const DEFAULT_SHAPE_SIZE_SCALE = 0.76, SMOOTH_LERP = 0.04, SMOOTH_JUMP_THRESHOLD = 0.5;
const MotionType = {WANDER:'WANDER',ORBIT_CLOCKWISE:'ORBIT_CLOCKWISE',ORBIT_COUNTERCLOCKWISE:'ORBIT_COUNTERCLOCKWISE',DRIFT_LEFT:'DRIFT_LEFT',DRIFT_RIGHT:'DRIFT_RIGHT'} as const;
const SolidType = {CUBE:'CUBE',TETRAHEDRON:'TETRAHEDRON',OCTAHEDRON:'OCTAHEDRON',PRISM:'PRISM',ICOSAHEDRON:'ICOSAHEDRON'} as const;
type Point = number[];
function sub3(a:Point,b:Point){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function cross3(a:Point,b:Point){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function dot3(a:Point,b:Point){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function clamp(v:number,lo:number,hi:number){return v<lo?lo:v>hi?hi:v;}
function buildSolid(vertices:Point[],rawFaces:number[][]){
 const faces=rawFaces.map(face=>{
  const v0=vertices[face[0]],v1=vertices[face[1]],v2=vertices[face[2]];
  const normal=cross3(sub3(v1,v0),sub3(v2,v0));
  let cx=0,cy=0,cz=0;
  for(const idx of face){cx+=vertices[idx][0];cy+=vertices[idx][1];cz+=vertices[idx][2];}
  const n=face.length,centroid=[cx/n,cy/n,cz/n];
  return dot3(normal,centroid)<0?[...face].reverse():face;
 });
 const edges:number[][]=[],seen=new Set<string>();
 for(const face of faces)for(let i=0;i<face.length;i++){
  const a=face[i],b=face[(i+1)%face.length],key=a<b?`${a}-${b}`:`${b}-${a}`;
  if(!seen.has(key)){seen.add(key);edges.push([a,b]);}
 }
 return {vertices,faces,edges};
}
const PHI=(1+Math.sqrt(5))/2,IN=1/Math.sqrt(1+PHI*PHI),IB=IN*PHI,S_TET=Math.sqrt(2/3),T_TET=Math.sqrt(2)/3;
const SOLIDS={
 [SolidType.CUBE]:buildSolid([[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]]),
 [SolidType.TETRAHEDRON]:buildSolid([[0,1,0],[2*S_TET,-1/3,0],[-S_TET,-1/3,Math.sqrt(3)*T_TET],[-S_TET,-1/3,-Math.sqrt(3)*T_TET]],[[0,1,2],[0,2,3],[0,3,1],[1,3,2]]),
 [SolidType.OCTAHEDRON]:buildSolid([[0,1,0],[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,-1,0]],[[0,1,2],[0,2,3],[0,3,4],[0,4,1],[5,2,1],[5,3,2],[5,4,3],[5,1,4]]),
 [SolidType.PRISM]:buildSolid([0,1,2,3,4,5].map(i=>{const angle=(i%3)*TWO_PI/3-Math.PI/6,y=i<3?-.9:.9;return [Math.cos(angle),y,Math.sin(angle)];}),[[2,1,0],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]]),
 [SolidType.ICOSAHEDRON]:buildSolid([[0,IN,IB],[0,-IN,IB],[0,IN,-IB],[0,-IN,-IB],[IN,IB,0],[-IN,IB,0],[IN,-IB,0],[-IN,-IB,0],[IB,0,IN],[-IB,0,IN],[IB,0,-IN],[-IB,0,-IN]],[[4,0,5],[4,5,2],[4,2,10],[4,10,8],[4,8,0],[0,8,1],[0,1,9],[0,9,5],[5,9,11],[5,11,2],[2,11,3],[2,3,10],[10,3,6],[10,6,8],[8,6,1],[7,1,6],[7,6,3],[7,3,11],[7,11,9],[7,9,1]])
};
const SOLID_CONFIGS=[
 {cx:.15,cy:.13,fx1:1,fx2:1.35,fy1:.85,fy2:1.20,ampX:.090,ampY:.060,rx:.30,ry:.80,rz:.50,type:SolidType.CUBE,depth:.80,scale:46,colorIdx:0,motion:MotionType.ORBIT_CLOCKWISE,motionPeriod:46000,spinPeriod:17000,depthPeriod:31000,phase:0},
 {cx:.50,cy:.18,fx1:1.45,fx2:.75,fy1:1.10,fy2:.65,ampX:.075,ampY:.055,rx:.70,ry:.25,rz:1,type:SolidType.TETRAHEDRON,depth:.60,scale:54,colorIdx:1,motion:MotionType.WANDER,motionPeriod:0,spinPeriod:13000,depthPeriod:27000,phase:1.3},
 {cx:.84,cy:.10,fx1:.85,fx2:1.60,fy1:.70,fy2:1.40,ampX:.085,ampY:.065,rx:.45,ry:1.05,rz:.30,type:SolidType.OCTAHEDRON,depth:.55,scale:48,colorIdx:2,motion:MotionType.DRIFT_LEFT,motionPeriod:72000,spinPeriod:21000,depthPeriod:38000,phase:2.6},
 {cx:.10,cy:.42,fx1:1.20,fx2:.90,fy1:1.30,fy2:.80,ampX:.080,ampY:.070,rx:.90,ry:.40,rz:.70,type:SolidType.PRISM,depth:.45,scale:50,colorIdx:2,motion:MotionType.WANDER,motionPeriod:0,spinPeriod:19000,depthPeriod:24000,phase:3.9},
 {cx:.46,cy:.38,fx1:.75,fx2:1.50,fy1:.90,fy2:1.55,ampX:.095,ampY:.060,rx:.50,ry:.70,rz:1.20,type:SolidType.ICOSAHEDRON,depth:.70,scale:44,colorIdx:0,motion:MotionType.ORBIT_COUNTERCLOCKWISE,motionPeriod:58000,spinPeriod:23000,depthPeriod:35000,phase:5.2},
 {cx:.82,cy:.50,fx1:1.55,fx2:.80,fy1:1.20,fy2:.75,ampX:.085,ampY:.075,rx:1,ry:.30,rz:.60,type:SolidType.CUBE,depth:.55,scale:42,colorIdx:1,motion:MotionType.WANDER,motionPeriod:0,spinPeriod:15000,depthPeriod:29000,phase:.7},
 {cx:.22,cy:.72,fx1:.90,fx2:1.30,fy1:.75,fy2:1.10,ampX:.080,ampY:.065,rx:.70,ry:.90,rz:.40,type:SolidType.TETRAHEDRON,depth:.50,scale:52,colorIdx:2,motion:MotionType.ORBIT_COUNTERCLOCKWISE,motionPeriod:41000,spinPeriod:18000,depthPeriod:26000,phase:2},
 {cx:.58,cy:.68,fx1:1.30,fx2:.70,fy1:1.50,fy2:.90,ampX:.075,ampY:.070,rx:.25,ry:.60,rz:.90,type:SolidType.OCTAHEDRON,depth:.45,scale:47,colorIdx:0,motion:MotionType.DRIFT_RIGHT,motionPeriod:86000,spinPeriod:20000,depthPeriod:33000,phase:4.4},
 {cx:.88,cy:.80,fx1:.70,fx2:1.45,fy1:1,fy2:1.35,ampX:.090,ampY:.060,rx:.80,ry:.45,rz:.75,type:SolidType.PRISM,depth:.65,scale:49,colorIdx:1,motion:MotionType.WANDER,motionPeriod:0,spinPeriod:16000,depthPeriod:37000,phase:3.1}
];
function hexToRgba(hex:string,alpha:number){const clean=hex.replace('#','');const r=parseInt(clean.slice(0,2),16),g=parseInt(clean.slice(2,4),16),b=parseInt(clean.slice(4,6),16);return `rgba(${r}, ${g}, ${b}, ${clamp(alpha,0,1)})`;}
function getPalette(){const cs=getComputedStyle(document.documentElement);return [cs.getPropertyValue('--primary').trim()||'#315bd8',cs.getPropertyValue('--secondary').trim()||'#7954c7',cs.getPropertyValue('--tertiary').trim()||'#1785a8'];}
export function glossyShapes():Renderer{
 let paletteKey='',cachedPalette=['#315bd8','#7954c7','#1785a8'];
 const state={speedMultiplier:1,shapeSizeScale:DEFAULT_SHAPE_SIZE_SCALE,enableParallax:true,renderMode:'both',smoothedX:SOLID_CONFIGS.map(c=>c.cx),smoothedY:SOLID_CONFIGS.map(c=>c.cy),scatterPhase:'idle',scatterElapsed:0,scatterProgress:0};
 return (ctx,{width,height,density,time,tiltX,tiltY})=>{
 const themeKey=document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'system-dark':'system-light');
 if(themeKey!==paletteKey){paletteKey=themeKey;cachedPalette=getPalette();}
 const palette=cachedPalette,t=time%BACKGROUND_LOOP_MS,sp=state.scatterProgress;
 const easedScatter=1-(1-sp)*(1-sp),screenCx=width*.5,screenCy=height*.5,strokeWidth=EDGE_STROKE_WIDTH_DP*density;
 const tx=state.enableParallax?tiltX*.9:0,ty=state.enableParallax?-tiltY*.9:0;
 for(let i=0;i<SOLID_CONFIGS.length;i++){
  const cfg=SOLID_CONFIGS[i];let targetX:number,targetY:number;
  if(cfg.motion===MotionType.WANDER){
   const p1=t*TWO_PI*cfg.fx1/WANDER_BASE_MS,p2=t*TWO_PI*cfg.fx2/WANDER_BASE_MS,q1=t*TWO_PI*cfg.fy1/WANDER_BASE_MS,q2=t*TWO_PI*cfg.fy2/WANDER_BASE_MS;
   targetX=cfg.cx+cfg.ampX*Math.sin(p1)+cfg.ampX*.25*Math.sin(p2+1.4);
   targetY=cfg.cy+cfg.ampY*Math.sin(q1+.8)+cfg.ampY*.20*Math.cos(q2+.3);
  }else if(cfg.motion===MotionType.ORBIT_CLOCKWISE||cfg.motion===MotionType.ORBIT_COUNTERCLOCKWISE){
   const sign=cfg.motion===MotionType.ORBIT_CLOCKWISE?1:-1,angle=sign*TWO_PI*t/cfg.motionPeriod+cfg.phase;
   targetX=cfg.cx+cfg.ampX*1.3*Math.cos(angle);targetY=cfg.cy+cfg.ampY*1.6*Math.sin(angle);
  }else{
   const dir=cfg.motion===MotionType.DRIFT_RIGHT?1:-1,span=1+DRIFT_MARGIN*2,raw=cfg.cx+DRIFT_MARGIN+dir*(t/cfg.motionPeriod)*span,wrapped=raw-Math.floor(raw/span)*span;
   targetX=wrapped-DRIFT_MARGIN;targetY=cfg.cy+cfg.ampY*Math.sin(t*TWO_PI*cfg.fy1/WANDER_BASE_MS+cfg.phase);
  }
  if(Math.abs(targetX-state.smoothedX[i])>SMOOTH_JUMP_THRESHOLD)state.smoothedX[i]=targetX;
  state.smoothedX[i]+=(targetX-state.smoothedX[i])*SMOOTH_LERP;
  state.smoothedY[i]+=(targetY-state.smoothedY[i])*SMOOTH_LERP;
  const nearness=Math.sin(TWO_PI*t/cfg.depthPeriod+cfg.phase),parallaxScale=cfg.depth*15*(1+.4*nearness);
  const baseCx=state.smoothedX[i]*width+tx*parallaxScale,baseCy=state.smoothedY[i]*height+ty*parallaxScale;
  const pulseExpansion=easedScatter*SCATTER_DIR_SCALE*(.65+.35*state.shapeSizeScale);
  const cx=baseCx+(baseCx-screenCx)*pulseExpansion,cy=baseCy+(baseCy-screenCy)*pulseExpansion;
  const spinPhase=TWO_PI*t/cfg.spinPeriod+cfg.phase,swell=.85*cfg.spinPeriod/TWO_PI*Math.sin(spinPhase),boost=sp*(4+i*.3);
  const ax=cfg.rx*.0004*(t+swell)+boost*1.2,ay=cfg.ry*.0003*(t+swell)+boost,az=cfg.rz*.0002*(t+swell)+boost*.8;
  const restingAlpha=RESTING_ALPHA_BASE*(1+RESTING_ALPHA_NEARNESS*nearness),alpha=sp>0?clamp(1-sp,0,1)*restingAlpha:restingAlpha;
  const scale=cfg.scale*state.shapeSizeScale*density*(1+.18*nearness),solid=SOLIDS[cfg.type];
  const cxm=Math.cos(ax),sxm=Math.sin(ax),cym=Math.cos(ay),sym=Math.sin(ay),czm=Math.cos(az),szm=Math.sin(az);
  const projected=solid.vertices.map(([vx,vy,vz])=>{
   const y1=vy*cxm-vz*sxm,z1=vy*sxm+vz*cxm,x2=vx*cym+z1*sym,z2=-vx*sym+z1*cym;
   const rx=x2*czm-y1*szm,ry=x2*szm+y1*czm,rz=z2;
   const perspective=PERSPECTIVE_FOCAL/(PERSPECTIVE_FOCAL+(PERSPECTIVE_CAMERA_Z+rz)*PERSPECTIVE_Z_SCALE);
   return {x:rx,y:ry,z:rz,sx:cx+rx*scale*perspective,sy:cy+ry*scale*perspective};
  });
  const baseColor=palette[cfg.colorIdx%3];
  if(state.renderMode==='both'||state.renderMode==='solid'){
   const visibleFaces:{face:number[];faceLight:number;avgDepth:number}[]=[];
   for(const face of solid.faces){
    const p0=projected[face[0]],p1=projected[face[1]],p2=projected[face[2]];
    const e1=[p1.x-p0.x,p1.y-p0.y,p1.z-p0.z],e2=[p2.x-p0.x,p2.y-p0.y,p2.z-p0.z],n=cross3(e1,e2);
    if(n[2]>=0)continue;
    const len=Math.max(1e-6,Math.hypot(n[0],n[1],n[2]));
    const faceLight=Math.max(0,(n[0]*LIGHT_X+n[1]*LIGHT_Y+n[2]*LIGHT_Z)/len);
    let zSum=0;for(const k of face)zSum+=projected[k].z;
    visibleFaces.push({face,faceLight,avgDepth:zSum/face.length});
   }
   for(let j=1;j<visibleFaces.length;j++){
    const item=visibleFaces[j];let k=j-1;
    while(k>=0&&visibleFaces[k].avgDepth<item.avgDepth){visibleFaces[k+1]=visibleFaces[k];k--;}
    visibleFaces[k+1]=item;
   }
   for(const {face,faceLight} of visibleFaces){
    const fillAlpha=alpha*(.12+.42*faceLight);
    ctx.fillStyle=hexToRgba(baseColor,fillAlpha);ctx.beginPath();
    for(let k=0;k<face.length;k++){const pt=projected[face[k]];if(k===0)ctx.moveTo(pt.sx,pt.sy);else ctx.lineTo(pt.sx,pt.sy);}
    ctx.closePath();ctx.fill();
   }
  }
  if(state.renderMode==='both'||state.renderMode==='wireframe'){
   ctx.lineWidth=strokeWidth;
   for(const [a,b] of solid.edges){
    const pa=projected[a],pb=projected[b],avgZ=(pa.z+pb.z)*.5,tEdge=clamp((1-avgZ)*.5,0,1);
    const edgeAlpha=clamp(alpha*.15+tEdge*alpha*.85,0,1);
    ctx.strokeStyle=hexToRgba(baseColor,edgeAlpha);ctx.beginPath();ctx.moveTo(pa.sx,pa.sy);ctx.lineTo(pb.sx,pb.sy);ctx.stroke();
   }
  }
 }
 };
}

