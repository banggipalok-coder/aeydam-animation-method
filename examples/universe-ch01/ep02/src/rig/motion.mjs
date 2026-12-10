import {manifest,cast} from './assets.mjs';
import {track,clamp,legIK,cue,rotatePoint} from './rig.mjs';
import {renderSecondaryRig,secondaryAt} from './secondary.mjs';
export const FPS=30;
export const clips=[
 {id:'walk',label:'BERJALAN',note:'Contact · passing · foot plant',frames:120},
 {id:'run',label:'BERLARI',note:'Langkah cepat · fase melayang',frames:90},
 {id:'sit',label:'DUDUK & BERDIRI',note:'Antisipasi · penurunan pinggul',frames:120},
 {id:'talk',label:'BERBICARA',note:'Viseme dari audio · gestur terarah',frames:165},
 {id:'point',label:'MENJELASKAN',note:'Tatapan mendahului gestur',frames:90},
 {id:'think',label:'BERPIKIR',note:'Jeda · arah pandangan',frames:90},
 {id:'surprise',label:'TERKEJUT',note:'Antisipasi · reaksi · pemulihan',frames:90},
 {id:'object',label:'MEMEGANG OBJEK',note:'Ponsel mengikuti pergelangan tangan',frames:105},
];
export const DURATION=clips.reduce((s,c)=>s+c.frames,0);
export const mod=(x,n)=>((x%n)+n)%n;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const blinkAt=(f,points)=>Math.max(0,...points.map(t=>Math.max(0,1-Math.abs(f-t)/3)))*.92;
const p=manifest.side.pivots;
// Continuous root travel. Each planted shoe is a stationary world-space target;
// lift and horizontal recovery are separate curves. Both legs use real side art.
export function gait(f,run=false){
 const cycle=run?28:42, stance=run?.40:.52, speed=run?7.7:3.7, root=f*speed; // longer swing share: lower joint velocity at chibi cadence, same planted-sole constraint
 const span=cycle*speed*stance, half=cycle/2;
 // Lower pelvis at contact, raise it at passing/flight. No root rotation on legs.
 const q=mod(f,half)/half;
 const y=run?14+12*Math.pow(Math.sin(Math.PI*clamp(q/.65)),2):13+6*(1-Math.cos(2*Math.PI*q))/2;
 const shift=[0,y], angles={}, feet={};
 for(const [side,offset] of [['near',0],['far',half]]){
  const phase=mod(f+offset,cycle)/cycle;
  const on=phase<stance, swing=clamp((phase-stance)/(1-stance));
  // A linear backward path relative to moving root is world-stationary.
  const x=span/2-speed*cycle*phase;
  // Swing must finish at +span/2: subtract root travel already in relative target.
  const dx=on?x:-span/2+span*smooth(swing)+(cycle*speed*(1-stance))*(smooth(swing)-swing);
  const lift=on?0:(run?54:28)*Math.pow(Math.sin(Math.PI*swing),2);
  const ankle=p[`foot-${side}`], target=[ankle[0]+dx,ankle[1]-lift];
  const sol=legIK(p[`leg-${side}-upper`],p[`leg-${side}-lower`],ankle,shift,target,-1);
  const pitch=on?0:clamp(track(swing,[[0,0],[.22,-13],[.6,9],[1,0]]),-lift*.65,lift*.65);
  angles[`leg-${side}-upper`]=sol.upper;angles[`leg-${side}-lower`]=sol.lower;angles[`foot-${side}`]=sol.foot+pitch;
  // Arms counterbalance their same-side leg. Elbows flex in the direction of travel.
  const arm=track(phase,[[0,run?26:19],[stance*.52,0],[stance,run?-27:-17],[stance+(1-stance)*.5,0],[1,run?26:19]]);
  angles[`arm-${side}-upper`]=arm; angles[`arm-${side}-lower`]=-(run?57:13)-Math.max(0,-arm)*.25;
  feet[side]={...sol,on,cycleIndex:Math.floor((f+offset)/cycle),world:[root+sol.actual[0],sol.actual[1]],pitch};
 }
 angles['upper-body']=run?-7:-2.3;angles.head=run?3:1;
 return {pose:{view:'side',shift,angles,blink:blinkAt(f,[39,102])},feet,root,run};
}
// Smooth reach clamp: keeps IK targets inside the limb's reachable disc so
// the solver never saturates (error ~0, no angle pops at full extension).
export function clampReach(from,target,max){
 const dx=target[0]-from[0],dy=target[1]-from[1],d=Math.hypot(dx,dy);
 return d<=max?target:[from[0]+dx*max/d,from[1]+dy*max/d];
}
// Two-bone IK for an arm whose shoulder/elbow/hand pivots live inside the
// rotated upper-body group. Pre-rotating the pivots by the torso angle makes
// the generic legIK solution directly usable as nested arm angles: the
// parent rotation plus the solved relative angles land the hand on target.
// target is in final character space (shift already included).
export function armIK(side,torso,shift,target,branch=-1){
 const U=p['upper-body'];
 const S=rotatePoint(p[`arm-${side}-upper`],U,torso);
 const E=rotatePoint(p[`arm-${side}-lower`],U,torso);
 const H=rotatePoint(p[`hand-${side}`],U,torso);
 const sol=legIK(S,E,H,shift,target,branch);
 return {upper:sol.upper,lower:sol.lower,hand:sol.foot,actual:sol.actual,error:sol.error,reachable:sol.reachable,shoulder:[S[0]+shift[0],S[1]+shift[1]]};
}
// Sit <-> stand clip with planted soles: feet stay on the floor line
// (ankle y=736, sole y=787) while the hip travels back/down onto the seat
// and forward/up again; hands press the seat edge beside the hip during
// the transfer instead of floating. Anticipation lean precedes both moves.
export function seated(f){
 const s=clamp(track(f,[[0,0],[10,0],[18,-.05],[45,1],[76,1],[104,0],[119,0]]));
 const shift=[-36*s,6+46*s],angles={},feet={};
 for(const side of ['near','far']){const ankle=p[`foot-${side}`];
  const hip=[(side==='near'?205:241)+shift[0],563+shift[1]];
  const target=clampReach(hip,[ankle[0]+34-(side==='far'?16:0),736],164);
  const sol=legIK(p[`leg-${side}-upper`],p[`leg-${side}-lower`],ankle,shift,target,-1);
  angles[`leg-${side}-upper`]=sol.upper;angles[`leg-${side}-lower`]=sol.lower;angles[`foot-${side}`]=sol.foot;
  feet[side]={target,actual:sol.actual,error:sol.error,reachable:sol.reachable};
 }
 const lean=track(f,[[0,0],[18,14],[34,10],[45,-6],[76,-6],[86,16],[104,0],[119,0]]);
 angles['upper-body']=lean;angles.head=-lean*.5;
 // Hands: seat-edge support while seated/transferring, hang when standing.
 const press=clamp(track(f,[[0,0],[24,.25],[45,1],[76,1],[98,.4],[112,0],[119,0]]));
 for(const side of ['near','far']){
  const hipX=(side==='near'?205:241)+shift[0];
  const support=[hipX-42,552+shift[1]*0.55],hang=[hipX+(side==='near'?-16:22),548+shift[1]];
  const target=[hang[0]+(support[0]-hang[0])*press,hang[1]+(support[1]-hang[1])*press];
  const sh=rotatePoint(p[`arm-${side}-upper`],p['upper-body'],lean);
  const sol=armIK(side,lean,shift,clampReach([sh[0]+shift[0],sh[1]+shift[1]],target,150),side==='near'?-1:1);
  angles[`arm-${side}-upper`]=sol.upper;angles[`arm-${side}-lower`]=sol.lower;
 }
 return {view:'side',shift,angles,feet};
}

