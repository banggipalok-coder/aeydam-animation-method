// Frame-pure geometry effects. Stock disappears by complete product slot.
import {clamp,ease} from '../baseline/src/world/raster.mjs';
export function appendMeshes(...a){const out=new Float32Array(a.reduce((n,m)=>n+m.length,0));let j=0;for(const m of a){out.set(m,j);j+=m.length;}return out;}
export function moveMesh(m,offset){const a=new Float32Array(m);for(let i=0;i<a.length;i+=16)for(let j=0;j<9;j++)a[i+j]+=offset[j%3];return a;}
export function stockCount(st,n){return Math.round(n*(1-ease(clamp((st.u-.07)/.83))));}
export function worldMesh(st,a,original){const m=a.meshes;
 if(st.i===9){const count=stockCount(st,a.stockGroups.length),len=count?a.stockGroups[count-1].offset+a.stockGroups[count-1].length:0;return appendMeshes(m.market_sparse,m.stock_removable.subarray(0,len));}
 if(st.i===7){const n=Math.min(6,1+Math.floor(ease(st.u)*6)),pos=[[-.58,.215,.05],[.58,.215,.05],[0,.215,-.45],[0,.527,-.45],[-.58,.527,.05],[.58,.527,.05]];return appendMeshes(m.studio,...pos.slice(0,n).map(p=>moveMesh(m.cash_bundle,p)));}
 if(st.i===12||st.i===13){const elapsed=st.i===12?st.u:1+st.u;const shift=elapsed<=1?.44*elapsed:.44+.30*(1-(1-clamp(st.u))**3);return appendMeshes(m.factory_static,moveMesh(m.factory_cartons,[0,0,shift]));}
 return original;
}
export function balanceAt(u){return Math.round(1e9*ease(clamp((u-.06)/.43)));}
export const rupiah=n=>'Rp'+Math.round(n).toLocaleString('id-ID');
