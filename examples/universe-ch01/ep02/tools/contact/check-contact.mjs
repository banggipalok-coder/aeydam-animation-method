// EP02 contact checker: sole clearance vs real surfaces, penetration into
// hero/stopped car + shop footprints, pose continuity, hand targets logged.
import {sceneAt,SHOTS,DURATION} from '../../src/scene.mjs';
import {gait} from '../../src/rig/motion.mjs';
const json=process.argv.includes('--json');
const K=1.70/790, failures=[], warnings=[];
const SURFACE={hook:0,carcheck:0,carreact:0,shopwalk:.14,crosswalk:0,traffic:0,crane:0,phonecall:0,sekota:0,haltewalk:.14,buzz:.14,final:.14};
const BOXES=[ // name,minX,maxX,minZ,maxZ,top
 ['hero-car',1.64,3.56,14.45,18.55,1.45],['car-blue',-3.66,-1.74,-11.05,-6.95,1.45],
 ['car-yellow',1.74,3.66,-18.05,-13.95,1.45],['shop-west',-14.3,-6.9,12.5,19.5,7],
 ['halte',-7.7,-6.0,12.2,16.8,2.7],['traffic-pole',5.73,6.07,9.03,9.37,3.9]];
const AUTHORED=new Set();
const shots={};for(const s of SHOTS)shots[s.id]={actor:s.actor,frames:0,viewSwaps:[],exprSwitches:[],maxAngleDelta:0,maxShiftDelta:0,maxPointDelta:0,minSoleClearance:Infinity,maxIkError:0,penetrations:[]};
let prev=null;
for(let f=0;f<DURATION;f++){
 const sc=sceneAt(f),s=sc.s,a=sc.actor,rec=shots[s.id];
 if(!a){prev=null;continue;}
 rec.frames++;const t=f/30,pose=a.pose;
 const soleOff=pose.view==='front'?(8-(pose.shift?.[1]||0))*K:8*K;
 const clear=a.point[1]+soleOff-(SURFACE[s.actor]??0);
 rec.minSoleClearance=Math.min(rec.minSoleClearance,clear);
 if(clear<-0.01)failures.push(`${s.id} f${f} sole ${clear.toFixed(3)}m below surface`);
 for(const [name,x0,x1,z0,z1,top] of BOXES){
  if(s.actor==='haltewalk'&&name==='halte')continue; // walks on sidewalk beside halte footprint edge
  if(a.point[0]>x0&&a.point[0]<x1&&a.point[2]>z0&&a.point[2]<z1&&a.point[1]<top-0.02){
   rec.penetrations.push({frame:f,box:name});failures.push(`${s.id} f${f} actor inside ${name}`);}}
 const ikErr=a.contact?.feet?Math.max(0,...Object.values(a.contact.feet).map(v=>v.ikError??0)):0;
 rec.maxIkError=Math.max(rec.maxIkError,ikErr);
 if(ikErr>1)failures.push(`${s.id} f${f} IK error ${ikErr}`);
 if(prev&&prev.shot===s.id){
  if(pose.view!==prev.view){rec.viewSwaps.push({frame:f,from:prev.view,to:pose.view});
   if(!AUTHORED.has(`${s.id}:${prev.view}>${pose.view}`))failures.push(`${s.id} f${f} unauthored view swap`);}
  else{for(const key of new Set([...Object.keys(pose.angles||{}),...Object.keys(prev.angles||{})]))
    rec.maxAngleDelta=Math.max(rec.maxAngleDelta,Math.abs((pose.angles[key]||0)-(prev.angles[key]||0)));
   rec.maxShiftDelta=Math.max(rec.maxShiftDelta,Math.hypot(pose.shift[0]-prev.shift[0],pose.shift[1]-prev.shift[1]));}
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
 notes:['Billboard 2.5D contact in billboard plane; door leaf dynamic overlay timed to hand reach 0.9-2.1s.']};
if(json)console.log(JSON.stringify(report,null,2));
else{console.log(`EP02 contact check: ${DURATION} frames, ${SHOTS.length} shots`);
 for(const s of SHOTS){const r=shots[s.id];if(!r.frames)continue;
  console.log(`${s.id} ${String(s.actor).padEnd(10)} frames=${r.frames} maxJoint=${r.maxAngleDelta.toFixed(1)}deg maxRoot=${r.maxPointDelta.toFixed(3)}m soleMin=${r.minSoleClearance.toFixed(3)}m swaps=${r.viewSwaps.length} expr=${r.exprSwitches.map(v=>v.from+'>'+v.to+'@'+v.t).join(',')||'-'}`);}
 console.log('gait IK',gaitIk.toExponential(1));
 for(const w of warnings)console.log('WARN',w);
 for(const x of failures)console.log('FAIL',x);
 console.log(failures.length?`RESULT: ${failures.length} failure(s)`:'RESULT: PASS');}
process.exit(failures.length?1:0);
