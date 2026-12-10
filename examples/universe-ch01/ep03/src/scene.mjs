import {dialogueV2} from './dialogue.mjs';
import {gait,wakePose,turnPose} from './rig/motion.mjs';
import {renderSecondaryRig,secondaryAt} from './rig/secondary.mjs';
import {clamp,mix,ease} from './world/raster.mjs';
export const FPS=30,DURATION=2100;
export const lines=dialogueV2.lines;
export const lineAt=f=>lines.find(l=>f/30>=l.start&&f/30<l.start+l.duration)||null;

// ---------------------------------------------------------------------------
// EP02 scene / camera / acting (machinery reused from EP01 v3.4).
//
// Preserved exactly: 18 shot boundaries, 75 s / 2250 frames, dialogue and
// viseme timing, actor world anchors and gait paths, canon and reveals.
// Changed: authored Bezier eye/target paths with per-shot speed ramps,
// composition anchors (rule-of-thirds + HUD/subtitle safe area), very subtle
// deterministic micro-drift, lagged follow with lead room, pose-to-pose
// acting with eye-lead, scheduled blinks and phrase accents, plus optional
// focus / atmosphere / camera metadata for the renderer.
//
// Metadata contract (all additive; older renderers may ignore every field):
//   scene.focus      {point, depth, amount}   rack-focus intent, depth in m
//   scene.focusPoint / focusDepth / focusAmount  aliases of the above
//   scene.atmosphere {intensity, fog, bloom, vignette}
//   scene.atmosphereIntensity                 alias
//   scene.camera     {move, pace, velocity, speed, angularSpeed, drift}
//   scene.cameraVelocity                      alias (m/s, world space)
//   scene.composition {anchor, actorScreen, actorHeightPx}  1080x1920 space
//   actor.light      {tint, rim, contactShadow, beam}  tint also on actor.tint
//   shot.lens [from,to] vertical FOV ramp; shot.fov stays the start value.
// ---------------------------------------------------------------------------

const lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const n=Math.hypot(...a)||1e-9;return a.map(x=>x/n)};
const curves=(a,b,c,t)=>lerp(lerp(a,b,t),lerp(b,c,t),t);
const event=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
const smooth=(t,a,b)=>ease((t-a)/(b-a));
// Keyframe track: [[time,value],...] with smootherstep between authored poses
// and held poses outside the range. This is the pose-to-pose acting primitive.
const K=(t,keys)=>{if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++){const[b,y]=keys[i],[a,x]=keys[i-1];if(t<=b)return mix(x,y,ease((t-a)/(b-a)));}return keys.at(-1)[1];};
// Anchor channels accept a number, [from,to] over the shot, or keyframes in
// normalised shot time [[0,v],[0.5,v],[1,v]].
const anchorAt=(v,t)=>typeof v==='number'?v:Array.isArray(v)&&typeof v[0]==='number'?mix(v[0],v[1],ease(t)):K(t,v);
// Cubic-bezier easing (CSS timing-function semantics), solved by bisection.
function bezierEase(x1,y1,x2,y2,t){t=clamp(t);if(t===0||t===1)return t;let lo=0,hi=1,u=t;
 for(let i=0;i<24;i++){u=(lo+hi)/2;const x=3*(1-u)**2*u*x1+3*(1-u)*u*u*x2+u**3;if(x<t)lo=u;else hi=u;}
 return 3*(1-u)**2*u*y1+3*(1-u)*u*u*y2+u**3;}
// Per-shot speed ramps: no shot moves at a constant mechanical rate.
const PACE={
 settle:t=>ease(t),                                   // gentle in/out
 push:t=>bezierEase(.45,.05,.55,.98,t),                 // build, long settle
 arc:t=>bezierEase(.35,.05,.65,.95,t),                // near-even lateral arc
 track:t=>mix(t,ease(t),.38),                         // tracking, soft ends
 crane:t=>bezierEase(.38,.05,.62,.95,t),                  // slow lift, slow arrival
 anticipate:t=>bezierEase(.55,.02,.45,.97,t),             // held beat, then move
 decelerate:t=>bezierEase(.30,.55,.60,.97,t),           // push that dies into a hold
};

