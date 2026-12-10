// Contact / IK / pose-continuity checker for EP01 (v3.4 acting pass).
//
// Usage: node tools/contact/check-contact.mjs [--json]
// Samples every frame of sceneAt() and reports:
//   - per-shot pose continuity (view swaps, max joint/shift/root delta)
//   - expression switches and the blink covering them
//   - sole clearance above the real geometry surface under the actor
//   - actor-point penetration into furniture / door / car AABBs
//   - wake (03B) contact anchors: hip vs duvet top, hands vs duvet anchors,
//     sole vs floor, weight-transfer sum, IK target errors
//   - gait / seated-clip IK foot target errors
// Exit code 1 on hard failures (penetration, IK error > 1 unit, sole below
// surface, unauthored in-shot view swap, wake anchor miss).
import {sceneAt,SHOTS,DURATION} from '../../src/scene.mjs';
import {wakePose,WAKE,gait,seated} from '../../src/rig/motion.mjs';

const json=process.argv.includes('--json');
const K=1.70/790; // metres per SVG unit at the standard billboard height
const failures=[],warnings=[];
const fail=m=>failures.push(m),warn=m=>warnings.push(m);

// Geometry tops the soles rest on (from tools/geometry/build.py + world.py).
function surfaceY(actor,point,t){
 switch(actor){
  case'hook':case'reaction':return .22;                    // porch
  case'walkcall':case'foodreact':case'phone':return 0;     // living floor
  case'exit':return point[2]<6.12&&point[0]<4.23?.22:.12;  // porch -> sidewalk
  case'wide':case'neighbor':return .12;                    // sidewalk
  case'run':return point[2]<7.1?.12:0;                     // sidewalk -> road
  case'driver':return 0;                                   // road
  default:return 0;
 }
}
// Furniture / door / car footprints [name,minX,maxX,minZ,maxZ,topY].
const BOXES=[ // [env,name,minX,maxX,minZ,maxZ,topY]
 ['bedroom','bed',-2.14,-0.72,-1.58,0.48,0.78],['bedroom','nightstand',-0.455,0.095,-1.58,-1.10,0.76],
 ['bedroom','wardrobe',1.525,2.375,0.475,1.225,2.10],
 ['living','dining-table',1.505,3.035,-0.99,0.05,0.84],
 ['living','tv-cabinet',-0.525,1.425,-3.035,-2.525,0.57],['living','sofa',-3.92,-1.12,-2.285,-1.335,0.70],
 ['living','coffee-table',-3.275,-1.825,-0.88,-0.22,0.49],['living','fridge',3.38,4.12,1.195,1.905,1.91],
 ['neighborhood','door-leaf',1.96,2.06,4.16,5.31,2.32],
 ['neighborhood','red-car',9.35,13.45,7.69,9.61,1.45],
];
const AUTHORED_SWAPS=new Set(['04:side>threequarter','04:threequarter>front',
 '08:side>threequarter','08:threequarter>front']);

const shots={};
for(const s of SHOTS)shots[s.id]={actor:s.actor,frames:0,viewSwaps:[],exprSwitches:[],
 maxAngleDelta:0,maxAngleJoint:null,maxShiftDelta:0,maxPointDelta:0,
 minSoleClearance:Infinity,maxIkError:0,penetrations:[]};
