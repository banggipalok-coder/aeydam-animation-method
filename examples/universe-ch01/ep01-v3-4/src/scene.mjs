import {dialogueV2} from './dialogue.mjs';
import {gait,wakePose,turnPose} from './rig/motion.mjs';
import {renderSecondaryRig,secondaryAt} from './rig/secondary.mjs';
import {clamp,mix,ease} from './world/raster.mjs';
export const FPS=30,DURATION=2250;
export const lines=dialogueV2.lines;
export const lineAt=f=>lines.find(l=>f/30>=l.start&&f/30<l.start+l.duration)||null;

// ---------------------------------------------------------------------------
// EP01 v3.3 scene / camera / acting revision.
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
 // Hook (QC r3): same dolly-out crane arc, eye path scaled ~7% closer to
 // Adam so he reads bigger at frame 60 (~880 px, head below the HUD pill,
 // feet above the subtitle) without cropping title or subtitle.
 S('01A',0,2.65,'neighborhood','KOMPLEKS ARUNIKA','06.42',
   [[4.23,1.58,8.65],[3.63,1.78,9.26],[2.98,1.99,9.77]],
   [[2.65,1.05,5.34],[2.65,1.02,5.34],[2.65,1.00,5.34]],'hook',
   {lens:[47,45],move:'dolly-out crane arc',pace:'crane',drift:.012,
    anchor:{x:[-.30,-.34],y:-.15,weight:.92},
    focus:{actor:true,amount:.65},atmosphere:{intensity:[.55,.70],fog:.35,bloom:.4,vignette:.3}}),
 // Empty-street evidence (QC r3): low eye on the south side, target raised
 // and anchor dropped to the lower third so the camera tilts up: towers,
 // houses and lamps fill the upper frame, the red car sits lower-left and
 // the road becomes a diagonal leading line to the horizon instead of a
 // ~45% foreground wash; only a detailed road strip remains under the
 // subtitle. Slow crane east keeps parallax against the car.
 // Rack focus car -> far street.
 S('01B',2.65,5,'neighborhood','KOMPLEKS ARUNIKA','06.42',
   [[2.00,1.32,13.10],[3.00,1.58,12.90],[4.00,1.92,12.65]],
   [[22,3.50,9.80],[24,3.70,9.90],[26,3.90,10.00]],null,
   {lens:[52,49],move:'low tilt-up crane reveal',pace:'crane',drift:.016,
    anchor:{point:[11.4,.8,8.65],x:[-.30,-.24],y:[.40,.34],weight:.78},
    focus:{from:[11.4,.8,8.65],to:[30,1.0,10.6],rack:[3.4,4.8],amount:.35},
    atmosphere:{intensity:[.70,.85],fog:.55,bloom:.45,vignette:.32}}),
 // Reaction dialogue: slow lateral arc east->west, slight lens push-in;
 // Adam drifts from left third toward centre as the question lands.
 S('02',5,11,'neighborhood','KOMPLEKS ARUNIKA','06.42',
   [[4.15,1.78,9.55],[3.15,1.72,10.05],[2.05,1.80,9.75]],
   [[2.65,1.02,5.34],[2.65,1.00,5.34],[2.65,1.00,5.34]],'reaction',
   {lens:[46,44],move:'lateral arc push-in',pace:'arc',drift:.010,
    anchor:{x:[-.24,-.10],y:-.15,weight:.92},
    focus:{actor:true,amount:.7},atmosphere:{intensity:[.58,.66],fog:.35,bloom:.4,vignette:.3}}),
 // Alarm insert: wider bedroom context (bed edge, window light) pushing in
 // to the phone; rack focus bed -> alarm.
 S('03A',11,13.1,'bedroom','KAMAR ADAM','06.42',
   [[.95,1.80,.85],[.55,1.62,.05],[.18,1.48,-.55]],
   [[-.55,.72,-1.00],[-.35,.78,-1.20],[-.18,.81,-1.34]],null,
   {insert:'alarm',lens:[47,41],move:'push-in insert',pace:'push',drift:.005,
    anchor:{point:[-.18,.81,-1.34],x:[.10,0],y:-.04,weight:.55},
    focus:{from:[-1.43,.70,-.55],to:[-.18,.81,-1.34],rack:[11.6,12.7],amount:.85},
    atmosphere:{intensity:[.45,.60],fog:.2,bloom:.5,vignette:.35}}),
 // Wake: diagonal from the wardrobe side, bed in left foreground; rack
 // focus window -> Adam as he stands.
 S('03B',13.1,17,'bedroom','KAMAR ADAM','06.42',
   [[1.35,1.92,2.85],[.98,1.85,3.08],[.55,1.78,3.22]],
   [[-.60,1.00,-.25],[-.42,1.00,-.25],[-.25,1.00,-.25]],'wake',
   {lens:[50,48],move:'diagonal arc',pace:'arc',drift:.009,
    anchor:{x:[[0,-.10],[.45,-.14],[1,-.12]],y:-.12,h:[[0,1.02],[.45,1.0],[.75,.96],[1,.95]],weight:.90},
    focus:{from:[-.9,1.6,-2.35],actor:true,rack:[14.2,16.0],amount:.75},
    audioCue:{sfx:[{t:13.1,cue:'alarm fades, duvet rustle'},{t:14.9,cue:'bare feet on floorboards'},
      {t:15.6,cue:'bed frame creak release'},{t:16.5,cue:'first step, breath'}],
      music:'none; room tone only'},
    atmosphere:{intensity:[.48,.58],fog:.22,bloom:.5,vignette:.34}}),
 // Walk + call: lateral track with lagged follow and lead room in the
 // direction of travel; anchor settles as he stops and calls.
 S('04',17,24,'living','RUMAH ADAM','06.43',
   [[-.55,1.86,3.35],[.35,1.80,3.42],[1.25,1.78,3.45]],
   [[-1.20,1.00,-.10],[-.45,1.00,-.10],[-.10,1.00,-.10]],'walkcall',
   {lens:[50,46],move:'lateral track',pace:'track',drift:.010,
    follow:{weight:.42,lag:.18,lead:[.38,0,0]},
    anchor:{x:[[0,-.36],[.38,-.34],[.62,-.22],[1,-.16]],y:-.14,weight:.72},
    focus:{actor:true,amount:.7},atmosphere:{intensity:[.50,.62],fog:.2,bloom:.45,vignette:.32}}),
 // Food insert: arc down toward the plates, chairs/table edge foreground.
 S('05A',24,26.8,'living','RUMAH ADAM','06.43',
   [[3.55,2.08,1.42],[3.30,1.98,1.18],[3.02,1.86,.90]],
   [[2.27,.90,-.47],[2.27,.89,-.47],[2.28,.88,-.48]],null,
   {insert:'food',lens:[46,42],move:'arc-down insert',pace:'push',drift:.005,
    anchor:{point:[2.27,.90,-.47],x:0,y:-.06,weight:.75},
    focus:{from:[2.58,.90,-.36],to:[1.96,.90,-.62],rack:[24.7,26.2],amount:.8},
    atmosphere:{intensity:[.52,.62],fog:.18,bloom:.5,vignette:.34}}),
 // Food reaction: diagonal arc, dining table foreground right, TV behind.
 S('05B',26.8,31.4,'living','RUMAH ADAM','06.43',
   [[-.85,1.85,3.45],[-.40,1.80,3.55],[0,1.78,3.55]],
   [[.80,1.00,-.06],[.80,1.00,-.06],[.80,1.00,-.06]],'foodreact',
   {lens:[50,49],move:'diagonal arc',pace:'arc',drift:.009,
    anchor:{x:[-.24,-.16],y:-.14,weight:.92},
    focus:{actor:true,amount:.7},atmosphere:{intensity:[.55,.64],fog:.2,bloom:.48,vignette:.33}}),
 // TV insert: push-in, TV held above the subtitle panel, glow builds.
 S('05C',31.4,35.5,'living','RUMAH ADAM','06.43',
   [[1.05,1.82,1.95],[.88,1.74,1.62],[.72,1.66,1.28]],
   [[.45,1.22,-2.74],[.45,1.22,-2.74],[.45,1.22,-2.74]],null,
   {insert:'tv',lens:[50,45],move:'push-in insert',pace:'push',drift:.005,
    anchor:{point:[.45,1.22,-2.74],x:-.06,y:-.08,weight:.90},
    focus:{from:[.45,1.22,-2.74],to:[.45,1.22,-2.74],amount:.65},
    atmosphere:{intensity:[.65,.82],fog:.22,bloom:.75,vignette:.36}}),
 // Phone insert: background room pushes in slowly behind the handset overlay.
 S('06',35.5,39.5,'living','RUMAH ADAM','06.44',
   [[-.35,1.80,3.30],[.05,1.76,3.22],[.42,1.72,3.12]],
   [[.85,1.12,-.20],[.85,1.12,-.20],[.85,1.12,-.20]],null,
   {insert:'phone',lens:[50,46],move:'slow push-in',pace:'push',drift:.006,
    anchor:{point:[.85,1.05,-.20],x:-.05,y:-.05,weight:.55},
    focus:{from:[.85,1.15,-.20],to:[.85,1.15,-.20],amount:.9},
    atmosphere:{intensity:[.60,.78],fog:.2,bloom:.6,vignette:.4}}),
 // Phone dialogue: Adam left third, phone hand has screen room on the right.
 S('07',39.5,43,'living','RUMAH ADAM','06.44',
   [[-.55,1.84,3.40],[-.10,1.78,3.52],[.35,1.74,3.55]],
   [[.85,1.02,-.20],[.85,1.02,-.20],[.85,1.02,-.20]],'phone',
   {lens:[50,47],move:'diagonal arc push-in',pace:'arc',drift:.008,
    anchor:{x:-.28,y:-.13,weight:.92},
    focus:{actor:true,amount:.75},atmosphere:{intensity:[.60,.72],fog:.2,bloom:.55,vignette:.36}}),
 // Exit: camera arcs west while Adam walks east/south (counter-move
 // parallax past porch post and fence), then holds for the call.
 S('08',43,50,'neighborhood','KOMPLEKS ARUNIKA','06.45',
   [[4.45,1.90,9.85],[4.05,2.02,10.45],[3.70,1.92,10.95]],
   [[2.90,1.05,5.50],[4.20,1.02,6.20],[4.80,1.00,6.50]],'exit',
   {lens:[47,46],move:'counter-move track',pace:'track',drift:.011,
    follow:{weight:.38,lag:.16,lead:[.35,0,.10]},
    anchor:{x:[-.28,-.18],y:-.09,weight:.68},
    focus:{actor:true,amount:.7},atmosphere:{intensity:[.62,.72],fog:.38,bloom:.42,vignette:.31}}),
 // Wide reveal (QC r4): the r3 anchor only had weight .48 against a far
 // east target, so Adam actually projected at x~101 (cut by the left edge)
 // at frame 1560 despite the authored -.47 anchor, under a third of sky
 // and over a third of road. Now a higher, closer arc west over the road
 // (eye y~2.05-2.45, z~9.35-10.05) with a tighter lens (48->45) and a
 // strong anchor (weight .92, x~-.52) puts Adam whole at x~248, ~560 px
 // tall at frame 1560, while parallax keeps the house eave at y~570
 // (towers/lamp fill the sky strip), tree centre, lamp right of centre
 // and the red car's rear/taillight/plate entering at the right edge,
 // ending as a clear rear three-quarter; the curb diagonal leaves ~25%
 // road foreground. No dialogue in this shot, so the lower feet line stays
 // subtitle-safe. Rack focus Adam -> car.
 S('09A',50,54,'neighborhood','KOMPLEKS ARUNIKA','06.45',
   [[0.80,2.05,9.35],[-0.20,2.30,9.60],[-1.20,2.45,10.05]],
   [[7.3,1.55,7.2],[8.1,1.65,7.55],[8.9,1.75,7.95]],'wide',
   {lens:[48,45],move:'raised arc reveal over road',pace:'arc',drift:.018,
    anchor:{x:[[0,-.54],[.5,-.52],[1,-.57]],y:[.20,.24],weight:.92},
    focus:{actor:true,to:[11.4,.8,8.65],rack:[51.5,53.5],amount:.45},
    atmosphere:{intensity:[.80,.95],fog:.6,bloom:.45,vignette:.34}}),
 // Neighbour call: arc across the road, houses/hedge behind, road foreground.
 S('09B',54,58,'neighborhood','KOMPLEKS ARUNIKA','06.45',
   [[5.15,1.86,10.90],[6.05,1.80,11.15],[7.05,1.74,10.95]],
   [[6.50,1.00,6.50],[6.50,1.00,6.50],[6.50,1.00,6.50]],'neighbor',
   {lens:[47,44],move:'lateral arc push-in',pace:'arc',drift:.010,
    anchor:{x:[-.22,-.12],y:-.12,weight:.92},
    focus:{actor:true,amount:.72},atmosphere:{intensity:[.66,.76],fog:.4,bloom:.42,vignette:.32}}),
 // Run: tracking from the south sidewalk at a distance that keeps the full
 // body in frame; lead room ahead, car enters right, rack to the car.
 S('10A',58,63.3,'neighborhood','JALAN KOMPLEKS','06.46',
   [[5.30,2.00,12.35],[6.90,2.12,14.15],[8.75,1.98,14.35]],
   [[7.00,1.00,6.80],[8.90,1.00,9.60],[10.90,1.00,10.10]],'run',
   {lens:[52,48],move:'tracking dolly',pace:'track',drift:.016,
    follow:{weight:.35,lag:.22,lead:[.55,0,-.15]},
    anchor:{x:[-.32,-.28],y:-.12,weight:.55},
    focus:{actor:true,to:[11.4,.8,8.65],rack:[61.8,63.1],amount:.7},
    atmosphere:{intensity:[.75,.92],fog:.45,bloom:.5,vignette:.35}}),
 // Driver reaction: wider than baseline so Adam (left third) no longer
 // covers the car; roof, driver window, both wheels and headlight read.
 // Rack focus Adam -> driver window on the recoil.
 S('10B',63.3,66,'neighborhood','JALAN KOMPLEKS','06.46',
   [[8.20,2.05,15.00],[8.65,1.97,14.60],[9.05,1.90,14.25]],
   [[11.00,1.00,9.90],[11.05,1.00,9.85],[11.10,1.00,9.80]],'driver',
   {lens:[49,46],move:'push-in reaction',pace:'push',drift:.007,
    anchor:{x:-.27,y:-.12,weight:.88},
    focus:{actor:true,to:[11.1,1.15,9.6],rack:[64.6,65.8],amount:.8},
    atmosphere:{intensity:[.88,1.0],fog:.45,bloom:.6,vignette:.4}}),
 // Car cabin establish (QC r3, right-edge trim r4): three-quarter from
 // the front-right of the open driver aperture (eye z starts ahead of
 // the A-pillar, arcs rearward toward the aperture front edge), low and
 // close so the cabin fills the portrait frame vertically. The empty
 // driver seat face (left, no longer a side-on profile), passenger
 // seat/bag centre, steering wheel and the dashboard/cluster housing
 // (right) read together; the B-pillar stays out of frame, the roof
 // rail is a complete diagonal band under a small sky strip and the
 // sill/road is a thin foreground strip. Seat, wheel and cluster rays
 // all cross inside the aperture. QC r4 only pulls the eye ~0.06 m back
 // and widens the lens 1 degree (anchor x .20->.16, weight .40) so at
 // frame 2050 the cluster housing (x~974-1051) and steering rim stay
 // inside the right edge instead of exiting it, without pulling the
 // aperture weatherstrip/hinges in as a foreground bar; only the near
 // dash end still crops as foreground. Rack passenger -> driver.
 S('11A',66,70,'car','JALAN KOMPLEKS','06.47',
   [[2.96,1.41,-1.38],[2.84,1.35,-1.12],[2.76,1.33,-.94]],
   [[0,.82,.03],[.02,.81,.02],[.05,.80,0]],null,
   {lens:[52,50],move:'cabin front three-quarter arc',pace:'arc',drift:.008,
    audioCue:{sfx:[{t:66.2,cue:'engine idle, indicator ticking'},{t:68.4,cue:'unanswered phone buzz in cabin'}],
      music:'low pulse enters 67.5, no melody'},
    anchor:{point:[.12,.92,-.28],x:.16,y:-.38,weight:.40},
    focus:{from:[-.44,.70,.20],to:[.44,.65,.20],rack:[67.2,69.2],amount:.75},
    atmosphere:{intensity:[.85,1.0],fog:.3,bloom:.65,vignette:.45}}),
 // Cliffhanger (QC r3): continuous push from 11A (same eye/target/lens at
 // the cut) arcing slightly rearward while the lens widens 50->53, so the
 // empty seat, wheel and cluster stay in frame as the roof/sill foreground
 // swells around them -- a dramatic but stable dolly-zoom hold above the
 // BERSAMBUNG card, decelerating into the end frame; rack seat -> wheel.
 S('11B',70,75,'car','JALAN KOMPLEKS','06.47',
   [[2.76,1.33,-.94],[2.63,1.29,-.87],[2.54,1.26,-.82]],
   [[.05,.80,0],[.08,.81,-.03],[.12,.82,-.06]],null,
   {insert:'ending',lens:[50,53],move:'push-in arc, lens widening to hold',pace:'anticipate',drift:.004,
    audioCue:{sfx:[{t:70.0,cue:'line over idle engine'},{t:71.3,cue:'heartbeat under pulse'},
      {t:73.8,cue:'music + engine cut to silence'},{t:74.2,cue:'BERSAMBUNG hit'}],
      music:'pulse swells 70-73.8, hard cut before card'},
    anchor:{point:[.12,.92,-.28],x:[.16,.22],y:[-.38,-.36],weight:.40},
    focus:{from:[.44,.65,.20],to:[.44,.92,-.50],rack:[70.4,72.0],amount:.85},
    atmosphere:{intensity:[1.0,1.15],fog:.32,bloom:.75,vignette:.55}}),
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
  case'hook':case'reaction':return[2.65,.22,5.34];
  case'wake':return wakePose(t).point;
 case'walkcall':{const a=smooth(t,17,19.45);return[mix(-1.55,-.10,a),0,-.10];}
  case'foodreact':return[.80,0,-.06];
  case'phone':return[.85,0,-.20];
  case'exit':{const a=smooth(t,43,47.1);return[mix(2.65,4.8,a),K(t,[[43,.22],[45.5,.22],[46.0,.12],[50,.12]]),mix(5.34,6.5,a)];} // porch .22 -> sidewalk .12 step-down
  case'wide':return[mix(4.8,6.5,q),.12,6.5]; // sidewalk top
  case'neighbor':return[6.5,.12,6.5]; // sidewalk top
  case'run':{const a=smooth(t,58,63.15),d1=Math.hypot(2.05,3.7),d=a*(d1+2.05);
    const y=K(t,[[58,.12],[59.3,.12],[59.65,0],[63.3,0]]); // sidewalk -> curb step-down -> road
    return d<d1?[6.5+2.05*d/d1,y,6.5+3.7*d/d1]:[8.55+(d-d1),y,10.20];} // arc-length param: no speed jump at corner
  case'driver':return[10.6,0,10.20];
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
   blink:[],wind:0,breath:1,speechArm:null,speechAmp:6};
 switch(s.actor){
 case'hook':return{...base,wind:1.4,breath:.7,
   expression:t<1.85?'confused':'worried',
   lookX:K(t,[[0,-2.6],[.55,-2.6],[1.05,2.4],[1.7,2.4],[2.2,.4],[2.65,.4]]),
   lookY:K(t,[[0,-.3],[1.7,-.3],[2.65,.2]]),
   head:K(t,[[0,-5],[.7,-5],[1.25,5],[1.85,5],[2.35,1],[2.65,1]]),
   torso:K(t,[[0,1.6],[1.25,-1.8],[2.35,-.4]]),
   shiftX:K(t,[[0,-2.5],[1.2,2.0],[2.65,.5]]),
   shiftY:K(t,[[0,2.4],[.8,1.4],[2.65,2.7]]),
   armL:K(t,[[0,0],[1.0,0],[1.45,14],[2.0,10],[2.65,4]]),handL:'open_palm',
   armR:K(t,[[0,2],[1.1,16],[1.7,14],[2.65,5]]),handR:'open_palm',blink:[.62,1.87,2.5]}; // palm toward open door leaf
 case'reaction':return{...base,wind:1.5,speechArm:'L',speechAmp:7,expression:t<7.3?'confused':'worried',
   lookX:K(t,[[5,-2.8],[6.2,-2.8],[7.0,2.6],[8.2,2.6],[9.0,-.6],[11,-.6]]),
   lookY:K(t,[[5,-.4],[8.2,-.2],[11,.3]]),
   head:K(t,[[5,-6],[6.35,-6],[7.2,6],[8.4,6],[9.3,-1],[11,-1]]),
   torso:K(t,[[5,2.0],[7.2,-2.0],[8.8,-2.4],[11,-.5]]),
   shiftX:K(t,[[5,-3],[7.2,3],[9.3,0],[11,0]]),
   shiftY:K(t,[[5,2.6],[5.35,1.3],[9.9,2.9],[11,2.4]]),
   armL:K(t,[[5,0],[5.7,10],[6.4,16],[7.2,8],[7.6,10],[8.6,26],[9.6,18],[10.6,6],[11,4]]),handL:'open_palm',
   armR:K(t,[[5,0],[8.6,10],[11,3]]),blink:[5.25,7.35,9.95,10.7]};
 case'wake':return{...base,view:'wake',expression:'neutral',breath:.8,blink:[13.38,14.08,15.02,15.98,16.58]};
 case'walkcall':{
   if(t>=19.10&&t<19.45)return{...base,view:'turn',turn:[19.10,19.45],expression:'neutral',wind:2.0,blink:[19.12,19.43]};
   if(t<19.45)return{...base,view:'side',expression:'neutral',wind:2.0,
     head:K(t,[[17,2],[18.2,0],[19.45,-2]]),
     torso:K(t,[[17,-3],[18.0,-1],[19.45,1.5]]),blink:[18.2,19.45]};
   return{...base,speechArm:'L',speechAmp:5,
     lookX:K(t,[[19.45,-2.5],[20.2,-2.5],[20.7,2.5],[21.6,0],[24,0]]),
     lookY:K(t,[[19.45,-.3],[21.6,0],[24,.3]]),
     head:K(t,[[19.45,-5],[20.35,-5],[20.9,5],[21.8,0],[24,0]]),
     torso:K(t,[[19.45,1.8],[20.4,-2.2],[22.2,-.6],[24,-.4]]),
     shiftX:K(t,[[19.45,-2],[20.6,2],[24,0]]),
     shiftY:K(t,[[19.45,4.5],[19.8,2.0],[21.6,2.7],[24,2.4]]),
     armL:K(t,[[19.45,12],[20.05,30],[21.4,26],[22.3,8],[24,4]]),handL:'open_palm',
     armR:K(t,[[19.45,2],[20.6,9],[24,3]]),blink:[19.45,21.7,23.1]};}
 case'foodreact':return{...base,speechArm:'R',speechAmp:6,
   expression:t<28.65?'confused':'worried',
   lookX:K(t,[[26.8,2.8],[28.2,2.8],[28.7,-1.8],[30.2,-.5],[31.4,-.5]]),
   lookY:K(t,[[26.8,1.4],[28.2,1.4],[28.7,-.2],[31.4,0]]),
   head:K(t,[[26.8,6],[28.35,6],[28.95,-4],[29.5,-1],[29.85,-4],[30.25,-1.5],[31.4,-1]]), // disbelief head-shake
   torso:K(t,[[26.8,-2.0],[28.95,1.8],[31.4,.4]]),
   shiftX:K(t,[[26.8,2.5],[28.9,-2],[31.4,0]]),
   shiftY:K(t,[[26.8,2.0],[28.6,2.8],[31.4,2.4]]),
   armL:K(t,[[26.8,0],[27.35,30],[28.6,24],[29.4,10],[30.4,3],[31.4,3]]),handL:'point',handRotL:-12,
   armR:K(t,[[26.8,0],[28.7,0],[29.1,20],[30.2,8],[31.4,3]]),handR:'open_palm',
   blink:[28.67,30.0,31.0]};
 case'phone':return{...base,speechArm:'R',speechAmp:6,breath:.6,
   expression:t<41.88?'serious':'worried',
   lookX:K(t,[[39.5,.8],[40.6,.8],[41.1,-2.4],[41.9,-2.4],[42.2,.5],[43,.5]]),
   lookY:K(t,[[39.5,1.6],[40.6,1.6],[41.1,-.4],[42.2,1.8],[43,1.2]]),
   head:K(t,[[39.5,4],[40.75,4],[41.3,-5],[42.35,3],[43,2]]),
   torso:K(t,[[39.5,-1.4],[41.3,1.8],[43,-.6]]),
   shiftX:K(t,[[39.5,1.5],[41.3,-2],[43,0]]),
   shiftY:K(t,[[39.5,2.6],[40.0,1.8],[42.1,3.0],[43,2.5]]),
   phoneArm:[K(t,[[39.5,20],[40.2,17],[41.0,22],[42.0,14],[42.35,15.5],[42.6,13.5],[43,12]]),
             K(t,[[39.5,78],[40.2,72],[41.0,80],[42.0,58],[42.35,61],[42.6,57],[43,50]])], // handset tremor, no answer
   handL:'hold_phone',handRotL:K(t,[[39.5,-14],[41.0,-8],[42.2,-16],[43,-13]]),
   armR:K(t,[[39.5,4],[40.4,16],[41.2,8],[42.2,20],[43,6]]),handR:'open_palm',
   blink:[40.75,41.9,42.7]};
 case'exit':{
   if(t>=46.75&&t<47.1)return{...base,view:'turn',turn:[46.75,47.1],expression:'neutral',wind:2.4,blink:[46.77,47.08]};
   if(t<47.1)return{...base,view:'side',expression:'neutral',wind:2.4,
     head:K(t,[[43,2],[45.2,0],[47.1,-2]]),
     torso:K(t,[[43,-3],[45.0,-1],[47.1,1.5]]),blink:[44.6,46.2,47.1]};
   return{...base,wind:1.8,speechArm:'L',speechAmp:5,
     lookX:K(t,[[47.1,-2.6],[47.9,-2.6],[48.4,2.6],[49.2,.5],[50,.5]]),
     lookY:K(t,[[47.1,-.2],[49.2,0],[50,.2]]),
     head:K(t,[[47.1,-5],[48.05,-5],[48.6,5],[49.4,1],[50,1]]),
     torso:K(t,[[47.1,1.8],[48.3,-2.2],[50,-.5]]),
     shiftX:K(t,[[47.1,-2],[48.4,2],[50,0]]),
     shiftY:K(t,[[47.1,4.5],[47.45,2.0],[48.9,2.8],[50,2.4]]),
     armL:K(t,[[47.1,12],[47.65,32],[48.7,26],[49.6,8],[50,5]]),handL:'open_palm',
     armR:K(t,[[47.1,0],[47.95,14],[49.0,8],[50,3]]),handR:'open_palm',
     blink:[47.1,49.0,49.7]};}
 case'wide':return{...base,view:'side',expression:'neutral',wind:2.2,
   head:K(t,[[50,1],[51.6,-2],[52.8,1],[54,0]]),
   torso:K(t,[[50,-1.5],[52,-2.5],[54,-1]]),blink:[51.3,53.0]};
 case'neighbor':return{...base,wind:1.7,speechArm:'L',speechAmp:6,expression:t<56.83?'worried':'serious',
   lookX:K(t,[[54,-2.8],[54.9,-2.8],[55.4,2.8],[56.2,-1.0],[58,0]]),
   lookY:K(t,[[54,-.3],[56.2,0],[58,.3]]),
   head:K(t,[[54,-6],[55.05,-6],[55.6,6],[56.5,-2],[58,0]]),
   torso:K(t,[[54,2.0],[55.6,-2.0],[58,-.4]]),
   shiftX:K(t,[[54,-3],[55.6,3],[58,0]]),
   shiftY:K(t,[[54,2.4],[54.4,1.6],[56.7,2.9],[58,2.4]]),
   armL:K(t,[[54,6],[54.5,28],[55.8,20],[57,6],[58,4]]),handL:'open_palm',
   armR:K(t,[[54,0],[54.3,0],[54.9,22],[56.2,14],[58,4]]),handR:'open_palm',
   blink:[56.85,57.6]};
 case'run':return{...base,view:'side',expression:'neutral',breath:.4,
   head:K(t,[[58,0],[60.5,-1],[62.4,-3],[63.3,-4]]),
   torso:K(t,[[58,2],[59.2,-3],[61.8,-2],[62.7,2.5],[63.3,3.5]]),
   blink:[59.8,61.9]};
 case'driver':return{...base,wind:1.6,breath:t<64.8?.15:1,speechArm:'L',speechAmp:4,
   expression:t<65.3?'surprised':'worried',
   lookX:K(t,[[63.3,2.8],[64.4,2.8],[65.4,2.2],[66,2.2]]),
   lookY:K(t,[[63.3,-.2],[64.4,.7],[65.4,-.4],[66,-.4]]),
   head:K(t,[[63.3,4],[63.55,-3],[64.6,5],[66,5]]),
   torso:K(t,[[63.3,0],[63.55,-4],[64.8,-2],[66,-1.2]]),
   shiftX:K(t,[[63.3,0],[63.48,-4.5],[64.2,-3.0],[66,-1.5]]),
   shiftY:K(t,[[63.3,2.0],[63.5,4.2],[64.4,2.6],[66,2.4]]),
   armL:K(t,[[63.3,4],[63.6,30],[64.8,18],[66,8]]),handL:'open_palm',
   armR:K(t,[[63.3,2],[63.75,20],[64.9,12],[66,5]]),handR:'open_palm',
   blink:[63.42,65.3,65.8]};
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
 const gusts={hook:[1.2],reaction:[7.1],exit:[45.4],wide:[52.0],neighbor:[55.5],driver:[64.9]}[s.actor]||[];
 for(const g of gusts)w+=1.1*pulse(t,g,.25,1.1);
 return w;}