// eye/target are quadratic-Bezier control triples in world coordinates.
// anchor: desired screen position of the actor chest (or evidence point) in
// NDC-like units, x/y in [-1,1], y down. Chest y ~ -0.14 keeps the head
// below the HUD title block and the feet above the subtitle panel.
const S=(id,a,b,env,location,time,eye,target,actor,extra={})=>({id,a,b,env,location,time,eye,target,actor,fov:extra.lens?extra.lens[0]:48,...extra});
export const SHOTS=[
 // Hook 0-3.2: full message insert (Bible text readable), street behind.
 S('01',0,3.2,'neighborhood','JALAN UTAMA ARUNIKA','06.49',
   [[-3.1,1.85,12.2],[-3.35,1.82,11.8],[-3.6,1.8,11.45]],
   [[-5.9,1.12,8.2],[-5.9,1.12,8.2],[-5.9,1.12,8.2]],null,
   {insert:'message',lens:[50,46],move:'push-in message insert',pace:'push',drift:.004,
    anchor:{point:[-5.9,1.1,8.2],x:0,y:-.04,weight:.45},
    focus:{from:[-5.9,1.12,8.2],to:[-5.9,1.12,8.2],amount:.9},
    atmosphere:{intensity:[.9,1.02],fog:.18,bloom:.62,vignette:.3}}),
 // Read again: eyes scan lines, micro-reaction, line 1.
 S('02',3.2,7.5,'neighborhood','JALAN UTAMA ARUNIKA','06.49',
   [[-3.15,1.72,11.15],[-3.45,1.68,10.75],[-3.7,1.65,10.4]],
   [[-5.9,1.05,8.2],[-5.9,1.05,8.2],[-5.9,1.05,8.2]],'read',
   {lens:[47,44],move:'slow push-in re-reading',pace:'push',drift:.005,
    anchor:{x:[-.16,-.08],y:-.13,weight:.92},
    focus:{actor:true,amount:.85},atmosphere:{intensity:[.85,.97],fog:.18,bloom:.58,vignette:.33}}),
 // Check sender: insert taps profile, number = own number highlighted.
 S('03',7.5,10.8,'neighborhood','JALAN UTAMA ARUNIKA','06.49',
   [[-3.5,1.82,11.5],[-3.7,1.8,11.15],[-3.9,1.78,10.85]],
   [[-5.9,1.12,8.2],[-5.9,1.12,8.2],[-5.9,1.12,8.2]],null,
   {insert:'check',lens:[50,45],move:'push-in sender check',pace:'anticipate',drift:.004,
    anchor:{point:[-5.9,1.1,8.2],x:0,y:-.04,weight:.45},
    focus:{from:[-5.9,1.12,8.2],to:[-5.9,1.12,8.2],amount:.9},
    atmosphere:{intensity:[.88,1.0],fog:.2,bloom:.6,vignette:.32}}),
 // Reaction line 2: phone -> empty street -> phone.
 S('04',10.8,15,'neighborhood','JALAN UTAMA ARUNIKA','06.50',
   [[-3.0,1.74,10.9],[-3.35,1.7,10.5],[-3.65,1.67,10.15]],
   [[-5.9,1.05,8.2],[-5.9,1.05,8.2],[-5.9,1.05,8.2]],'checkreact',
   {lens:[48,45],move:'arc reaction',pace:'arc',drift:.006,
    anchor:{x:[-.2,-.12],y:-.12,weight:.9},
    focus:{actor:true,to:[-14,1.4,8.2],rack:[13.6,14.4],amount:.7},
    atmosphere:{intensity:[.82,.94],fog:.2,bloom:.56,vignette:.31}}),
 // Typing insert: interactive keyboard, text appears, send at ~19.3.
 S('05',15,19.8,'neighborhood','JALAN UTAMA ARUNIKA','06.50',
   [[-3.45,1.84,11.45],[-3.65,1.82,11.1],[-3.85,1.8,10.8]],
   [[-5.9,1.1,8.2],[-5.9,1.1,8.2],[-5.9,1.1,8.2]],null,
   {insert:'typing',lens:[50,46],move:'push-in typing insert',pace:'push',drift:.004,
    anchor:{point:[-5.9,1.08,8.2],x:0,y:-.03,weight:.45},
    focus:{from:[-5.9,1.1,8.2],to:[-5.9,1.1,8.2],amount:.9},
    atmosphere:{intensity:[.86,.98],fog:.2,bloom:.58,vignette:.31}}),
 // Wait for reply: two-hand phone, glance up at empty street, nothing.
 S('06',19.8,23.6,'neighborhood','JALAN UTAMA ARUNIKA','06.50',
   [[-2.95,1.76,11.0],[-3.3,1.72,10.6],[-3.6,1.69,10.25]],
   [[-5.9,1.04,8.2],[-5.9,1.04,8.2],[-5.9,1.04,8.2]],'wait',
   {lens:[48,45],move:'arc waiting',pace:'arc',drift:.006,
    anchor:{x:[-.18,-.1],y:-.12,weight:.9},
    focus:{actor:true,amount:.8},atmosphere:{intensity:[.84,.95],fog:.22,bloom:.56,vignette:.32}}),
 // Call own number insert: ringback, fail 26.9.
 S('07',23.6,27.6,'neighborhood','JALAN UTAMA ARUNIKA','06.50',
   [[-3.5,1.84,11.5],[-3.72,1.82,11.15],[-3.92,1.8,10.85]],
   [[-5.9,1.12,8.2],[-5.9,1.12,8.2],[-5.9,1.12,8.2]],null,
   {insert:'owncall',lens:[50,46],move:'push-in own-number call',pace:'anticipate',drift:.004,
    anchor:{point:[-5.9,1.1,8.2],x:0,y:-.04,weight:.45},
    focus:{from:[-5.9,1.12,8.2],to:[-5.9,1.12,8.2],amount:.9},
    atmosphere:{intensity:[.88,1.0],fog:.22,bloom:.6,vignette:.34}}),
 // Call-fail reaction line 4, lowers phone, decides to move.
 S('08',27.6,31.2,'neighborhood','JALAN UTAMA ARUNIKA','06.50',
   [[-3.05,1.74,11.05],[-3.4,1.7,10.65],[-3.7,1.67,10.3]],
   [[-5.9,1.05,8.2],[-5.9,1.05,8.2],[-5.9,1.05,8.2]],'callreact',
   {lens:[48,45],move:'push-in call fail',pace:'push',drift:.005,
    anchor:{x:[-.18,-.1],y:-.12,weight:.9},
    focus:{actor:true,amount:.82},atmosphere:{intensity:[.86,.97],fog:.22,bloom:.58,vignette:.33}}),
 // Walk to halte (side gait), tracking.
 S('09',31.2,35.6,'neighborhood','JALAN UTAMA ARUNIKA','06.50',
   [[-1.7,1.85,10.6],[-1.9,1.82,12.6],[-2.1,1.8,14.4]],
   [[-5.9,1.0,9.6],[-5.9,1.0,11.6],[-5.9,1.0,13.2]],'haltewalk2',
   {lens:[52,50],move:'tracking to halte',pace:'track',drift:.01,
    follow:{weight:.42,lag:.18,lead:[0,0,.4]},
    anchor:{x:[-.14,-.08],y:-.1,weight:.72},
    focus:{actor:true,amount:.65},atmosphere:{intensity:[.78,.9],fog:.24,bloom:.5,vignette:.27}}),
 // Halte scan medium: bags on bench behind, line 5.
 S('10',35.6,41.6,'neighborhood','HALTE ARUNIKA','06.50',
   [[-2.35,1.72,17.6],[-2.7,1.68,17.15],[-3.0,1.65,16.8]],
   [[-5.7,1.02,14.3],[-5.7,1.02,14.3],[-5.7,1.02,14.3]],'haltescan',
   {lens:[49,46],move:'arc halte scan',pace:'arc',drift:.007,
    anchor:{x:[-.2,-.12],y:-.11,weight:.9},
    focus:{actor:true,to:[-6.85,.75,14.2],rack:[39.6,40.6],amount:.72},
    atmosphere:{intensity:[.82,.94],fog:.22,bloom:.55,vignette:.3}}),
 // Halte evidence insert: backpack/suitcase/route board/frozen clock.
 S('11',41.6,45.8,'neighborhood','HALTE ARUNIKA','06.51',
   [[-2.75,1.78,11.35],[-3.0,1.72,11.85],[-3.25,1.66,12.35]],
   [[-6.8,.85,14.5],[-6.8,.88,14.45],[-6.8,.9,14.4]],null,
   {insert:'halte',lens:[50,45],move:'push-in halte evidence',pace:'push',drift:.005,
    anchor:{point:[-6.8,.85,14.45],x:-.04,y:-.1,weight:.7},
    focus:{from:[-6.25,.7,15.75],to:[-6.0,2.05,12.2],rack:[43.8,44.8],amount:.8},
    atmosphere:{intensity:[.84,.96],fog:.2,bloom:.57,vignette:.3}}),
 // Shop TV medium: Adam + looping TV behind glass, rack TV->Adam, line 6.
 S('12',45.8,51.2,'neighborhood','TOKO ARUNIKA','06.51',
   [[-1.95,1.74,18.9],[-2.3,1.7,18.45],[-2.6,1.67,18.05]],
   [[-6.2,1.08,15.4],[-6.2,1.08,15.4],[-6.2,1.08,15.4]],'tvwatch',
   {lens:[49,46],move:'arc shop TV',pace:'arc',drift:.006,
    anchor:{x:[-.22,-.14],y:-.11,weight:.88},
    focus:{from:[-7.3,1.5,15.1],actor:true,rack:[46.6,47.6],amount:.78},
    atmosphere:{intensity:[.86,.98],fog:.2,bloom:.6,vignette:.32}}),
 // TV loop insert: broadcast clock 03.17, headline repeats, loop reset 53.9.
 S('13',51.2,55.4,'neighborhood','TOKO ARUNIKA','06.51',
   [[-4.15,1.62,16.9],[-4.3,1.6,16.35],[-4.42,1.58,15.9]],
   [[-7.3,1.5,15.1],[-7.3,1.5,15.1],[-7.3,1.5,15.1]],null,
   {insert:'tvloop',lens:[48,44],move:'push-in TV loop',pace:'push',drift:.004,
    anchor:{point:[-7.3,1.5,15.1],x:0,y:-.06,weight:.6},
    focus:{from:[-7.3,1.5,15.1],to:[-7.3,1.5,15.1],amount:.85},
    atmosphere:{intensity:[.9,1.02],fog:.18,bloom:.66,vignette:.3}}),
 // Slow dolly walk away north, tension builds, music stops ~59.6.
 S('14',55.4,60.2,'neighborhood','JALAN UTAMA ARUNIKA','06.51',
   [[-2.2,1.8,20.6],[-2.45,1.76,22.2],[-2.7,1.73,23.7]],
   [[-5.9,1.02,17.2],[-5.9,1.02,18.6],[-5.9,1.02,19.8]],'dollywalk',
   {lens:[50,46],move:'slow dolly tracking',pace:'track',drift:.008,
    follow:{weight:.45,lag:.22,lead:[0,0,.5]},
    anchor:{x:[-.16,-.1],y:-.1,weight:.75},
    focus:{actor:true,amount:.7},atmosphere:{intensity:[.84,.98],fog:.26,bloom:.58,vignette:.34}}),
 // Voice reaction: stops, eyes widen toward camera/north, head turn.
 S('15',60.2,64.2,'neighborhood','JALAN UTAMA ARUNIKA','06.51',
   [[-3.35,1.68,23.6],[-3.6,1.65,23.25],[-3.82,1.63,22.95]],
   [[-5.9,1.06,19.9],[-5.9,1.06,19.9],[-5.9,1.06,19.9]],'voicereact',
   {lens:[47,43],move:'push-in voice reaction',pace:'anticipate',drift:.004,
    anchor:{x:[-.14,-.07],y:-.13,weight:.92},
    focus:{actor:true,amount:.86},atmosphere:{intensity:[.9,1.04],fog:.24,bloom:.64,vignette:.38}}),
 // Cliffhanger OTS: Adam back foreground, distant silhouette, no face.
 S('16',64.2,70,'neighborhood','JALAN UTAMA ARUNIKA','06.51',
   [[-6.2,1.62,17.25],[-6.28,1.6,17.62],[-6.36,1.58,17.98]],
   [[-1.7,1.3,33],[-1.7,1.3,33],[-1.7,1.3,33]],'ots',
   {lens:[50,47],move:'slow dolly OTS silhouette',pace:'push',drift:.004,
    anchor:{point:[1.2,1.25,33],x:-.3,y:-.28,weight:.55},
    focus:{from:[-5.75,1.3,19.9],to:[1.2,1.25,33],rack:[64.8,66.0],amount:.8},
    atmosphere:{intensity:[.94,1.08],fog:.3,bloom:.68,vignette:.4}}),
];
export const shotAt=f=>SHOTS.find(s=>f/30>=s.a&&f/30<s.b)||SHOTS.at(-1);