let prev=null;
for(let f=0;f<DURATION;f++){
 const sc=sceneAt(f),s=sc.s,a=sc.actor,rec=shots[s.id];
 if(!a){prev=null;continue;}
 rec.frames++;
 const t=f/30,pose=a.pose;
 // Sole clearance: art sole line is SVG y=782 (8 units above billboard
 // bottom 790); front plantFeet shift and turn-bridge ankle 736 adjust it.
 if(s.actor!=='wake'){
  const soleOff=pose.view==='front'?(8-(pose.shift?.[1]||0))*K
    :pose.view==='threequarter'?3*K:8*K;
  const clear=a.point[1]+soleOff-surfaceY(s.actor,a.point,t);
  // During gait flight the point is the ground reference; clearance of the
  // planted reference sole is what matters, so this stays meaningful.
  rec.minSoleClearance=Math.min(rec.minSoleClearance,clear);
  if(clear<-0.01)fail(`${s.id} f${f} sole ${clear.toFixed(3)}m below surface`);
 }
 for(const [env,name,x0,x1,z0,z1,top] of BOXES){if(env!==s.env)continue;
  if(s.actor==='wake'&&name==='bed')continue; // intended bed-edge contact, checked below
  if(a.point[0]>x0&&a.point[0]<x1&&a.point[2]>z0&&a.point[2]<z1&&a.point[1]<top-0.02){
   rec.penetrations.push({frame:f,box:name});
   fail(`${s.id} f${f} actor point inside ${name} footprint below its top`);
  }
 }
 const ikErr=a.contact?.feet?Math.max(0,...Object.values(a.contact.feet)
   .map(v=>v.ikError??v.error??0)):0;
 rec.maxIkError=Math.max(rec.maxIkError,ikErr);
 if(ikErr>1)fail(`${s.id} f${f} foot IK error ${ikErr.toFixed(2)} units`);
 if(prev&&prev.shot===s.id){
  if(pose.view!==prev.view){
   const swap={frame:f,t:+t.toFixed(2),from:prev.view,to:pose.view,
     blink:+(pose.blink||0).toFixed(2)};
   rec.viewSwaps.push(swap);
   if(!AUTHORED_SWAPS.has(`${s.id}:${prev.view}>${pose.view}`))
    fail(`${s.id} f${f} unauthored view swap ${prev.view}->${pose.view}`);
   if(swap.blink<0.4)warn(`${s.id} f${f} view swap blink only ${swap.blink}`);
  }else{
   for(const key of new Set([...Object.keys(pose.angles||{}),...Object.keys(prev.angles||{})])){
    const d=Math.abs((pose.angles[key]||0)-(prev.angles[key]||0));
    if(d>rec.maxAngleDelta){rec.maxAngleDelta=d;rec.maxAngleJoint=`${key}@f${f}`;}
   }
   rec.maxShiftDelta=Math.max(rec.maxShiftDelta,
     Math.hypot(pose.shift[0]-prev.shift[0],pose.shift[1]-prev.shift[1]));
  }
  rec.maxPointDelta=Math.max(rec.maxPointDelta,
    Math.hypot(a.point[0]-prev.point[0],a.point[1]-prev.point[1],a.point[2]-prev.point[2]));
  if(pose.expression!==prev.expression&&pose.expression&&prev.expression)
   rec.exprSwitches.push({frame:f,t:+t.toFixed(2),from:prev.expression,to:pose.expression,
     blink:+(pose.blink||0).toFixed(2)});
 }
 prev={shot:s.id,view:pose.view,angles:pose.angles,shift:pose.shift,
   point:a.point,expression:pose.expression};
}

// Wake anchors, sampled at frame rate.
const wake={phases:[],maxIkError:0,hipGapSeated:[Infinity,-Infinity],
 handAnchorErrorMax:0,soleMin:Infinity,plantSoleMax:-Infinity,
 weightSumErrorMax:0,heightRange:[Infinity,-Infinity],maxAngleDelta:0};
let wPrev=null,lastPhase=null;
for(let f=Math.round(13.1*30);f<=17*30;f++){
 const t=f/30,w=wakePose(t),c=w.contact,k=w.height/790;
 if(w.phase!==lastPhase){wake.phases.push({t:+t.toFixed(2),phase:w.phase});lastPhase=w.phase;}
 wake.heightRange=[Math.min(wake.heightRange[0],w.height),Math.max(wake.heightRange[1],w.height)];
 wake.weightSumErrorMax=Math.max(wake.weightSumErrorMax,
   Math.abs(c.weight.bed+c.weight.hands+c.weight.feet-1));
 for(const side of ['near','far']){
  wake.maxIkError=Math.max(wake.maxIkError,c.feet[side].error,c.hands[side].error);
  wake.soleMin=Math.min(wake.soleMin,c.feet[side].soleWorldY);
  if(t>=15.75&&!(side==='near'&&t>16.4&&t<16.95))
   wake.plantSoleMax=Math.max(wake.plantSoleMax,c.feet[side].soleWorldY);
  if(c.hands[side].press>=0.99&&c.hands[side].anchor){
   const act=c.hands[side].actual,anchor=c.hands[side].anchor;
   const world=[w.point[0]+(act[0]-212)*k*WAKE.right[0],
                w.point[1]+(790-act[1])*k,
                w.point[2]+(act[0]-212)*k*WAKE.right[2]];
   const err=Math.hypot(world[0]-anchor[0],world[1]-anchor[1],world[2]-anchor[2]);
   wake.handAnchorErrorMax=Math.max(wake.handAnchorErrorMax,err);
  }
 }
 if(t<=14.35)wake.hipGapSeated=[Math.min(wake.hipGapSeated[0],c.hip.gapY),
                              Math.max(wake.hipGapSeated[1],c.hip.gapY)];
 if(wPrev)for(const key in w.pose.angles)
  wake.maxAngleDelta=Math.max(wake.maxAngleDelta,
    Math.abs(w.pose.angles[key]-wPrev[key]));
 wPrev=w.pose.angles;
}
if(wake.maxIkError>1)fail(`wake IK error ${wake.maxIkError.toFixed(2)} units`);
if(Math.abs(wake.hipGapSeated[0])>0.05||Math.abs(wake.hipGapSeated[1])>0.05)
 fail(`wake seated hip gap vs duvet ${wake.hipGapSeated.map(x=>x.toFixed(3))}m`);