// ---------------------------------------------------------------------------
// EP01 wake (shot 03B, 13.1-17.0 s): one continuous side-view performance,
// no view/pose swap. Phases: semi-reclined on the bed edge -> slumped sit,
// feet dangling -> hands press the duvet, scoot east, toes touch -> heels
// plant, weight transfers bed+hands -> feet, forward-lean anticipation ->
// knee extension rise -> settle crouch, breath, face rub, coat straighten
// -> first step east -> standing, gaze toward the door.
//
// Contact model (billboard plane, nominal camera-right [0.85,0,-0.53]):
// bed east edge x=-0.72, duvet top y=0.78, floor y=0. The chibi rig's hip
// is only ~0.49 m above the soles standing, so a literal sit on a 0.78 m
// duvet with soles on the floor is geometrically impossible at the fixed
// 1.70 m billboard height; the seated phase therefore carries a slightly
// larger billboard (height 1.95 -> 1.70, point.y 0.14 -> 0) that normalises
// during the rise while he moves toward camera, putting the hip pivot
// within ~2 cm of the duvet top and the hands exactly on it. Buttocks
// remain ~10 cm above the duvet plane in world Y and are occluded by the
// mattress edge on screen; the checker reports both numbers honestly.
// Wardrobe: the master asset wears the lab coat in every view (no sleepwear
// asset, master design unchanged). The coat reads as worn open over sleep
// clothes; he straightens it on standing, matching the hook outfit, which
// is the same morning later. Metadata carries this state explicitly.
export const WAKE={bedEdgeX:-0.72,duvetTopY:0.78,floorY:0,right:[0.85,0,-0.53],
 handAnchorNear:[-0.97,0.78,-0.18],handAnchorFar:[-1.08,0.78,-0.34]};