// --- speech / visemes (unchanged timing) -----------------------------------
const visemeFor=ch=>'mbp'.includes(ch)?'MBP':'fv'.includes(ch)?'FV':'aeiou'.includes(ch)?ch.toUpperCase():ch==='l'?'L':/[a-z]/.test(ch)?'C':'REST';
function speechCues(l){if(!l)return [{ms:0,viseme:'REST'}];let acc=0;const chars=[...l.text.toLowerCase()],weights=chars.map(c=>/[.!?…]/.test(c)?3.2:c===','?2:c===' '?.75:1),total=weights.reduce((a,b)=>a+b,0),out=[];chars.forEach((c,i)=>{const v=visemeFor(c);if(v!==out.at(-1)?.viseme)out.push({ms:(l.start+acc/total*l.duration)*1000,viseme:v});acc+=weights[i]});out.push({ms:(l.start+l.duration)*1000,viseme:'REST'});return out;}
// Phrase starts inside a line, using the same weights as the viseme cues, so
// gesture accents land on spoken phrases rather than a sine over the line.
function phraseStarts(l){const chars=[...l.text.toLowerCase()],weights=chars.map(c=>/[.!?…]/.test(c)?3.2:c===','?2:c===' '?.75:1),total=weights.reduce((a,b)=>a+b,0),out=[l.start];let acc=0;
 chars.forEach((c,i)=>{acc+=weights[i];if(/[.!?…,]/.test(c)&&i<chars.length-1)out.push(l.start+acc/total*l.duration);});return out;}