// Physical contact / gaze metadata (additive; renderer may ignore).
// Surfaces are the actual geometry tops the soles rest on; gaze targets are
// world points the eye-lead keys are aimed at.
const CONTACT={
 hook:{surface:'porch',surfaceY:.22,gaze:[16,1.0,10.6],handTarget:'open door leaf (west)'},
 reaction:{surface:'porch',surfaceY:.22,gaze:[-14,1.0,10.6]},
 wake:{surface:'bed-edge + floor',surfaceY:0,gaze:[1.95,1.1,0.85]},
 walkcall:{surface:'living floor',surfaceY:0,gaze:[-2.55,1.2,-2.8]},
 foodreact:{surface:'living floor',surfaceY:0,gaze:[2.27,.9,-.47],handTarget:'warm plates on dining table'},
 phone:{surface:'living floor',surfaceY:0,gaze:[.85,1.15,-.2],handTarget:'phone in left hand'},
 exit:{surface:'porch -> sidewalk',surfaceY:.12,gaze:[16,1.0,10.6]},
 wide:{surface:'sidewalk',surfaceY:.12,gaze:[11.4,.8,8.65]},
 neighbor:{surface:'sidewalk',surfaceY:.12,gaze:[7,1.4,4.1]},
 run:{surface:'sidewalk -> road',surfaceY:0,gaze:[11.1,1.15,9.6]},
 driver:{surface:'road',surfaceY:0,gaze:[11.1,1.15,9.6],handTarget:'driver window, stopped short'},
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
   const local=(dist+(s.actor==='wide'?2.44:0))*790/(1.70*(run?7.7:3.7));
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
 const glow=s.actor==='phone'?.5*smooth(t,41.9,42.6):s.actor==='foodreact'?.35:0;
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
