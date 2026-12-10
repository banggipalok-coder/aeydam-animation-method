export function loadAssets(url:(p:string)=>string):Promise<any>;
export function createRenderer(canvas:HTMLCanvasElement,assets:any):{draw(frame:number):Promise<any>};
