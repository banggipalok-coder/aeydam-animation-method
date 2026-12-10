// EP03 contact checker: sole clearance vs sidewalk, penetration into
// halte/shop/car footprints, pose continuity, hand-phone targets logged.
import {sceneAt,SHOTS,DURATION} from '../../src/scene.mjs';
import {gait} from '../../src/rig/motion.mjs';
const json=process.argv.includes('--json');
const K=1.70/790, failures=[], warnings=[];
const SURFACE={read:.14,checkreact:.14,wait:.14,callreact:.14,haltewalk2:.14,haltescan:.14,tvwatch:.14,dollywalk:.14,voicereact:.14,ots:.14};
const BOXES=[ // name,minX,maxX,minZ,maxZ,top
 ['shop-west',-14.3,-6.9,12.5,19.5,7],['halte-bench',-7.15,-6.55,12.7,16.3,1.1],
 ['hero-car',1.64,3.56,14.45,18.55,1.45],['moto',-6.8,-6.3,10.1,11.5,1.0]];
const AUTHORED=new Set();
const shots={};for(const s of SHOTS)shots[s.id]={actor:s.actor,frames:0,viewSwaps:[],exprSwitches:[],maxAngleDelta:0,maxShiftDelta:0,maxPointDelta:0,minSoleClearance:Infinity,maxIkError:0,penetrations:[]};
let prev=null;
for(let f=0;f<DURATION;f++){
 const sc=sceneAt(f),s=sc.s,a=sc.actor,rec=shots[s.id];
 if(!a){prev=null;continue;}
 rec.frames++;const t=f/30,pose=a.pose;
 const soleOff=pose.view==='front'||pose.view==='back'?(8-(pose.shift?.[1]||0))*K:8*K;
 const clear=a.point[1]+soleOff-(SURFACE[s.actor]??0);
 rec.minSoleClearance=Math.min(rec.minSoleClearance,clear);
 if(clear<-0.01)failures.push(`${s.id} f${f} sole ${clear.toFixed(3)}m below surface`);
 for(const [name,x0,x1,z0,z1,top] of BOXES){
  if(a.point[0]>x0&&a.point[0]<x1&&a.point[2]>z0&&a.point[2]<z1&&a.point[1]<top-0.02){
   rec.penetrations.push({frame:f,box:name});failures.push(`${s.id} f${f} actor inside ${name}`);}}
 const ikErr=a.contact?.feet?Math.max(0,...Object.values(a.contact.feet).map(v=>v.ikError??0)):0;
 rec.maxIkError=Math.max(rec.maxIkError,ikErr);
 if(ikErr>1)failures.push(`${s.id} f${f} IK error ${ikErr}`);
 // hand-phone contact: phone shots must carry hold_phone hand(s)
 if(['read','checkreact','wait','callreact','haltescan','tvwatch','voicereact'].includes(s.actor)){
   if(pose.hands?.L?.pose!=='hold_phone')failures.push(`${s.id} f${f} left hand not hold_phone`);
   if(s.actor==='wait'&&pose.hands?.R?.pose!=='hold_phone')failures.push(`${s.id} f${f} typing grip missing right hand`);
 }
 if(prev&&prev.shot===s.id){
  if(pose.view!==prev.view){rec.viewSwaps.push({frame:f,from:prev.view,to:pose.view});
   if(!AUTHORED.has(`${s.id}:${prev.view}>${pose.view}`))failures.push(`${s.id} f${f} unauthored view swap`);}
  else{for(const key of new Set([...Object.keys(pose.angles||{}),...Object.keys(prev.angles||{})]))
    rec.maxAngleDelta=Math.max(rec.maxAngleDelta,Math.abs((pose.angles[key]||0)-(prev.angles[key]||0)));
   rec.maxShiftDelta=Math.max(rec.maxShiftDelta,Math.hypot((pose.shift?.[0]||0)-(prev.shift?.[0]||0),(pose.shift?.[1]||0)-(prev.shift?.[1]||0)));}
  rec.maxPointDelta=Math.max(rec.maxPointDelta,Math.hypot(a.point[0]-prev.point[0],a.point[1]-prev.point[1],a.point[2]-prev.point[2]));
  if(pose.expression!==prev.expression&&pose.expression&&prev.expression)
   rec.exprSwitches.push({frame:f,t:+t.toFixed(2),from:prev.expression,to:pose.expression,blink:+(pose.blink||0).toFixed(2)});
 }
 prev={shot:s.id,view:pose.view,angles:pose.angles,shift:pose.shift,point:a.point,expression:pose.expression};
}
let gaitIk=0;for(let f=0;f<240;f+=0.5){const g=gait(f,false);for(const side of ['near','far'])gaitIk=Math.max(gaitIk,g.feet[side].error);}
if(gaitIk>1)failures.push(`gait IK ${gaitIk}`);
const report={frames:DURATION,shots,gaitIkError:gaitIk,failures,warnings,
 handTargets:Object.fromEntries(SHOTS.filter(s=>s.actor).map(s=>[s.id,sceneAt(Math.round((s.a+0.5)*30)).actor.contact.handTarget||null])),
 notes:['Billboard 2.5D contact in billboard plane; phone inserts hand/thumb overlay authored to handset; OTS back view no hand pack.']};
if(json)console.log(JSON.stringify(report,null,2));
else{console.log(`EP03 contact check: ${DURATION} frames, ${SHOTS.length} shots`);
 for(const s of SHOTS){const r=shots[s.id];if(!r.frames)continue;
  console.log(`${s.id} ${String(s.actor).padEnd(11)} frames=${r.frames} maxJoint=${r.maxAngleDelta.toFixed(1)}deg maxRoot=${r.maxPointDelta.toFixed(3)}m soleMin=${r.minSoleClearance.toFixed(3)}m swaps=${r.viewSwaps.length} expr=${r.exprSwitches.map(v=>v.from+'>'+v.to+'@'+v.t).join(',')||'-'}`);}
 console.log('gait IK',gaitIk.toExponential(1));
 for(const x of failures)console.log('FAIL',x);
 console.log(failures.length?`RESULT: ${failures.length} failure(s)`:'RESULT: PASS');}
process.exit(failures.length?1:0);