// Gesture accent: fast attack, slower decay. Not periodic.
const pulse=(t,c,attack=.07,decay=.42)=>t<c?0:ease((t-c)/attack)*(1-ease((t-c-attack)/decay));
// Blink: fast close, slower open, only at authored centres (gaze shifts,
// phrase ends, recoils) instead of a uniform loop.
const blinkAt=(t,centers)=>Math.max(0,...centers.map(c=>{const d=t-c;return .95*(d<0?Math.max(0,1+d/.045):Math.max(0,1-d/.085));}));

// --- actor world anchors (identical paths to baseline) ----------------------
function actorPointAt(s,t){const q=clamp((t-s.a)/(s.b-s.a));
 switch(s.actor){
  case'read':case'checkreact':case'wait':case'callreact':return[-5.9,.14,8.2];
  case'haltewalk2':{const a=smooth(t,31.2,35.6);return[-5.9,.14,mix(8.2,13.3,a)];}
  case'haltescan':return[-5.55,.14,14.1];
  case'tvwatch':return[-5.65,.14,15.9];
  case'dollywalk':{const a=smooth(t,55.4,60.2);return[-5.9,.14,mix(16.6,19.9,a)];}
  case'voicereact':case'ots':return[-5.9,.14,19.9];
  default:return null;
 }}
function actorSpeedAt(s,t){const p0=actorPointAt(s,Math.max(s.a,t-1/30)),p1=actorPointAt(s,Math.min(s.b,t+1/30));
 return p0&&p1?Math.hypot(p1[0]-p0[0],p1[2]-p0[2])/(Math.min(s.b,t+1/30)-Math.max(s.a,t-1/30)||1):0;}

