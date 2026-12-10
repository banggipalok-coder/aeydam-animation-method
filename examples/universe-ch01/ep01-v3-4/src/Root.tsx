import React,{useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Composition,staticFile,useCurrentFrame,delayRender,continueRender,cancelRender} from 'remotion';
import {Audio} from '@remotion/media';
import {createRenderer,loadAssets} from './render.mjs';
let shared:ReturnType<typeof loadAssets>|null=null;
const assets=()=>shared??(shared=loadAssets(staticFile));
const Episode:React.FC=()=>{
 const f=useCurrentFrame(),canvas=useRef<HTMLCanvasElement>(null),renderer=useRef<ReturnType<typeof createRenderer>|null>(null);
 useLayoutEffect(()=>{const h=delayRender(`EP01 v3 live frame ${f}`,{timeoutInMilliseconds:120000});let alive=true,cleared=false;const release=()=>{if(!cleared){cleared=true;continueRender(h)}};
  (async()=>{await document.fonts.ready;const a=await assets();if(!alive)return;if(!canvas.current)throw Error('Canvas missing');if(!renderer.current)renderer.current=createRenderer(canvas.current,a);await renderer.current.draw(f);if(alive)release()})().catch(e=>{if(alive)cancelRender(e instanceof Error?e:new Error(String(e)))});
  return()=>{alive=false;release()};
 },[f]);
 return <AbsoluteFill style={{backgroundColor:'#172434'}}><canvas ref={canvas} width={1080} height={1920} style={{width:1080,height:1920,display:'block'}}/><Audio src={staticFile('audio/mix.wav')}/></AbsoluteFill>;
};
export const Root:React.FC=()=> <Composition id="AEY-CH01-EP01-V3" component={Episode} width={1080} height={1920} fps={30} durationInFrames={2250}/>;
