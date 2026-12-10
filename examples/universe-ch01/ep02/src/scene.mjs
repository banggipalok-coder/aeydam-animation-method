import {dialogueV2} from './dialogue.mjs';
import {gait,wakePose,turnPose} from './rig/motion.mjs';
import {renderSecondaryRig,secondaryAt} from './rig/secondary.mjs';
import {clamp,mix,ease} from './world/raster.mjs';
export const FPS=30,DURATION=2250;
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
 // Hook: camera at the empty driver seat; Adam opens the driver door from
 // outside (dynamic door leaf in renderer), leans in, finds nobody.
 S('01',0,4,'car','JALAN KOMPLEKS','06.47',
   [[-0.42,1.38,-0.95],[-0.28,1.33,-0.62],[-0.12,1.29,-0.30]],
   [[2.45,1.02,0.10],[2.45,1.00,0.10],[2.40,0.98,0.12]],'hook',
   {lens:[56,50],move:'driver-seat dolly toward opening door',pace:'push',drift:.006,
    anchor:{x:[.05,.16],y:-.06,weight:.75},
    focus:{from:[0.44,0.92,-0.50],actor:true,rack:[0.8,2.2],amount:.8},
    atmosphere:{intensity:[.7,.9],fog:.18,bloom:.55,vignette:.37}}),
 // Beside hero car: hand on open door, peer inside, coffee on roof.
 S('02',4,8,'neighborhood','JALAN UTAMA ARUNIKA','06.47',
   [[7.9,1.7,11.6],[7.45,1.62,12.3],[7.1,1.56,12.9]],
   [[3.6,1.0,15.6],[3.7,1.0,15.7],[3.8,1.0,15.8]],'carcheck',
   {lens:[50,46],move:'arc push-in beside hero car',pace:'arc',drift:.010,
    anchor:{x:[-.30,-.22],y:-.12,weight:.88},
    focus:{actor:true,to:[2.98,1.6,15.95],rack:[6.2,7.6],amount:.7},
    atmosphere:{intensity:[.65,.78],fog:.18,bloom:.45,vignette:.24}}),
 // Evidence insert: warm coffee (steam), keys hanging at handle, bag.
 S('03',8,11.5,'neighborhood','JALAN UTAMA ARUNIKA','06.47',
   [[6.5,2.15,13.6],[6.15,2.05,14.1],[5.85,1.98,14.6]],
   [[3.45,1.12,16.3],[3.45,1.10,16.3],[3.45,1.08,16.3]],null,
   {insert:'evidence',lens:[48,44],move:'push-in evidence insert',pace:'push',drift:.005,
    anchor:{point:[3.45,1.15,16.3],x:-.05,y:-.18,weight:.8},
    focus:{from:[4.45,0.8,16.24],to:[2.98,1.6,15.95],rack:[9.2,10.8],amount:.8},
    atmosphere:{intensity:[.7,.85],fog:.19,bloom:.5,vignette:.28}}),
 // Reaction: step back from car, scan street both ways.
 S('04',11.5,15,'neighborhood','JALAN UTAMA ARUNIKA','06.48',
   [[6.4,1.85,20.8],[6.05,1.78,20.0],[5.75,1.72,19.3]],
   [[4.7,1.0,17.3],[4.7,1.0,17.3],[4.7,1.0,17.3]],'carreact',
   {lens:[49,46],move:'arc reaction',pace:'arc',drift:.010,
    anchor:{x:[-.24,-.14],y:-.13,weight:.9},
    focus:{actor:true,amount:.7},atmosphere:{intensity:[.68,.8],fog:.18,bloom:.45,vignette:.25}}),
 // Walk west sidewalk past empty shops + halte, calling into a shop.
 S('05',15,19,'neighborhood','JALAN UTAMA ARUNIKA','06.48',
   [[-1.2,1.8,20.8],[-1.6,1.76,17.8],[-2.0,1.74,15.0]],
   [[-5.9,1.0,19.5],[-5.9,1.0,16.8],[-5.9,1.0,14.2]],'shopwalk',
   {lens:[52,49],move:'tracking dolly past shopfronts',pace:'track',drift:.012,
    follow:{weight:.4,lag:.18,lead:[0,0,-.4]},
    anchor:{x:[-.18,-.12],y:-.12,weight:.7},
    focus:{actor:true,amount:.65},atmosphere:{intensity:[.7,.82],fog:.26,bloom:.45,vignette:.25}}),
 // Cross zebra crossing; stopped cars, traffic light cycling.
 S('06',19,24,'neighborhood','PERSIMPANGAN ARUNIKA','06.48',
   [[-1.0,1.95,15.2],[0.4,2.0,14.8],[1.8,2.05,14.4]],
   [[-1.0,1.0,7.0],[0.4,1.0,6.6],[1.8,1.0,6.4]],'crosswalk',
   {lens:[52,49],move:'tracking across zebra crossing',pace:'track',drift:.012,
    follow:{weight:.42,lag:.2,lead:[.45,0,0]},
    anchor:{x:[-.3,-.24],y:-.05,weight:.72},
    focus:{actor:true,to:[5.9,3.3,6.8],rack:[22.4,23.8],amount:.55},
    atmosphere:{intensity:[.75,.88],fog:.29,bloom:.48,vignette:.26}}),
 // Medium under traffic light: it changes colour for nobody.
 S('07',24,28.5,'neighborhood','PERSIMPANGAN ARUNIKA','06.48',
   [[2.6,1.62,13.4],[3.0,1.58,12.7],[3.4,1.55,12.1]],
   [[3.6,1.05,7.8],[3.6,1.05,7.8],[3.6,1.05,7.8]],'traffic',
   {lens:[48,45],move:'slow push-in, light behind',pace:'push',drift:.008,
    anchor:{x:[-.26,-.18],y:-.10,weight:.9},
    focus:{actor:true,amount:.7},atmosphere:{intensity:[.72,.85],fog:.18,bloom:.5,vignette:.27}}),
 // Crane + dolly-out: scale of Arunika revealed, Adam intercut-sized at
 // start of move, dialogue lands before he gets small.
 S('08',28.5,35,'neighborhood','KOTA ARUNIKA','06.49',
   [[2.8,1.8,10.5],[4.2,6.0,17.5],[5.2,11.0,25.5]],
   [[0,1.05,3.0],[0,1.6,-2.0],[0,2.4,-8.0]],'crane',
   {lens:[50,54],move:'crane dolly-out city reveal',pace:'crane',drift:.014,
    anchor:{x:[-.2,-.05],y:[.02,.30],weight:.62},
    focus:{actor:true,amount:.4},atmosphere:{intensity:[.85,1.0],fog:.18,bloom:.5,vignette:.28}}),
 // Phone insert: calling Raka, no answer.
 S('09',35,39,'neighborhood','PERSIMPANGAN ARUNIKA','06.49',
   [[4.5,2.0,12.5],[4.0,1.95,11.8],[3.6,1.9,11.2]],
   [[0,1.2,3.0],[0,1.2,3.0],[0,1.2,3.0]],null,
   {insert:'dial',lens:[50,47],move:'slow push-in behind handset',pace:'push',drift:.006,
    anchor:{point:[0,1.1,3],x:-.05,y:-.05,weight:.4},
    focus:{from:[0,1.2,3],to:[0,1.2,3],amount:.85},
    atmosphere:{intensity:[.7,.85],fog:.18,bloom:.55,vignette:.24}}),
 // Phone to ear, pleading; lowers it, no answer.
 S('10',39,45,'neighborhood','PERSIMPANGAN ARUNIKA','06.49',
   [[-3.4,1.8,8.6],[-2.9,1.74,8.0],[-2.4,1.7,7.5]],
   [[0,1.02,3.0],[0,1.02,3.0],[0,1.02,3.0]],'phonecall',
   {lens:[48,45],move:'arc push-in phone call',pace:'arc',drift:.008,
    anchor:{x:[-.26,-.16],y:-.12,weight:.9},
    focus:{actor:true,amount:.75},atmosphere:{intensity:[.72,.86],fog:.18,bloom:.52,vignette:.29}}),
 // Emergency call insert: 112, still nobody.
 S('11',45,49.5,'neighborhood','PERSIMPANGAN ARUNIKA','06.49',
   [[-4.2,2.1,9.5],[-3.8,2.05,9.0],[-3.4,2.0,8.6]],
   [[0,1.2,3.0],[0,1.2,3.0],[0,1.2,3.0]],null,
   {insert:'emergency',lens:[50,47],move:'slow push-in behind handset',pace:'push',drift:.006,
    anchor:{point:[0,1.1,3],x:.05,y:-.05,weight:.4},
    focus:{from:[0,1.2,3],to:[0,1.2,3],amount:.85},
    atmosphere:{intensity:[.78,.92],fog:.26,bloom:.58,vignette:.34}}),
 // Crane intercut medium-wide: whole intersection empty around him.
 S('12',49.5,55,'neighborhood','KOTA ARUNIKA','06.49',
   [[3.4,2.4,11.0],[4.6,4.8,15.0],[5.4,7.6,19.0]],
   [[0,1.05,3.0],[0,1.3,0.5],[0,1.8,-3.0]],'sekota',
   {lens:[49,53],move:'crane-out empty intersection',pace:'crane',drift:.012,
    anchor:{x:[-.16,-.04],y:[.0,.26],weight:.66},
    focus:{actor:true,amount:.45},atmosphere:{intensity:[.85,1.0],fog:.39,bloom:.52,vignette:.30}}),
 // Walk past halte; phone buzzes in pocket/hand at 57.8, he slows.
 S('13',55,58.5,'neighborhood','JALAN UTAMA ARUNIKA','06.49',
   [[0.4,1.85,13.5],[0.0,1.8,11.2],[-0.4,1.78,9.2]],
   [[-5.9,1.0,12.2],[-5.9,1.0,10.2],[-5.9,1.0,8.6]],'haltewalk',
   {lens:[52,50],move:'tracking past halte',pace:'track',drift:.011,
    follow:{weight:.4,lag:.18,lead:[0,0,-.35]},
    anchor:{x:[-.16,-.10],y:-.12,weight:.7},
    focus:{actor:true,amount:.65},atmosphere:{intensity:[.7,.82],fog:.26,bloom:.48,vignette:.27}}),
 // Buzz reaction: music stops, he stares at phone.
 S('14',58.5,63,'neighborhood','JALAN UTAMA ARUNIKA','06.49',
   [[-2.6,1.78,12.6],[-3.0,1.72,12.0],[-3.4,1.68,11.5]],
   [[-5.9,1.02,8.2],[-5.9,1.02,8.2],[-5.9,1.02,8.2]],'buzz',
   {lens:[48,44],move:'push-in buzz reaction',pace:'anticipate',drift:.005,
    anchor:{x:[-.22,-.12],y:-.12,weight:.92},
    focus:{actor:true,amount:.8},atmosphere:{intensity:[.8,.95],fog:.18,bloom:.6,vignette:.34}}),
 // Close reaction: sender is his own number.
 S('15',63,68,'neighborhood','JALAN UTAMA ARUNIKA','06.49',
   [[-3.55,1.7,11.7],[-3.8,1.66,11.35],[-4.0,1.63,11.05]],
   [[-5.9,1.08,8.2],[-5.9,1.08,8.2],[-5.9,1.08,8.2]],'final',
   {lens:[46,43],move:'slow push-in close reaction',pace:'push',drift:.004,
    anchor:{x:[-.14,-.06],y:-.14,weight:.94},
    focus:{actor:true,amount:.85},atmosphere:{intensity:[.88,1.02],fog:.22,bloom:.65,vignette:.38}}),
 // Cliffhanger phone insert: sender Adam (Saya), message unreadable.
 S('16',68,75,'neighborhood','JALAN UTAMA ARUNIKA','06.49',
   [[-3.2,1.9,12.0],[-3.5,1.86,11.6],[-3.8,1.84,11.3]],
   [[-5.9,1.15,8.2],[-5.9,1.15,8.2],[-5.9,1.15,8.2]],null,
   {insert:'cliff',lens:[50,46],move:'push-in behind handset, hold',pace:'anticipate',drift:.004,
    anchor:{point:[-5.9,1.1,8.2],x:0,y:-.08,weight:.45},
    focus:{from:[-5.9,1.15,8.2],to:[-5.9,1.15,8.2],amount:.9},
    atmosphere:{intensity:[.95,1.1],fog:.18,bloom:.7,vignette:.24}}),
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
  case'hook':return[2.45,0,0.10];
  case'carcheck':return[4.55,0,15.3];
  case'carreact':return[mix(4.55,4.95,smooth(t,11.5,12.6)),0,mix(15.3,17.4,smooth(t,11.5,12.6))];
  case'shopwalk':{const a=smooth(t,15,19);return[-5.9,.14,mix(20.0,13.6,a)];}
  case'crosswalk':{const a=smooth(t,19,24);return[mix(-3.9,3.4,a),0,9.4];}
  case'traffic':return[3.6,0,7.8];
  case'crane':case'phonecall':case'sekota':return[0,0,3.0];
  case'haltewalk':{const a=smooth(t,55,58.5);return[-5.9,.14,mix(12.8,8.4,a)];}
  case'buzz':case'final':return[-5.9,.14,8.2];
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
 switch(s.actor){
 case'hook':return{...base,wind:.7,breath:.6,speechArm:'L',speechAmp:3,
   expression:t<1.5?'confused':t<2.6?'surprised':'worried',
   lookX:K(t,[[0,1.8],[1.2,1.8],[1.7,-2.4],[2.8,-2.4],[3.4,.4],[4,.4]]),
   lookY:K(t,[[0,.8],[1.2,.8],[2.0,-.2],[4,.2]]),
   head:K(t,[[0,4],[1.35,4],[1.9,-6],[3.0,-6],[3.6,1],[4,1]]),
   torso:K(t,[[0,-2.4],[1.9,2.2],[4,.4]]),
   shiftX:K(t,[[0,2.5],[1.9,-2.5],[4,-.5]]),
   shiftY:K(t,[[0,3.2],[1.3,1.6],[2.2,3.4],[4,2.5]]),
   armL:K(t,[[0,36],[1.1,36],[1.9,18],[2.8,12],[4,8]]),handL:'open_palm',
   armR:K(t,[[0,4],[2.0,14],[4,7]]),handR:'open_palm',blink:[1.55,2.65,3.7]};
 case'carcheck':return{...base,speechArm:'L',speechAmp:5,
   expression:t<6.2?'confused':'worried',
   lookX:K(t,[[4,-2.6],[5.4,-2.6],[6.0,2.2],[7.0,2.2],[7.6,-.6],[8,-.6]]),
   lookY:K(t,[[4,.6],[5.4,.2],[6.2,-1.2],[8,-.4]]),
   head:K(t,[[4,-6],[5.55,-6],[6.2,5],[7.2,5],[7.8,-1],[8,-1]]),
   torso:K(t,[[4,2.2],[6.2,-2.0],[8,-.4]]),
   shiftX:K(t,[[4,-2.5],[6.2,2.5],[8,.5]]),
   shiftY:K(t,[[4,2.6],[4.5,1.7],[6.4,3.0],[8,2.4]]),
   armR:K(t,[[4,26],[5.2,30],[6.0,14],[7.2,20],[8,8]]),handR:'open_palm',
   armL:K(t,[[4,2],[6.4,24],[8,10]]),handL:'point',blink:[5.6,7.05,7.8]};
 case'carreact':return{...base,speechArm:'L',speechAmp:6,expression:t<13.4?'confused':'worried',
   lookX:K(t,[[11.5,-2.8],[12.6,-2.8],[13.2,2.7],[14.2,2.7],[14.8,-.5],[15,-.5]]),
   lookY:K(t,[[11.5,-.3],[14.2,-.2],[15,.3]]),
   head:K(t,[[11.5,-6],[12.75,-6],[13.4,6],[14.4,6],[14.9,-1],[15,-1]]),
   torso:K(t,[[11.5,2.0],[13.4,-2.2],[15,-.4]]),
   shiftX:K(t,[[11.5,-3],[13.4,3],[15,0]]),
   shiftY:K(t,[[11.5,3.4],[12.0,2.0],[13.6,2.9],[15,2.4]]),
   armL:K(t,[[11.5,6],[12.4,28],[13.6,18],[14.6,8],[15,5]]),handL:'open_palm',
   armR:K(t,[[11.5,4],[13.2,20],[15,6]]),handR:'open_palm',blink:[12.8,14.05,14.8]};
 case'shopwalk':case'crosswalk':case'haltewalk':return{...base,view:'side',expression:'neutral',wind:2.2,
   head:K(t,[[s.a,1],[s.a+1.6,-2],[s.a+2.8,1],[s.b,0]]),
   torso:K(t,[[s.a,-1.5],[s.a+2,-2.5],[s.b,-1]]),blink:[s.a+1.3,s.a+3.1]};
 case'traffic':return{...base,speechArm:'R',speechAmp:6,expression:t<26.6?'confused':'serious',
   lookX:K(t,[[24,2.4],[25.2,2.4],[25.8,-2.2],[26.8,-2.2],[27.6,.6],[28.5,.6]]),
   lookY:K(t,[[24,-1.6],[25.2,-1.6],[26.0,-.2],[28.5,.2]]),
   head:K(t,[[24,5],[25.35,5],[26.0,-5],[27.0,-5],[27.8,1],[28.5,1]]),
   torso:K(t,[[24,-2.0],[26.0,2.0],[28.5,.3]]),
   shiftX:K(t,[[24,2.5],[26.0,-2.5],[28.5,0]]),
   shiftY:K(t,[[24,2.4],[24.5,1.7],[26.8,3.0],[28.5,2.4]]),
   armR:K(t,[[24,8],[24.8,32],[26.0,20],[27.4,8],[28.5,5]]),handR:'point',
   armL:K(t,[[24,2],[26.6,14],[28.5,5]]),handL:'open_palm',blink:[25.45,27.3,28.1]};
 case'crane':return{...base,speechArm:'L',speechAmp:7,expression:t<31.5?'worried':'serious',wind:2.0,
   lookX:K(t,[[28.5,-2.8],[29.8,-2.8],[30.6,2.7],[32.0,2.7],[33.2,-.8],[35,-.8]]),
   lookY:K(t,[[28.5,-.4],[32.0,-.3],[35,.2]]),
   head:K(t,[[28.5,-6],[29.95,-6],[30.8,6],[32.2,6],[33.4,-2],[35,-2]]),
   torso:K(t,[[28.5,2.2],[30.8,-2.2],[35,-.6]]),
   shiftX:K(t,[[28.5,-3],[30.8,3],[33.4,-1],[35,-1]]),
   shiftY:K(t,[[28.5,2.6],[29.0,1.8],[31.2,3.1],[35,2.5]]),
   armL:K(t,[[28.5,4],[29.6,30],[31.0,22],[32.8,10],[35,6]]),handL:'open_palm',
   armR:K(t,[[28.5,2],[30.4,24],[32.2,14],[35,6]]),handR:'open_palm',blink:[30.0,32.6,34.4]};
 case'phonecall':return{...base,speechArm:'R',speechAmp:5,breath:.6,
   expression:t<42.6?'worried':'sad',
   lookX:K(t,[[39,.8],[40.2,.8],[40.8,-2.4],[42.2,-2.4],[43.2,.5],[45,.5]]),
   lookY:K(t,[[39,1.4],[40.2,1.4],[40.9,-.3],[43.4,1.6],[45,1.2]]),
   head:K(t,[[39,4],[40.35,4],[41.0,-5],[43.5,3],[45,2]]),
   torso:K(t,[[39,-1.4],[41.0,1.8],[45,-.6]]),
   shiftX:K(t,[[39,1.5],[41.0,-2],[45,0]]),
   shiftY:K(t,[[39,2.6],[39.6,1.9],[42.8,3.0],[45,2.5]]),
   phoneArm:[K(t,[[39,34],[40,31],[41,36],[42.6,34],[43.4,24],[44.2,18],[45,15]]),
             K(t,[[39,104],[40,98],[41,108],[42.6,102],[43.4,80],[44.2,64],[45,54]])],
   handL:'hold_phone',handRotL:K(t,[[39,-14],[41,-8],[43.6,-16],[45,-13]]),
   armR:K(t,[[39,4],[40.6,18],[41.8,9],[43.2,22],[45,7]]),handR:'open_palm',
   blink:[40.5,42.7,44.3]};
 case'sekota':return{...base,speechArm:'L',speechAmp:6,expression:t<51.8?'surprised':'worried',wind:2.1,
   lookX:K(t,[[49.5,-2.7],[50.7,-2.7],[51.5,2.7],[52.8,2.7],[53.8,-.6],[55,-.6]]),
   lookY:K(t,[[49.5,-.5],[52.8,-.4],[55,.1]]),
   head:K(t,[[49.5,-6],[50.85,-6],[51.7,6],[53.0,6],[54.0,-1],[55,-1]]),
   torso:K(t,[[49.5,2.0],[51.7,-2.2],[55,-.5]]),
   shiftX:K(t,[[49.5,-3],[51.7,3],[54.0,0],[55,0]]),
   shiftY:K(t,[[49.5,3.2],[50.0,1.9],[52.2,3.0],[55,2.5]]),
   armL:K(t,[[49.5,6],[50.6,32],[52.0,22],[53.8,10],[55,6]]),handL:'open_palm',
   armR:K(t,[[49.5,3],[51.4,26],[53.2,14],[55,6]]),handR:'open_palm',blink:[50.9,53.5,54.6]};
 case'buzz':return{...base,breath:.45,expression:t<60.2?'surprised':'worried',
   lookX:K(t,[[58.5,-2.2],[59.2,-2.2],[59.8,.6],[61.5,.6],[62.4,-1.6],[63,-1.6]]),
   lookY:K(t,[[58.5,-.2],[59.6,1.7],[63,1.5]]),
   head:K(t,[[58.5,-5],[59.35,-5],[60.0,3],[61.8,3],[62.6,-4],[63,-4]]),
   torso:K(t,[[58.5,1.8],[60.0,-1.4],[63,1.2]]),
   shiftX:K(t,[[58.5,-2.5],[60.0,1.5],[63,-1]]),
   shiftY:K(t,[[58.5,3.6],[59.0,2.2],[60.4,3.1],[63,2.6]]),
   phoneArm:[K(t,[[58.5,14],[59.4,24],[60.4,26],[62,24],[63,24]]),
             K(t,[[58.5,46],[59.4,66],[60.4,70],[62,68],[63,68]])],
   handL:'hold_phone',handRotL:-10,
   armR:K(t,[[58.5,4],[59.8,20],[61.2,12],[63,7]]),handR:'open_palm',
   blink:[58.75,60.3,62.2]};
 case'final':return{...base,speechArm:'R',speechAmp:4,breath:.5,
   expression:t<64.6?'surprised':'worried',
   lookX:K(t,[[63,.6],[64.2,.6],[64.9,-2.0],[66.2,-2.0],[67.2,.4],[68,.4]]),
   lookY:K(t,[[63,1.6],[64.4,1.6],[65.2,-.4],[67.4,1.4],[68,1.2]]),
   head:K(t,[[63,3],[64.35,3],[65.1,-5],[66.4,-5],[67.4,2],[68,2]]),
   torso:K(t,[[63,-1.2],[65.1,1.9],[68,-.5]]),
   shiftX:K(t,[[63,1.5],[65.1,-2.2],[68,0]]),
   shiftY:K(t,[[63,2.8],[63.6,2.0],[65.6,3.2],[68,2.6]]),
   phoneArm:[K(t,[[63,24],[64.4,22],[65.4,25],[66.6,23],[68,22]]),
             K(t,[[63,68],[64.4,64],[65.4,71],[66.6,67],[68,65]])],
   handL:'hold_phone',handRotL:-10,
   armR:K(t,[[63,5],[64.6,22],[66.0,13],[68,7]]),handR:'open_palm',
   blink:[63.5,65.3,67.1]};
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
 const gusts={carreact:[13.2],traffic:[26.0],crane:[31.0],sekota:[51.6],buzz:[59.8]}[s.actor]||[];
 for(const g of gusts)w+=1.1*pulse(t,g,.25,1.1);
 return w;}