// --- authored acting beats ---------------------------------------------------
// Each beat returns pose channels at absolute time t. Look keys lead head
// keys by ~0.15 s (eye-lead); torso counter-rotates against the head;
// shiftX is weight transfer between held poses, shiftY is settle/breath.
function beatChannels(s,t){
 const base={view:'front',expression:'worried',head:0,torso:0,shiftX:0,shiftY:2.2,
   lookX:0,lookY:0,armL:0,armR:0,handL:null,handR:null,handRotL:-12,handRotR:12,
   blink:[],wind:1.6,breath:1,speechArm:null,speechAmp:6};
 const phone=(a,b)=>[K(t,a),K(t,b)];
 switch(s.actor){
 case'read':return{...base,breath:.45,speechArm:'R',speechAmp:3,
   expression:t<4.6?'surprised':'worried',
   lookX:K(t,[[3.2,-1.4],[3.9,-1.4],[4.15,1.2],[4.7,1.2],[4.95,-1.2],[5.6,-1.2],[5.85,.8],[6.6,.8],[7.0,-.4],[7.5,-.4]]),
   lookY:K(t,[[3.2,1.7],[5.8,1.8],[6.4,.6],[7.0,1.6],[7.5,1.5]]),
   head:K(t,[[3.2,2.5],[4.0,2.5],[4.3,-2.5],[5.2,-2.5],[5.9,2],[7.5,1.5]]),
   torso:K(t,[[3.2,-1.2],[4.6,1.2],[7.5,-.4]]),
   shiftX:K(t,[[3.2,1.5],[4.8,-1.8],[7.5,0]]),
   shiftY:K(t,[[3.2,3.4],[3.7,2.1],[5.4,3.1],[7.5,2.6]]),
   phoneArm:phone([[3.2,25],[4.2,27],[5.6,26],[7.5,25]],[[3.2,72],[4.2,76],[5.6,74],[7.5,72]]),
   handL:'hold_phone',handRotL:-10,
   armR:K(t,[[3.2,6],[4.4,16],[5.6,10],[7.5,6]]),handR:'open_palm',
   blink:[3.55,4.85,6.15,7.25]};
 case'checkreact':return{...base,breath:.5,speechArm:'R',speechAmp:5,
   expression:t<12.4?'confused':'worried',
   lookX:K(t,[[10.8,.5],[11.8,.5],[12.4,-2.5],[13.4,-2.5],[14.0,.6],[15,.6]]),
   lookY:K(t,[[10.8,1.6],[12.2,1.4],[12.8,-.3],[13.8,-.2],[14.4,1.5],[15,1.4]]),
   head:K(t,[[10.8,2],[12.1,2],[12.7,-5],[13.8,-5],[14.5,2],[15,2]]),
   torso:K(t,[[10.8,-1],[12.7,1.9],[15,-.5]]),
   shiftX:K(t,[[10.8,1.6],[12.9,-2.4],[15,0]]),
   shiftY:K(t,[[10.8,2.8],[11.3,2.0],[13.2,3.1],[15,2.6]]),
   phoneArm:phone([[10.8,25],[12,24],[13.6,26],[15,25]],[[10.8,71],[12,69],[13.6,73],[15,72]]),
   handL:'hold_phone',handRotL:-10,
   armR:K(t,[[10.8,5],[11.9,24],[13.0,15],[14.2,22],[15,8]]),handR:'open_palm',
   blink:[11.35,12.55,13.95,14.7]};
 case'wait':return{...base,breath:.55,speechArm:null,
   expression:t<21.4?'worried':'sad',
   lookX:K(t,[[19.8,.3],[20.7,.3],[21.2,-2.4],[22.2,-2.4],[22.8,.5],[23.6,.5]]),
   lookY:K(t,[[19.8,1.7],[20.9,1.6],[21.5,-.4],[22.4,-.3],[23.0,1.6],[23.6,1.5]]),
   head:K(t,[[19.8,2],[21.0,2],[21.6,-4.5],[22.6,-4.5],[23.2,2],[23.6,2]]),
   torso:K(t,[[19.8,-.8],[21.6,1.6],[23.6,-.4]]),
   shiftX:K(t,[[19.8,1.2],[21.8,-1.8],[23.6,0]]),
   shiftY:K(t,[[19.8,2.7],[20.3,2.0],[22.0,3.0],[23.6,2.6]]),
   phoneArm:phone([[19.8,26],[20.8,25],[22.2,27],[23.6,26]],[[19.8,74],[20.8,72],[22.2,75],[23.6,74]]),
   handL:'hold_phone',handRotL:-10,
   armR:K(t,[[19.8,-22],[20.8,-20],[22.2,-24],[23.6,-22]]),armRLower:K(t,[[19.8,-66],[20.8,-62],[22.2,-68],[23.6,-66]]),
   handR:'hold_phone',handRotR:14,
   blink:[20.25,21.35,22.65,23.35]};
 case'callreact':return{...base,breath:.5,speechArm:'R',speechAmp:4,
   expression:t<29.2?'worried':'sad',
   lookX:K(t,[[27.6,.6],[28.8,.6],[29.4,-2.2],[30.3,-2.2],[30.9,.4],[31.2,.4]]),
   lookY:K(t,[[27.6,1.6],[29.0,1.5],[29.7,-.2],[30.6,1.2],[31.2,1.0]]),
   head:K(t,[[27.6,2.5],[29.0,2.5],[29.7,-4.5],[30.7,1.5],[31.2,1.5]]),
   torso:K(t,[[27.6,-1],[29.7,1.7],[31.2,-.4]]),
   shiftX:K(t,[[27.6,1.5],[29.8,-2],[31.2,0]]),
   shiftY:K(t,[[27.6,3.2],[28.1,2.1],[29.9,3.1],[31.2,2.6]]),
   phoneArm:phone([[27.6,26],[28.8,25],[30.0,20],[31.2,16]],[[27.6,74],[28.8,72],[30.0,60],[31.2,50]]),
   handL:'hold_phone',handRotL:-10,
   armR:K(t,[[27.6,5],[28.9,20],[30.1,12],[31.2,7]]),handR:'open_palm',
   blink:[28.05,29.55,30.75]};
 case'haltewalk2':case'dollywalk':return{...base,view:'side',expression:'neutral',wind:2.2,
   head:K(t,[[s.a,1],[s.a+1.6,-2],[s.a+2.8,1],[s.b,0]]),
   torso:K(t,[[s.a,-1.5],[s.a+2,-2.5],[s.b,-1]]),blink:[s.a+1.3,s.a+3.1]};
 case'haltescan':return{...base,breath:.7,speechArm:'R',speechAmp:6,
   expression:t<38.6?'confused':'worried',
   lookX:K(t,[[35.6,-2.6],[36.8,-2.6],[37.4,2.4],[38.8,2.4],[39.5,-1.8],[40.6,-1.8],[41.2,.5],[41.6,.5]]),
   lookY:K(t,[[35.6,.8],[37.2,.5],[38.2,-.4],[39.8,1.0],[41.6,.4]]),
   head:K(t,[[35.6,-5.5],[36.9,-5.5],[37.6,5],[39.0,5],[39.7,-4],[40.8,-4],[41.6,0]]),
   torso:K(t,[[35.6,2.0],[37.6,-2.0],[39.7,1.6],[41.6,0]]),
   shiftX:K(t,[[35.6,-2.8],[37.8,2.6],[39.9,-2.2],[41.6,0]]),
   shiftY:K(t,[[35.6,3.2],[36.1,2.0],[38.0,3.0],[41.6,2.5]]),
   phoneArm:phone([[35.6,17],[37.4,15],[39.6,18],[41.6,16]],[[35.6,54],[37.4,50],[39.6,56],[41.6,52]]),
   handL:'hold_phone',handRotL:-12,
   armR:K(t,[[35.6,6],[36.9,30],[38.3,20],[39.9,28],[41.6,9]]),handR:'point',
   blink:[36.15,37.55,39.25,40.85]};
 case'tvwatch':return{...base,breath:.6,speechArm:'R',speechAmp:5,
   expression:t<48.4?'confused':'worried',
   lookX:K(t,[[45.8,-2.4],[47.0,-2.4],[47.7,1.8],[49.0,1.8],[49.8,-1.6],[51.2,-1.2]]),
   lookY:K(t,[[45.8,.2],[47.4,.1],[48.2,.9],[49.6,.4],[51.2,.6]]),
   head:K(t,[[45.8,-5],[47.2,-5],[47.9,3.5],[49.2,3.5],[50.0,-3.5],[51.2,-3]]),
   torso:K(t,[[45.8,1.8],[47.9,-1.5],[50.0,1.3],[51.2,.8]]),
   shiftX:K(t,[[45.8,-2.4],[48.0,2.0],[50.2,-1.6],[51.2,-1]]),
   shiftY:K(t,[[45.8,2.9],[46.3,2.0],[48.4,3.0],[51.2,2.6]]),
   phoneArm:phone([[45.8,16],[47.6,15],[49.6,17],[51.2,16]],[[45.8,52],[47.6,50],[49.6,54],[51.2,52]]),
   handL:'hold_phone',handRotL:-12,
   armR:K(t,[[45.8,5],[47.2,26],[48.6,16],[50.0,22],[51.2,8]]),handR:'point',
   blink:[46.35,47.85,49.55,50.85]};
 case'voicereact':return{...base,breath:.35,
   expression:t<61.25?'worried':'surprised',
   lookX:K(t,[[60.2,-1.2],[61.15,-1.2],[61.35,1.6],[62.4,1.6],[63.0,.4],[64.2,.4]]),
   lookY:K(t,[[60.2,.5],[61.15,.4],[61.4,-.6],[64.2,-.3]]),
   head:K(t,[[60.2,-3],[61.2,-3],[61.55,4.5],[62.8,4.5],[63.6,1.5],[64.2,1.5]]),
   torso:K(t,[[60.2,1.2],[61.55,-1.8],[64.2,-.5]]),
   shiftX:K(t,[[60.2,-1.8],[61.7,2.2],[64.2,.5]]),
   shiftY:K(t,[[60.2,2.6],[60.7,2.0],[61.35,3.8],[62.2,3.0],[64.2,2.7]]),
   phoneArm:phone([[60.2,16],[61.3,15],[62.4,17],[64.2,16]],[[60.2,52],[61.3,50],[62.4,54],[64.2,52]]),
   handL:'hold_phone',handRotL:-12,
   armR:K(t,[[60.2,5],[61.4,18],[62.6,11],[64.2,7]]),handR:'open_palm',
   blink:[60.65,62.05,63.45]};
 case'ots':return{...base,view:'back',expression:'neutral',breath:.4,wind:1.9,
   head:K(t,[[64.2,3],[65.2,1],[66.4,0],[70,0]]),
   torso:K(t,[[64.2,-1],[66.4,0],[70,0]]),
   shiftX:K(t,[[64.2,1.2],[66.4,0],[70,0]]),
   shiftY:K(t,[[64.2,3.0],[65.0,2.3],[67.0,2.9],[70,2.6]]),
   armL:K(t,[[64.2,10],[66,8],[70,8]]),armR:K(t,[[64.2,8],[66,7],[70,7]]),
   blink:[]};
 default:return base;
 }}
