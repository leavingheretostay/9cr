import { palette,withAlpha,type Renderer } from './engine';
// Algorithm reference: Morphe GridBackground.kt, https://github.com/MorpheApp/morphe-manager
// Independent web implementation of the ordinary two-source breathing-grid frame.
const tau=Math.PI*2;
export const grid:Renderer=(c,f)=>{
 const {width:w,height:h,time:t,density:d,tiltX,tiltY}=f;if(!w||!h)return;
 const spacing=40*d,cols=Math.max(2,Math.round(w/spacing))+1,rows=Math.max(2,Math.round(h/spacing))+1;
 const cw=w/(cols-1),ch=h/(rows-1),maxDist=Math.hypot(w,h)*.5,colors=palette();
 const ax=w*(.5+.32*Math.sin(t*tau/23000)),ay=h*(.5+.30*Math.sin(t*tau/31000+1.1));
 const bx=w*(.5+.32*Math.sin(t*tau/27000+2.4)),by=h*(.5+.30*Math.cos(t*tau/19000+.4));
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
 const x=col*cw+tiltX*4,y=row*ch+tiltY*4,dist=Math.hypot(x-w*.5,y-h*.5);
 const da=Math.hypot(x-ax,y-ay),db=Math.hypot(x-bx,y-by);
 const wave=.5*(Math.sin(t*tau/3800-da/d*.036)+Math.sin(t*tau/4300-db/d*.036+1.7));
 const radius=Math.max(.27*d,(1.7+wave*.85)*d);
 const alpha=Math.min(.5,Math.max(0,(.30+wave*.10)*Math.min(1,Math.max(.55,1-dist/maxDist))));
 withAlpha(c,colors[(col+row)%3],alpha);c.beginPath();c.arc(x,y,radius,0,tau);c.fill();
 }c.globalAlpha=1;
};
