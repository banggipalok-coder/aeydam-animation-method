// Depth-aware direct lighting, local volume scattering and filmic look profiles.
// Approximate raster lighting, not a path tracer. Scene units are metres.
import {clamp,project} from '../baseline/src/world/raster.mjs';
const L=(p,c,power,radius,spread=.7)=>({p,c,power,radius,spread});
const grids=(xs,zs,y,c,power,radius)=>xs.flatMap(x=>zs.map(z=>L([x,y,z],c,power,radius)));
const lights={bank:grids([-2.7,2.7],[-3,0,3],3.54,[1,.83,.59],1.45,4.6),showroom:grids([-4,0,4],[-2.45,.45],3.78,[1,.91,.76],1.65,4.7),market_full:grids([-2.97,2.97],[-3.6,0,3.6],3.53,[.89,1,.91],1.5,4.5),market_sparse:grids([-2.97,2.97],[-3.6,0,3.6],3.53,[.73,.87,1],1.15,4.5),factory:grids([-3.1,3.1],[-4.5,-.8,3],3.65,[.81,.91,1],1.45,4.8),studio:[L([-1.7,3.1,1.5],[1,.78,.47],2.6,4.7,.95),L([2.1,2.8,.2],[.43,.78,1],2.2,4.5,.95),L([0,3.2,-2.5],[1,.77,.43],1.3,4.1,.88)],bedroom:[L([-.9,2.1,-2.15],[1,.83,.55],.9,3.4,1.5)]};
const grade={warm:[1.06,1.015,.97,1.04],joy:[1.09,1.035,.99,1.08],neutral:[1.025,1.035,1.04,1.06],turn:[.90,.94,1.04,1.10],stress:[.91,.96,1.07,1.10],reflect:[1.06,1.025,.99,1.05]};
const rgb=(r,g,b)=>(0xff000000|(Math.round(clamp(b,0,255))<<16)|(Math.round(clamp(g,0,255))<<8)|Math.round(clamp(r,0,255)))>>>0;
const cone=(dx,dy,dz,l)=>{if(dy<.04||dy>l.radius)return 0;const rad=.22+dy*l.spread;const s=(dx*dx+dz*dz)/(rad*rad);return s>=1?0:(1-s)*(1-s)*Math.max(0,1-dy/l.radius);};
// A conservative screen-space visibility estimate for direct light. If offscreen, unknown is not shadowed.
function vis(g,c,x,y,z,l){let v=1;for(const t of [.25,.55,.80]){const p=project(c,[x+(l.p[0]-x)*t,y+(l.p[1]-y)*t,z+(l.p[2]-z)*t]);if(p[2]>.13&&p[0]>=0&&p[0]<g.w&&p[1]>=0&&p[1]<g.h){const d=g.depth[(p[1]|0)*g.w+(p[0]|0)];if(d>1/p[2]+.035)v*=.62;}}return v;}
export function practicals(g,c,asset,actor){
 const ls=lights[asset]||[];if(!ls.length)return;const {w,h,depth,pixels,normal,material,surface}=g;
 for(let y=0;y<h;y++){const yy=(h/2-y-.5)/c.focal;for(let x=0,i=y*w;x<w;x++,i++){
 const iz=depth[i];if(!iz||material[i]>0)continue;const z=1/iz,xx=(x+.5-w/2)/c.focal;
 const px=c.eye[0]+z*(c.f[0]+xx*c.r[0]+yy*c.u[0]),py=c.eye[1]+z*(c.f[1]+xx*c.r[1]+yy*c.u[1]),pz=c.eye[2]+z*(c.f[2]+xx*c.r[2]+yy*c.u[2]);
 const np=normal[i],nx=((np&255)-128)/127,ny=(((np>>>8)&255)-128)/127,nz=(((np>>>16)&255)-128)/127;let r=0,gr=0,b=0,spec=0;
 for(const l of ls){const dx=l.p[0]-px,dy=l.p[1]-py,dz=l.p[2]-pz,dist2=dx*dx+dy*dy+dz*dz;if(dist2>l.radius*l.radius)continue;const cc=cone(dx,dy,dz,l);if(cc<.015)continue;const d=Math.sqrt(dist2),ndl=Math.max(0,(nx*dx+ny*dy+nz*dz)/Math.max(.1,d));const att=l.power*cc/(.55+dist2*.25)*vis(g,c,px,py,pz,l);const f=att*(.16+.84*ndl);r+=f*l.c[0];gr+=f*l.c[1];b+=f*l.c[2];if(material[i]<0){const vx=c.eye[0]-px,vy=c.eye[1]-py,vz=c.eye[2]-pz,vd=Math.hypot(vx,vy,vz);const hx=dx/d+vx/vd,hy=dy/d+vy/vd,hz=dz/d+vz/vd;const ndh=Math.max(0,(nx*hx+ny*hy+nz*hz)/Math.max(.001,Math.hypot(hx,hy,hz)));spec+=att*Math.pow(ndh,material[i]===-2?48:20)*28;}}
 let contact=1;if(actor&&Math.abs(py-actor.point[1])<.045&&ny>.55){const dx=(px-actor.point[0])/.40,dz=(pz-actor.point[2])/.28;contact=1-.43*Math.exp(-(dx*dx+dz*dz)*1.05);}
 const q=pixels[i];pixels[i]=rgb(((q&255)*(1+Math.min(.75,r))+spec)*contact,(((q>>>8)&255)*(1+Math.min(.75,gr))+spec*.94)*contact,(((q>>>16)&255)*(1+Math.min(.75,b))+spec*.84)*contact);
 }}
}
// Eight midpoint samples along each camera ray, clipped at the actual nearest geometry.
// Render at quarter spatial resolution then depth-aware upsample (no overpainting nearer silhouettes).
export function volumetric(g,c,asset,gradeName){const ls=lights[asset]||[];if(!ls.length)return;const {w,h,depth,pixels}=g,step=4,ww=Math.ceil(w/step),hh=Math.ceil(h/step),vol=new Float32Array(ww*hh*4);
 const density=asset==='factory'?.017:asset==='studio'?.010:.009;
 for(let j=0;j<hh;j++)for(let k=0;k<ww;k++){const x=Math.min(w-1,k*step+2),y=Math.min(h-1,j*step+2),iz=depth[y*w+x],end=Math.min(15,iz?1/iz:15),xx=(x+.5-w/2)/c.focal,yy=(h/2-y-.5)/c.focal,rx=c.f[0]+xx*c.r[0]+yy*c.u[0],ry=c.f[1]+xx*c.r[1]+yy*c.u[1],rz=c.f[2]+xx*c.r[2]+yy*c.u[2],n=10,ds=end/n;let r=0,gr=0,b=0;
 for(let j2=0;j2<n;j2++){const t=(j2+.5)*ds,px=c.eye[0]+rx*t,py=c.eye[1]+ry*t,pz=c.eye[2]+rz*t;for(const l of ls){const cc=cone(px-l.p[0],l.p[1]-py,pz-l.p[2],l);if(cc<=0)continue;const v=cc*l.power*density*ds*Math.exp(-density*t);r+=v*l.c[0];gr+=v*l.c[1];b+=v*l.c[2];}}
 const i=(j*ww+k)*4;vol[i]=r;vol[i+1]=gr;vol[i+2]=b;vol[i+3]=end;}
 for(let y=0;y<h;y++)for(let x=0,i=y*w;x<w;x++,i++){const z=Math.min(15,depth[i]?1/depth[i]:15),fx=clamp((x-2)/step,0,ww-1),fy=clamp((y-2)/step,0,hh-1),ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy;let r=0,gr=0,b=0,wt=0;for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const k=(Math.min(hh-1,iy+dy)*ww+Math.min(ww-1,ix+dx))*4;const wgt=(dx?tx:1-tx)*(dy?ty:1-ty)*Math.exp(-Math.abs(vol[k+3]-z)*1.3);r+=vol[k]*wgt;gr+=vol[k+1]*wgt;b+=vol[k+2]*wgt;wt+=wgt;}if(wt<.02)continue;const q=pixels[i],s=130/wt;pixels[i]=rgb((q&255)+r*s,((q>>>8)&255)+gr*s,((q>>>16)&255)+b*s);}
}
export function filmGrade(g,name){const [rr,gg,bb,contrast]=grade[name]||grade.neutral;const {w,h,pixels}=g;for(let y=0;y<h;y++)for(let x=0,i=y*w;x<w;x++,i++){const q=pixels[i],nx=(x/w-.5)*2,ny=(y/h-.5)*2,v=1-.10*clamp((nx*nx+ny*ny-.3)/1.6);const tr=(x,k)=>{let v=(x-96)*contrast+96;v*=k;return v>225?225+(v-225)*.55:v;};pixels[i]=rgb(tr(q&255,rr)*v,tr((q>>>8)&255,gg)*v,tr((q>>>16)&255,bb)*v);}}
// World-space depth-tested dust, only visible under practical illumination.
export function dust(ctx,g,c,asset,t){const ls=lights[asset]||[];if(!ls.length)return;ctx.save();for(let i=0;i<36;i++){const l=ls[i%ls.length],p=[l.p[0]+Math.sin(i*19.17+t*.32)*.9,l.p[1]-.35-((i*.618+t*.12)%1)*2.45,l.p[2]+Math.cos(i*7.91+t*.18)*1.15];const q=project(c,p);if(q[2]<.15||q[0]<0||q[0]>=g.w||q[1]<0||q[1]>=g.h||g.depth[(q[1]|0)*g.w+(q[0]|0)]>1/q[2]+.018)continue;const a=.18*cone(p[0]-l.p[0],l.p[1]-p[1],p[2]-l.p[2],l);ctx.fillStyle=`rgba(255,235,204,${a})`;ctx.beginPath();ctx.arc(q[0],q[1],clamp(c.focal*.008/q[2],.5,g.w*.003),0,Math.PI*2);ctx.fill();}ctx.restore();}