// Head/torso history for secondary hair/coat lag: the real authored motion,
// not a sine proxy.
function headTorsoAt(s,f){const t=clamp(f/30,s.a,s.b-.001),ch=beatChannels(s,t);
 if(ch.view==='side'){const d=actorPointAt(s,t),d0=actorPointAt(s,s.a);
   const dist=Math.hypot(d[0]-d0[0],d[2]-d0[2]);
   const run=s.actor==='run',local=dist*790/(1.70*(run?7.7:3.7));
   const g=gait(local,run).pose;return[(g.angles.head||0)+ch.head,(g.angles['upper-body']||0)+ch.torso];}
 if(ch.view==='wake'){const p=wakePose(t).pose;
   return[p.angles.head||0,p.angles['upper-body']||0];}
 if(ch.view==='turn'){const u=clamp((t-ch.turn[0])/(ch.turn[1]-ch.turn[0]));
   return[-3*Math.sin(Math.PI*u),0];}
 return[ch.head,ch.torso];}
function windAt(s,t,ch){let w=ch.wind;
 if(s.actor==='run')w=1.2+actorSpeedAt(s,t)*2.6;
 // Deterministic gusts at authored moments, decaying like real air movement.
 const gusts={checkreact:[12.7],haltescan:[37.6],voicereact:[61.5],ots:[65.5]}[s.actor]||[];
 for(const g of gusts)w+=1.1*pulse(t,g,.25,1.1);
 return w;}