const wTrack=(t,keys)=>track(t,keys);
export function wakePose(t){
 t=clamp(t,13.1,17.0);
 const point=[wTrack(t,[[13.1,-0.86],[13.7,-0.85],[14.3,-0.84],[14.9,-0.76],[15.4,-0.58],[15.9,-0.44],[16.4,-0.36],[17,-0.27]]),
              wTrack(t,[[13.1,0.14],[14.3,0.14],[14.9,0.09],[15.4,0.03],[15.75,0],[17,0]]),-0.25];
 const height=wTrack(t,[[13.1,1.95],[14.3,1.95],[14.9,1.88],[15.4,1.78],[15.9,1.71],[16.2,1.70],[17,1.70]]);
 const k=height/790;
 const shift=[wTrack(t,[[13.1,-6],[14.3,-4],[14.9,2],[15.4,10],[15.9,16],[16.4,8],[17,4]]),
              wTrack(t,[[13.1,-26],[13.7,-22],[14.3,-18],[14.9,-12],[15.4,-2],[15.75,6],[16.05,12],[16.4,5],[16.7,4],[17,6]])];
 const torso=wTrack(t,[[13.1,-44],[13.7,-32],[14.3,-16],[14.7,-4],[15.1,10],[15.5,18],[15.9,10],[16.2,-3],[16.5,1],[17,0]]);
 const head=wTrack(t,[[13.1,28],[13.7,20],[14.3,13],[14.7,10],[15.1,6],[15.5,-6],[15.9,-2],[16.2,4],[16.6,-4],[17,-2]]);
 const angles={'upper-body':torso,head};
 // Feet: dangle (toes down) -> descend -> plant -> first step (near foot).
 const plant=wTrack(t,[[13.1,0],[14.7,0],[15.4,0.75],[15.75,1],[17,1]]);
 const step=wTrack(t,[[16.4,0],[16.95,1],[17,1]]);
 const feet={};
 for(const side of ['near','far']){
  const hipX=(side==='near'?205:241)+shift[0],hipY=563+shift[1];
  const offX=wTrack(t,[[13.1,84],[14.3,78],[14.9,58],[15.4,38],[15.9,26],[16.4,16],[17,14]])-(side==='far'?20:0);
  let tx=hipX+offX;
  if(side==='near')tx+=wTrack(t,[[16.4,0],[16.75,28],[17,21]]);
  const ty=Math.min(736,hipY+wTrack(t,[[13.1,112],[14.3,124],[14.9,146],[15.4,158],[15.75,170],[17,170]]))
           -(side==='near'?Math.sin(Math.PI*clamp(step))*34:0);
  const ankle=p[`foot-${side}`];
  const target=clampReach([hipX,hipY],[tx,ty],164);
  const sol=legIK(p[`leg-${side}-upper`],p[`leg-${side}-lower`],ankle,shift,target,-1);
  // Toe-down dangle blends to flat sole as the foot plants.
  const toeDown=(1-plant)*34;
  angles[`leg-${side}-upper`]=sol.upper;angles[`leg-${side}-lower`]=sol.lower;
  angles[`foot-${side}`]=sol.foot+toeDown+(side==='near'?Math.sin(Math.PI*clamp(step))*14:0);
  const soleSvgY=sol.actual[1]+51*Math.cos(toeDown*Math.PI/180);
  feet[side]={target,actual:sol.actual,error:sol.error,reachable:sol.reachable,
   soleWorldY:point[1]+(790-soleSvgY)*k,
   plant:plant>0.9&&(side==='far'||step===0||step>=1),toeDown};
 }
 // Hands: press duvet beside hip -> release during weight transfer ->
 // hang -> near hand rubs face -> straightens coat -> hang.
 const press=wTrack(t,[[13.1,1],[14.55,1],[14.95,0.4],[15.3,0],[17,0]]);
 const rub=wTrack(t,[[15.8,0],[16.55,0.94],[17,0.94]]);
 const hands={};
 for(const side of ['near','far']){
  const anchor=side==='near'?WAKE.handAnchorNear:null;
  // Near hand presses the duvet; the far arm cannot reach the duvet plane
  // in recline (shoulder too high/east), so it braces on the near thigh.
  const onBed=side==='near'
    ?[212+(anchor[0]-point[0])/(k*WAKE.right[0]),790-(anchor[1]-point[1])/k]
    :[205+shift[0]+36,566+shift[1]];
  const hipX=(side==='near'?205:241)+shift[0];
  const hang=[hipX+(side==='near'?-8:20),534+shift[1]];
  let target=[hang[0]+(onBed[0]-hang[0])*press,hang[1]+(onBed[1]-hang[1])*press];
  if(side==='near'&&rub>0){
   const headC=rotatePoint(p.head,p['upper-body'],torso);
   const face=[headC[0]+shift[0]+40,headC[1]+shift[1]+44];
   const coat=[hipX+12,478+shift[1]];
   const coatW=wTrack(t,[[16.55,0],[17,1]]);
   const rubT=[face[0]+(coat[0]-face[0])*coatW,face[1]+(coat[1]-face[1])*coatW];
   target=[target[0]+(rubT[0]-target[0])*rub,target[1]+(rubT[1]-target[1])*rub];
  }
  const shoulder=rotatePoint(p[`arm-${side}-upper`],p['upper-body'],torso);
  target=clampReach([shoulder[0]+shift[0],shoulder[1]+shift[1]],target,150);
  const sol=armIK(side,torso,shift,target,side==='near'?-1:1);
  angles[`arm-${side}-upper`]=sol.upper;angles[`arm-${side}-lower`]=sol.lower;
  hands[side]={target,actual:sol.actual,error:sol.error,reachable:sol.reachable,
   anchor:press>0.02?anchor:null,support:side==='near'?'duvet':'thigh',press};
 }
 // Sleepy lids: baseline droop that lifts as he wakes + slow blinks.
 const droop=wTrack(t,[[13.1,0.52],[14.3,0.34],[15.1,0.12],[15.8,0],[17,0]]);
 let blink=droop;
 for(const c of [13.38,14.08,14.32,15.02,15.98,16.58]){
  const d=t-c;blink=Math.max(blink,0.95*(d<0?Math.max(0,1+d/0.09):Math.max(0,1-d/0.17)));
 }
 const look=[wTrack(t,[[13.1,0.6],[14.7,1.4],[15.4,1.6],[15.9,2.2],[16.4,2.6],[16.75,-1.6],[17,1.8]]),
             wTrack(t,[[13.1,0.8],[14.7,1.8],[15.4,1.6],[15.9,0.4],[16.4,-0.2],[17,0]])];
 const wBed=wTrack(t,[[13.1,0.80],[14.3,0.65],[14.9,0.45],[15.3,0.15],[15.6,0],[17,0]]);
 const wHands=wTrack(t,[[13.1,0.20],[14.3,0.25],[14.9,0.28],[15.3,0.12],[15.6,0],[17,0]]);
 const wFeet=wTrack(t,[[13.1,0],[14.3,0.10],[14.9,0.27],[15.3,0.73],[15.6,1],[17,1]]);
 const hipSvg=[223+shift[0],563+shift[1]];
 const hipWorld=[point[0]+(hipSvg[0]-212)*k*WAKE.right[0],point[1]+(790-hipSvg[1])*k,
                 point[2]+(hipSvg[0]-212)*k*WAKE.right[2]];
 const phase=t<13.7?'semi-recline':t<14.7?'seated-edge dangle':t<15.3?'scoot + toe-touch':
   t<15.75?'heel plant, weight transfer':t<16.2?'knee-extension rise + settle':
   t<16.45?'breath, face rub, coat straighten':t<16.9?'first step':'standing, gaze to door';
 return {point,height,phase,
  pose:{view:'side',shift,angles,blink,look},
  contact:{surface:t<15.6?'bed-edge + floor':'floor',phase,
   hip:{svg:hipSvg,world:hipWorld,duvetTopY:WAKE.duvetTopY,bedEdgeX:WAKE.bedEdgeX,
        gapY:hipWorld[1]-WAKE.duvetTopY},
   feet,hands,weight:{bed:wBed,hands:wHands,feet:wFeet}},
  wardrobe:{outfit:'lab-coat',state:t<16.4?'worn open over sleep clothes (master asset, no sleepwear view)':
   'straightened on standing; same outfit as hook (same morning, later)'}};
}
// Turn bridge: side gait -> threequarter -> front dialogue, replacing the
// old in-shot side->front pose swap. Feet shuffle to a planted threequarter
// stance, the far (screen-right) arm pre-raises toward the call gesture,
// and a blink covers each view change. u in [0,1] across ~0.35 s.
const tq=manifest.threequarter.pivots;
export function turnPose(u,sidePose,sideFeet){
 u=clamp(u);const e=u*u*(3-2*u);
 const shift=[sidePose.shift[0]*(1-e),sidePose.shift[1]*(1-e)+4*e];
 const angles={};
 for(const side of ['near','far']){
  const from=sideFeet?.[side]?.actual||tq[`foot-${side}`];
  const to=[tq[`foot-${side}`][0],736];
  const target=[from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e];
  const hip=[tq[`leg-${side}-upper`][0]+shift[0],563+shift[1]];
  const sol=legIK(tq[`leg-${side}-upper`],tq[`leg-${side}-lower`],tq[`foot-${side}`],shift,clampReach(hip,target,164),side==='near'?-1:1);
  angles[`leg-${side}-upper`]=sol.upper;angles[`leg-${side}-lower`]=sol.lower;angles[`foot-${side}`]=sol.foot;
 }
 const armTo={'arm-near-upper':4,'arm-near-lower':-8,'arm-far-upper':-30,'arm-far-lower':-36};
 for(const key of Object.keys(armTo)){
  const from=sidePose.angles[key]??0;
  angles[key]=from+(armTo[key]-from)*e;
 }
 angles['upper-body']=(sidePose.angles['upper-body']||0)*(1-e);
 angles.head=(sidePose.angles.head||0)*(1-e)-3*Math.sin(Math.PI*u);
 const blink=0.95*Math.max(clamp(1-u/0.22),clamp(1-(1-u)/0.22));
 return {view:'threequarter',shift,angles,blink,look:[2.5*(1-e),0],expression:'neutral'};
}
function act(id,f){
 const wave=track(f,[[0,0],[8,-3],[25,1],[61,1],[80,0],[165,0]]),present=track(f,[[0,0],[86,0],[110,1],[147,1],[164,0]]);
 const p={view:'front',plantFeet:true,shift:[0,1.5],angles:{},hands:{},expression:'neutral',look:[0,0],blink:blinkAt(f,[8,65,126])};
 const A=p.angles;
 if(id==='talk'){
  const a=clamp(wave,0,1);p.expression='happy';p.speech=true;A['arm-R-upper']=52*a;A['arm-R-lower']=63*a;A['arm-L-upper']=-28*present;A['arm-L-lower']=-44*present;A['upper-body']=track(f,[[0,0],[23,-2],[70,0],[111,2.3],[164,0]]);A.head=track(f,[[0,0],[23,3],[72,0],[117,-2],[164,0]]);p.hands={R:{pose:a>.35?'wave':'relaxed',rotation:12+track(f,[[0,0],[30,-12],[40,15],[50,-10],[60,0]])*a},L:{pose:present>.4?'open_palm':'relaxed',rotation:-12}};p.shift=[2*present-2*a,2];
 }else if(id==='point'){
  const a=track(f,[[0,0],[9,0],[14,-.07],[33,1],[65,1],[85,0]]);p.expression='happy';p.look=[3*cue(f,4,15),-1*cue(f,4,15)];A['arm-L-upper']=-44*a;A['arm-L-lower']=-26*a;A.head=3*a;A['upper-body']=2*a;p.hands.L={pose:a>.4?'point':'relaxed',rotation:-12};p.shift=[2*a,2];
 }else if(id==='think'){
  const a=track(f,[[0,0],[8,0],[25,1],[68,1],[88,0]]);p.expression=f<12?'neutral':f<70?'thinking':'happy';p.look=[-3*a,-2*a];A['arm-R-upper']=-45*a;A['arm-R-lower']=-137*a;A.head=-5*a;A['upper-body']=-1.5*a;p.hands.R={pose:a>.5?'pinch':'relaxed',rotation:0};p.foreground=['R'];p.shift=[-2*a,2];
 }else if(id==='surprise'){
  const a=track(f,[[0,0],[13,0],[18,-.16],[25,1],[33,.75],[50,.6],[80,0]]);p.expression=f<20?'neutral':f<56?'surprised':'happy';A['arm-R-upper']=52*a;A['arm-R-lower']=43*a;A['arm-L-upper']=-52*a;A['arm-L-lower']=-43*a;A.head=-4*a;A['upper-body']=-2*a;p.shift=[0,2+4*a];p.hands={R:{pose:a>.3?'open_palm':'relaxed'},L:{pose:a>.3?'open_palm':'relaxed'}};
 }else if(id==='object'){
  const a=track(f,[[0,0],[8,0],[28,1],[69,1],[98,.3]]),u=-28*a,l=-38*a,wr=-12,body=2*a;p.expression='happy';p.look=[3*a,1*a];A['arm-L-upper']=u;A['arm-L-lower']=l;A['upper-body']=body;A.head=2*a;p.hands.L={pose:'hold_phone',rotation:wr,objectRotation:0};p.foreground=['L'];p.shift=[2*a,2];
 }
 return p;
}
export function state(id,f,character='Adam'){
 const clip=clips.find(c=>c.id===id);if(!clip)throw Error('Unknown clip');f=clamp(f,0,clip.frames-1);
 const poseAt=j=>id==='walk'||id==='run'?gait(j,id==='run').pose:id==='sit'?seated(j):act(id,j);
 const pose=poseAt(f), g=id==='walk'||id==='run'?gait(f,id==='run'):null;
 const motion=secondaryAt(f,{headDriver:j=>poseAt(j).angles.head??0,bodyDriver:j=>(poseAt(j).angles['upper-body']??0)+.45*poseAt(j).shift[1],windDriver:j=>g?(id==='run'?8:4):0});
 motion.hair*=.55;motion.coat*=.45;return {pose:{...pose,frame:f,prefix:'actor',character},motion,root:g?.root??0,feet:g?.feet??{},clip};
}
export function locate(f){f=clamp(f,0,DURATION-1);let start=0;for(const c of clips){if(f<start+c.frames)return {id:c.id,local:f-start,start};start+=c.frames;}throw Error('frame');}