// Physical contact / gaze metadata (additive; renderer may ignore).
// Surfaces are the actual geometry tops the soles rest on; gaze targets are
// world points the eye-lead keys are aimed at.
const CONTACT={
 hook:{surface:'road beside hero car',surfaceY:0,gaze:[0.44,0.9,-0.5],handTarget:'driver door handle, door swings open 0.9-2.1s'},
 carcheck:{surface:'road',surfaceY:0,gaze:[2.6,1.1,16.5],handTarget:'open door leaf / coffee on roof'},
 carreact:{surface:'road',surfaceY:0,gaze:[-14,1.2,-10]},
 shopwalk:{surface:'sidewalk',surfaceY:.14,gaze:[-10.6,1.4,14]},
 crosswalk:{surface:'road zebra',surfaceY:0,gaze:[5.9,3.3,6.8]},
 traffic:{surface:'road',surfaceY:0,gaze:[5.9,3.3,6.8],handTarget:'point at traffic light'},
 crane:{surface:'intersection road',surfaceY:0,gaze:[0,4,-40]},
 phonecall:{surface:'intersection road',surfaceY:0,gaze:[0,1.15,3],handTarget:'phone in left hand'},
 sekota:{surface:'intersection road',surfaceY:0,gaze:[20,6,-30]},
 haltewalk:{surface:'sidewalk',surfaceY:.14,gaze:[-6.15,1.4,14.5]},
 buzz:{surface:'sidewalk',surfaceY:.14,gaze:[-5.9,1.15,8.2],handTarget:'phone in left hand'},
 final:{surface:'sidewalk',surfaceY:.14,gaze:[-5.9,1.15,8.2],handTarget:'phone in left hand'},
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
 const glow=(s.actor==='buzz'||s.actor==='final')?.5*smooth(t,59.4,60.4):s.actor==='phonecall'?.3:0;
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