// Physical contact / gaze metadata (additive; renderer may ignore).
// Surfaces are the actual geometry tops the soles rest on; gaze targets are
// world points the eye-lead keys are aimed at.
const CONTACT={
 read:{surface:'sidewalk',surfaceY:.14,gaze:[-5.9,1.15,8.2],handTarget:'phone in left hand, reading'},
 checkreact:{surface:'sidewalk',surfaceY:.14,gaze:[-14,1.4,8.2],handTarget:'phone in left hand'},
 wait:{surface:'sidewalk',surfaceY:.14,gaze:[-5.9,1.15,8.2],handTarget:'phone in both hands (typing grip)'},
 callreact:{surface:'sidewalk',surfaceY:.14,gaze:[-5.9,1.15,8.2],handTarget:'phone in left hand, lowered after fail'},
 haltewalk2:{surface:'sidewalk',surfaceY:.14,gaze:[-6.85,1.2,14.5]},
 haltescan:{surface:'sidewalk',surfaceY:.14,gaze:[-6.85,.75,14.2],handTarget:'phone in left hand, point at bags'},
 tvwatch:{surface:'sidewalk',surfaceY:.14,gaze:[-7.3,1.5,15.1],handTarget:'phone in left hand, point at TV'},
 dollywalk:{surface:'sidewalk',surfaceY:.14,gaze:[1.2,1.3,33]},
 voicereact:{surface:'sidewalk',surfaceY:.14,gaze:[1.2,1.3,33],handTarget:'phone in left hand'},
 ots:{surface:'sidewalk',surfaceY:.14,gaze:[1.2,1.25,33],handTarget:'back view OTS, phone lowered'},
};
function actorAt(s,f){if(!s.actor)return null;const t=f/30,ch=beatChannels(s,t);
 const point=actorPointAt(s,t),line=lineAt(f),talk=line?.speaker==='Adam';
 let pose,height=1.70,contact=null,wardrobe={outfit:'lab-coat',state:'worn; same outfit all morning (hook is later)'};
 if(ch.view==='wake'){
   const w=wakePose(t);height=w.height;contact=w.contact;wardrobe=w.wardrobe;
   pose={...w.pose,character:'Adam',prefix:'adam',frame:f,fps:30,expression:'neutral'};
 }else if(ch.view==='side'||ch.view==='turn'){
   const d0=actorPointAt(s,s.a);
   const dist=s.actor==='run'
     ?(point[2]<10.2?Math.hypot(point[0]-6.5,point[2]-6.5):Math.hypot(2.05,3.7)+(point[0]-8.55))
     :Math.hypot(point[0]-d0[0],point[2]-d0[2]);
   const run=s.actor==='run';
   // Wide continues the exit stride phase across the cut (2.44 m travelled).
   const local=dist*790/(1.70*(run?7.7:3.7));
   const g=gait(local,run);
   if(ch.view==='turn'){
     const u=clamp((t-ch.turn[0])/(ch.turn[1]-ch.turn[0]));
     pose={...turnPose(u,g.pose,g.feet),character:'Adam',prefix:'adam',frame:f,fps:30};
     contact={...(CONTACT[s.actor]||{}),phase:'turn to camera, feet shuffle to plant',
       feet:Object.fromEntries(Object.entries(g.feet).map(([k,v])=>[k,{plant:v.on,worldSvg:v.world}]))};
   }else{
     pose={...g.pose,character:'Adam',prefix:'adam',frame:f,fps:30};
     pose.angles.head=(pose.angles.head||0)+ch.head;
     pose.angles['upper-body']=(pose.angles['upper-body']||0)+ch.torso;
     pose.blink=blinkAt(t,ch.blink);
     pose.look=[run?2.4:1.8,ch.head>0?0.6:0];
     contact={...(CONTACT[s.actor]||{}),
       feet:Object.fromEntries(Object.entries(g.feet).map(([k,v])=>[k,
         {plant:v.on,soleSvgY:v.actual[1]+51,ikError:v.error}]))};
   }
 }else if(ch.view==='back'){
   pose={character:'Adam',prefix:'adam',view:'back',frame:f,fps:30,expression:'neutral',
     blink:0,look:[0,0],shift:[ch.shiftX,ch.shiftY],
     angles:{head:ch.head,'upper-body':ch.torso,'arm-L-upper':-ch.armL,'arm-L-lower':-1.18*ch.armL,
             'arm-R-upper':ch.armR,'arm-R-lower':1.18*ch.armR},hands:{},foreground:[],speech:false};
 }else{
   // Phrase accents: designated arm leads, head nods, torso counter-moves,
   // weight settles. The non-designated arm stays in its authored pose.
   let accent=0;if(talk&&ch.speechArm)for(const c of phraseStarts(line))accent=Math.max(accent,pulse(t,c+.04));
   const breathPhase=2*Math.PI*(t/3.9)+s.a;
   const breath=ch.breath*(talk?.45:1);
   const armL=ch.armL+(ch.speechArm==='L'?ch.speechAmp*accent:0);
   const armR=ch.armR+(ch.speechArm==='R'?ch.speechAmp*accent:0);
   const angles={
     head:ch.head-1.1*accent,
     'upper-body':ch.torso+.5*accent+.35*breath*Math.sin(breathPhase),
     'arm-L-upper':ch.phoneArm?ch.phoneArm[0]-2*accent:-armL,
     'arm-L-lower':ch.phoneArm?ch.phoneArm[1]-3*accent:-1.18*armL,
     'arm-R-upper':ch.armRLower!==undefined?armR:armR,
     'arm-R-lower':ch.armRLower!==undefined?ch.armRLower:1.18*armR,
   };
   const hands={},foreground=[];
   if(ch.handL&&(ch.phoneArm||armL>6)){hands.L={pose:ch.handL,rotation:ch.handRotL-4*pulse(t,(line?.start||t)+.1)};foreground.push('L');}
   if(ch.handR&&(Math.abs(armR)>6||(ch.armRLower!==undefined&&Math.abs(ch.armRLower)>25))){hands.R={pose:ch.handR,rotation:ch.handRotR+4*accent};foreground.push('R');}
   const blinkCenters=[...ch.blink];
   if(talk)for(const c of phraseStarts(line).slice(1))blinkCenters.push(c-.06);
   pose={character:'Adam',prefix:'adam',view:'front',frame:f,fps:30,
     expression:ch.expression,plantFeet:true,
     blink:blinkAt(t,blinkCenters),
     look:[clamp(ch.lookX,-3,3),clamp(ch.lookY,-2,2)],
     shift:[ch.shiftX+(ch.speechArm==='L'?1.2:-1.2)*accent,
            Math.max(.4,ch.shiftY+.7*accent+.45*breath*(.5-.5*Math.cos(breathPhase)))],
     angles,hands,foreground,speech:talk,speechCues:speechCues(talk?line:null)};
 }
 if(!contact)contact={...(CONTACT[s.actor]||{}),feet:{L:{plant:true},R:{plant:true}},
   hands:pose.hands||{}};
 const wind=windAt(s,t,ch);
 const motion=secondaryAt(f,{
   headDriver:j=>headTorsoAt(s,j)[0],
   bodyDriver:j=>headTorsoAt(s,j)[1],
   windDriver:j=>windAt(s,clamp(j/30,s.a,s.b),beatChannels(s,clamp(j/30,s.a,s.b-.001)))});
 // Light integration: subtle per-environment tint (used by the existing
 // rasteriser) plus rim/contact/beam intent for newer renderers.
 const outdoor=s.env==='neighborhood';
 const glow=['read','checkreact','wait','callreact'].includes(s.actor)?.45:0;
 const tint=outdoor?[1.04,1.01,.96]:[1.02-glow*.03,1.0+glow*.02,.97+glow*.05];
 const light={tint,rim:outdoor?.55:.4,contactShadow:outdoor?.8:.65,
   beam:s.env==='bedroom'||s.env==='living'?.5:0};
 return{point,height,pose,motion,flip:false,tint,light,wind,contact,wardrobe};
}