if(wake.handAnchorErrorMax>0.06)
 fail(`wake hand anchor error ${wake.handAnchorErrorMax.toFixed(3)}m`);
if(wake.soleMin<-0.005)fail(`wake sole below floor ${wake.soleMin.toFixed(3)}m`);
if(wake.weightSumErrorMax>0.01)fail(`wake weight sum error ${wake.weightSumErrorMax}`);

// Gait + seated clip IK sanity.
let gaitIk=0;for(const run of [false,true])for(let f=0;f<240;f+=0.5){
 const g=gait(f,run);for(const side of ['near','far'])gaitIk=Math.max(gaitIk,g.feet[side].error);}
let seatedIk=0;for(let f=0;f<120;f++){const s=seated(f);
 for(const side of ['near','far'])seatedIk=Math.max(seatedIk,s.feet[side].error);}
if(gaitIk>1)fail(`gait IK error ${gaitIk}`);if(seatedIk>1)fail(`seated IK error ${seatedIk}`);

const report={frames:DURATION,shots,wake,gaitIkError:gaitIk,seatedIkError:seatedIk,
 failures,warnings,
 notes:['Billboard 2.5D: contacts are exact in the billboard plane / nominal camera-right axis; depth is occlusion, not true 3D contact.',
        'Wake seated billboard height normalises 1.95->1.70 during the rise (chibi hip height vs 0.78m duvet).']};
if(json){console.log(JSON.stringify(report,null,2));}
else{
 console.log(`EP01 contact check: ${DURATION} frames, ${SHOTS.length} shots`);
 for(const s of SHOTS){const r=shots[s.id];if(!r.frames)continue;
  console.log(`${s.id} ${String(s.actor).padEnd(10)} frames=${r.frames} `+
   `maxJointDelta=${r.maxAngleDelta.toFixed(1)}deg (${r.maxAngleJoint}) `+
   `maxShiftDelta=${r.maxShiftDelta.toFixed(1)}u maxRootDelta=${r.maxPointDelta.toFixed(3)}m `+
   `soleClearMin=${s.actor==='wake'?'n/a':r.minSoleClearance.toFixed(3)+'m'} `+
   `swaps=${r.viewSwaps.map(v=>`${v.from}>${v.to}@${v.t}s blink${v.blink}`).join(',')||'-'} `+
   `expr=${r.exprSwitches.map(v=>`${v.from}>${v.to}@${v.t}s blink${v.blink}`).join(',')||'-'}`);
 }
 console.log('wake phases:',wake.phases.map(p=>`${p.t}s ${p.phase}`).join(' | '));
 console.log(`wake hipGapSeated=[${wake.hipGapSeated.map(x=>x.toFixed(3)).join(', ')}]m `+
  `handAnchorErrMax=${wake.handAnchorErrorMax.toFixed(3)}m soleMin=${wake.soleMin.toFixed(3)}m `+
  `plantSoleMax=${wake.plantSoleMax.toFixed(3)}m weightSumErr=${wake.weightSumErrorMax.toFixed(4)} `+
  `height=[${wake.heightRange.map(x=>x.toFixed(2)).join('..')}] maxJointDelta=${wake.maxAngleDelta.toFixed(1)}deg`);
 console.log(`IK errors: gait=${gaitIk.toExponential(1)} seated=${seatedIk.toExponential(1)} wake=${wake.maxIkError.toExponential(1)} units`);
 for(const w of warnings)console.log('WARN',w);
 for(const f of failures)console.log('FAIL',f);
 console.log(failures.length?`RESULT: ${failures.length} failure(s)`:'RESULT: PASS');
}
process.exit(failures.length?1:0);
