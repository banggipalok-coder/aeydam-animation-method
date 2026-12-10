// Audio-first What If staging. All functions are pure in absolute frame.
import {clamp, mix, ease, cameraBasis, project, dot, sub} from '../baseline/src/world/raster.mjs';
const V=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
// eye start/end, look start/end, fov start/end, focus world, actor staging.
const S=(eye0,eye1,look0,look1,fov,focus,actor=null,grade='neutral',lens=.32)=>({eye0,eye1,look0,look1,fov,focus,actor,grade,lens});
const A=(point,expression,gesture='open_palm',height=1.62)=>({point,expression,gesture,height});
export const staging=[
 S([.85,1.72,2.34],[.64,1.62,2.26],[0,.94,.53],[0,1.0,.53],[52,51],[0,1.06,.55],A([0,0,.55],'surprised','hold_phone'),'warm',.43),
 S([.34,1.30,2.42],[.10,1.16,2.18],[0,.76,0],[0,.76,0],[37,36],[0,.77,.09],null,'warm',.38),
 S([13.5,7.8,17],[17,10.5,21],[0,2,1],[4,2.8,1],[48,48],[0,3,1],null,'joy',.20),
 S([2.3,2.15,4.05],[1.9,1.9,3.65],[0,1.15,-2],[0,1.2,-2],[50,47],[0,1.3,-2],null,'joy',.26),
 S([4.8,2.85,5.85],[4.15,2.5,5.55],[0,.72,-1],[0,.72,-1],[53,53],[0,.75,-1],null,'joy',.35),
 S([11,5.0,15],[9.2,4.7,14],[0,1.35,0],[0,1.5,0],[49,48],[0,2,0],null,'joy',.30),
 S([0,1.66,3.9],[0,1.55,3.25],[0,1.02,0],[0,1.12,0],[43,41],[0,1.23,0],A([0,.215,0],'serious','relaxed'),'turn',.40),
 S([1.4,1.9,5.2],[.8,1.65,4.6],[0,.55,0],[0,.58,0],[44,42],[0,.48,0],null,'turn',.40),
 S([.15,2.25,4.0],[.1,2.05,3.45],[-.55,1.05,-1.7],[-.55,1.05,-1.7],[48,47],[-.9,1.2,-.6],null,'neutral',.23),
 S([.1,2.05,3.45],[.15,1.85,2.95],[-.55,1.05,-1.7],[-.55,1.05,-1.7],[47,46],[-.9,1.2,-.6],null,'stress',.24),
 S([-4.7,2.45,5.6],[-3.7,2.3,5.1],[0,.85,-1],[0,.85,-1],[53,51],[0,.8,-1],null,'stress',.27),
 S([.10,1.5,2.1],[.05,1.25,1.45],[-.6,1.14,-.1],[-.6,1.15,-.15],[44,40],[-.55,1.12,-.1],null,'stress',.40),
 S([-.2,2.5,5.2],[-.5,2.3,4.5],[-2.2,1.0,-1.9],[-2.2,1.05,-1.9],[49,48],[-3.1,1.1,-2],null,'stress',.28),
 S([-1.8,2.0,3.4],[-1.7,1.8,2.7],[-3.1,1.15,-1.4],[-3.1,1.35,-4.5],[44,45],[-3.1,1.25,-4.9],null,'stress',.50),
 S([.75,2.15,5.1],[.65,2.3,5.7],[-.15,.88,1.28],[-.15,.84,1.28],[48,50],[-.3,.95,1.28],A([-.3,0,1.28],'worried','relaxed'),'stress',.31),
 S([.65,1.7,4.55],[-.5,1.75,4.65],[0,1.15,0],[0,1.15,0],[43,43],[0,1.12,0],A([0,.215,0],'thinking','open_palm'),'reflect',.30),
 S([-.45,1.65,4.45],[.1,1.60,3.85],[0,1.12,0],[0,1.17,0],[44,42],[0,1.15,0],A([0,.215,0],'happy','open_palm'),'reflect',.35),
 S([.35,1.60,3.85],[0,1.65,4.2],[0,1.17,0],[0,1.13,0],[42,44],[0,1.15,0],A([0,.215,0],'excited','open_palm'),'joy',.30)
];
export function stageAt(frame,timeline,w=1080,h=1920){
 const f=clamp(Math.floor(frame),0,timeline.durationInFrames-1),i=timeline.shots.findIndex(s=>f>=s.startFrame&&f<s.endFrame),s=timeline.shots[i],p=staging[i];
 const u=(f-s.startFrame)/Math.max(1,s.endFrame-s.startFrame-1),t=f/30,q=ease(u),k=i===6?ease(clamp(u*1.65)):q;
 const eye=V(p.eye0,p.eye1,k),look=V(p.look0,p.look1,k),drift=p.grade==='stress'?.014:.008;
 eye[0]+=Math.sin(t*1.37+i)*drift; eye[1]+=Math.sin(t*1.81+i)*drift*.55;
 const c=cameraBasis(eye,look,w,h,mix(...p.fov,k));
 const focus= i===13?V([-3.1,1.1,.9],p.focus,ease(clamp((u-.2)*1.5))):p.focus;
 const a=p.actor?{...p.actor,point:[...p.actor.point],height:p.actor.height,tint:p.grade==='stress'?[.90,.97,1.06]:[1.035,1.015,.97]}:null;
 const extras=i===8?[{character:'Nara',point:[0,0,-1.35],height:1.55,expression:'neutral'}]:i===9?[{character:'Nara',point:[0,0,-1.35],height:1.55,expression:'worried'}]:i===3?[{character:'Nara',point:[-.25,0,-.35],height:1.55,expression:'happy'},{character:'Dimas',point:[.75,0,-1.15],height:1.65,expression:'neutral'}]:i===12?[{character:'Fikri',point:[-2.6+Math.min(s.endFrame-s.startFrame-1,f-s.startFrame)*2.2*4.3*1.6/790,0,-1.5],height:1.60,expression:'neutral',walk:(f-s.startFrame)*2.2}]:[];
 return {f,i,s,p,u,t,c,eye,look,extras,focus:Math.max(.3,dot(sub(focus,eye),c.f)),actor:a};
}
export function acting(state){
 const {actor:a,u,t,i}=state;if(!a)return null;
 const pulse=ease(clamp(u*3))*ease(clamp((1-u)*3)),breath=Math.sin(t*2.35),blinkPhase=(t+1.1)%3.8,blink=Math.max(0,1-Math.abs(blinkPhase-.22)/.095)*.92;
 const angles={'upper-body':.6*breath+(i===0?-1.8*pulse:1.1*pulse),'head':(i===0?3:i===6?-2:1.4)*pulse+.5*Math.sin(t*1.8)};
 const hands={};
 if(i===6){angles.head=-3*pulse;angles['upper-body']=-1.6*pulse;}
 if(i===14){angles.head=-4*pulse;angles['upper-body']=1.3*pulse;}
 if(i===15){hands.R={pose:'open_palm',rotation:8};angles['arm-R-upper']=18+20*pulse;angles['arm-R-lower']=20+16*pulse;}
 if(i===16){angles.head=2.5*pulse;}
 if(i===17){hands.R={pose:'wave',rotation:12+10*Math.sin(t*7)*pulse};angles['arm-R-upper']=27+17*pulse;angles['arm-R-lower']=35+12*pulse;}
 if(a.gesture==='hold_phone'){hands.R={pose:'hold_phone',rotation:0};angles['arm-R-upper']=-6-8*pulse;angles['arm-R-lower']=-28-9*pulse;}
 if(a.gesture==='open_palm'){hands.L={pose:'open_palm',rotation:0};angles['arm-L-upper']=-16-14*pulse;angles['arm-L-lower']=-18-20*pulse;if(i===17){angles['arm-L-lower']-=12*Math.sin(t*6)*pulse;}}
 return {character:'Adam',expression:a.expression,angles,hands,look:i===0?[1,1.4]:[.5*Math.sin(t*1.8),0],blink,plantFeet:true,foreground:Object.keys(hands),shift:[0,0],prefix:'adam'};
}