// --- camera ------------------------------------------------------------------
function cameraAt(s,f){
 const tSec=f/30,t=clamp((tSec-s.a)/(s.b-s.a)),u=(PACE[s.pace]||PACE.settle)(t);
 let eye=curves(...s.eye,u),target=curves(...s.target,u);
 const fov=mix(s.lens[0],s.lens[1],mix(t,ease(t),.5));
 // Lagged follow with lead room: the camera reacts to the actor instead of
 // locking to him, and keeps space in the direction of travel.
 if(s.follow&&s.actor){
   const lagPoint=actorPointAt(s,Math.max(s.a,tSec-s.follow.lag));
   const goal=[lagPoint[0]+s.follow.lead[0],lagPoint[1]+.98+s.follow.lead[1],lagPoint[2]+s.follow.lead[2]];
   target=lerp(target,goal,s.follow.weight*ease((tSec-s.a)/.35));
 }
 // Composition anchor: rotate the view direction so the actor chest (or
 // evidence point) sits at the authored screen position. Rotating the
 // direction (not shifting the target point) stays stable for far targets.
 let anchorXY=null;
 if(s.anchor){
   const chest=s.anchor.point||(()=>{const p=actorPointAt(s,tSec);return[p[0],p[1]+anchorAt(s.anchor.h??1.05,t),p[2]];})();
   anchorXY=[anchorAt(s.anchor.x,t),anchorAt(s.anchor.y,t)];
   const fwd=unit(sub(target,eye)),right=unit(cross(fwd,[0,1,0])),up=cross(right,fwd);
   const v=sub(chest,eye),depth=Math.max(.1,dot(v,fwd));
   const tanV=Math.tan(fov*Math.PI/360),tanH=tanV*1080/1920;
   const cur=[dot(v,right)/(depth*tanH),-dot(v,up)/(depth*tanV)];
   const yaw=-Math.atan((anchorXY[0]-cur[0])*tanH)*s.anchor.weight;
   const pitch=Math.atan((anchorXY[1]-cur[1])*tanV)*s.anchor.weight;
   const dist=Math.hypot(...sub(target,eye));
   const dir=unit([
     fwd[0]+right[0]*Math.tan(yaw)+up[0]*Math.tan(pitch),
     fwd[1]+right[1]*Math.tan(yaw)+up[1]*Math.tan(pitch),
     fwd[2]+right[2]*Math.tan(yaw)+up[2]*Math.tan(pitch)]);
   target=eye.map((e,i)=>e+dir[i]*dist);
 }
 // Deterministic micro-drift: two incommensurate low frequencies per axis,
 // envelope zero at the cuts, amplitude scaled by subject distance so the
 // angular movement stays ~0.1-0.25 degrees. Target drifts in counterphase
 // at 35% for a breathing parallax, never a visible sway.
 const dist=Math.hypot(...sub(target,eye));
 const amp=(s.drift??.01)*clamp(dist/4,.45,1.6)*Math.sin(Math.PI*t)**.8;
 const seed=SHOTS.indexOf(s)*1.37+1,local=tSec-s.a;
 const dx=amp*(.62*Math.sin(2*Math.PI*.11*local+seed)+.38*Math.sin(2*Math.PI*.23*local+seed*2.1));
 const dy=amp*(.62*Math.sin(2*Math.PI*.09*local+seed*1.7)+.38*Math.sin(2*Math.PI*.19*local+seed*.6));
 const fwd=unit(sub(target,eye)),right=unit(cross(fwd,[0,1,0])),up=cross(right,fwd);
 eye=eye.map((e,i)=>e+right[i]*dx+up[i]*dy);
 target=target.map((e,i)=>e-right[i]*dx*.35-up[i]*dy*.35);
 return{eye,target,fov,t,anchorXY,drift:[dx,dy]};
}
function focusAt(s,f,eye,target,actor){
 const spec=s.focus||{actor:true,amount:.7};
 const chest=actor?[actor.point[0],actor.point[1]+1.05,actor.point[2]]:null;
 const from=spec.from||chest||target,to=spec.actor?chest:(spec.to||from);
 let r=0;
 if(spec.rack)r=smooth(f/30,spec.rack[0],spec.rack[1]);
 else if(spec.from&&spec.to)r=ease(clamp((f/30-s.a)/(s.b-s.a)));
 const point=lerp(from,to,r);
 const fwd=unit(sub(target,eye));
 const depth=Math.max(.1,dot(sub(point,eye),fwd));
 return{point,depth,amount:spec.amount??.7};
}
export function sceneAt(raw){
 const f=clamp(Math.floor(raw),0,DURATION-1),s=shotAt(f);
 const cam=cameraAt(s,f),actor=actorAt(s,f);
 // Camera velocity from the same pure camera function (next frame, or
 // previous at the shot tail so a cut never reports a velocity spike).
 const fNext=f+1<DURATION&&shotAt(f+1)===s?f+1:f;
 const camNext=cameraAt(s,fNext===f?Math.max(Math.round(s.a*30),f-1):fNext);
 const dt=(fNext===f?-1:1)/30;
 const velocity=cam.eye.map((e,i)=>(camNext.eye[i]-e)/dt);
 const speed=Math.hypot(...velocity);
 const dirA=unit(sub(cam.target,cam.eye)),dirB=unit(sub(camNext.target,camNext.eye));
 const angularSpeed=Math.acos(clamp(dot(dirA,dirB),-1,1))/Math.abs(dt)*180/Math.PI;
 const focus=focusAt(s,f,cam.eye,cam.target,actor);
 const atmo=s.atmosphere||{intensity:[.6,.6]};
 const intensity=mix(atmo.intensity[0],atmo.intensity[1],ease(cam.t));
 const atmosphere={intensity,fog:atmo.fog??.3,bloom:atmo.bloom??.45,vignette:atmo.vignette??.35};
 // Actor screen position in 1080x1920 space for QC / safe-area checks.
 let composition={anchor:cam.anchorXY,actorScreen:null,actorHeightPx:null};
 if(actor){
   const fwd=unit(sub(cam.target,cam.eye)),right=unit(cross(fwd,[0,1,0])),up=cross(right,fwd);
   const focal=960/Math.tan(cam.fov*Math.PI/360);
   const proj=p=>{const v=sub(p,cam.eye),z=Math.max(.01,dot(v,fwd));
     return[540+focal*dot(v,right)/z,960-focal*dot(v,up)/z,z];};
   const feet=proj(actor.point),top=proj([actor.point[0],actor.point[1]+actor.height,actor.point[2]]);
   composition={anchor:cam.anchorXY,actorScreen:[feet[0],top[1],feet[1]],actorHeightPx:feet[1]-top[1]};
 }
 return{f,s,t:cam.t,eye:cam.eye,target:cam.target,fov:cam.fov,actor,line:lineAt(f),
   focus,focusPoint:focus.point,focusDepth:focus.depth,focusAmount:focus.amount,
   atmosphere,atmosphereIntensity:intensity,
   camera:{move:s.move,pace:s.pace,velocity,speed,angularSpeed,drift:cam.drift},
   cameraVelocity:velocity,composition,audioCue:s.audioCue||null};
}
export function actorSvg(actor){return renderSecondaryRig(actor.pose,actor.motion).svg;}
