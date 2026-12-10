import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';import {createRenderer} from '../src/render.mjs';
const require=createRequire(import.meta.url),{Canvas,ImageData,loadImage}=require(process.env.SKIA_CANVAS_PATH||'skia-canvas');const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const read=p=>fs.readFileSync(path.join(root,'public',p));const json=p=>JSON.parse(read(p));const floats=p=>{let b=read(p);return new Float32Array(b.buffer,b.byteOffset,b.byteLength/4)};
const assets={meshes:{neighborhood:floats('meshes/neighborhood.bin')},shadow:null,cues:json('meshes/subtitle-cues.json').cues};
const w=Number(process.env.PREVIEW_WIDTH||540),h=w*16/9,canvas=new Canvas(w,h);const renderer=createRenderer(canvas,assets,{canvas:(w,h)=>new Canvas(w,h),ImageData,decodeSVG:s=>loadImage(Buffer.from(s))});
const args=process.argv.slice(2),frames=args.length?args.map(Number):[45,150,270,390,525,645,765,885,1005,1155,1305,1455,1605,1740,1860,2010];
fs.mkdirSync(path.join(root,'previews'),{recursive:true});
for(const f of frames){let t=Date.now();const result=await renderer.draw(f);const bytes=await canvas.toBuffer('png');fs.writeFileSync(path.join(root,'previews',`frame_${String(f).padStart(4,'0')}.png`),bytes);console.log(f,result.shot,Date.now()-t)}
