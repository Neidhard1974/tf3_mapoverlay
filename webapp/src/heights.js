import heightText from './height-languages.json' with {type:'json'}
import {decode,convertIndexedToRgb} from 'fast-png'
import {grayPNG} from './gray-png.js'
import {game,fileBase,mpp,validate} from './model.js'
import {tiles,elevationFactor} from './geometry.js'

export const resolution=s=>game(s).map(v=>v/4+1)
export function plan(s){
 let z=13
 const spacing=s.span/(resolution(s)[1]-1)
 while(z>2&&mpp(s.center[0],z-1)<=spacing)z--
 // One extra pixel for bilinear interpolation across tile boundaries.
 let data=tiles(s,z,1/256)
 while(data.list.length>160&&z>2)data=tiles(s,--z,1/256)
 if(data.list.length>160)throw Error('limit')
 return {...data,z}
}

// Each RGB triplet encodes an elevation. Avoid canvas color management and alpha blending.
export function decodeTile(bytes){
 const head=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 if(bytes.length<33||head.getUint32(16)!==256||head.getUint32(20)!==256)throw Error('failed')
 const png=decode(bytes,{checkCrc:true})
 const pixels=png.palette?convertIndexedToRgb(png):png.data
 const channels=pixels.length/65536
 if(png.width!==256||png.height!==256||pixels.BYTES_PER_ELEMENT!==1||![3,4].includes(channels))throw Error('failed')
 const heights=new Float32Array(65536)
 for(let p=0;p<heights.length;p++){
  const i=p*channels
  heights[p]=pixels[i]*256+pixels[i+1]+pixels[i+2]/256-32768
 }
 return heights
}

async function fetchTile(key,signal){
 for(let attempt=0;;attempt++){
  signal.throwIfAborted()
  try{
   const r=await fetch('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+key+'.png',{
    signal:AbortSignal.any([signal,AbortSignal.timeout(20000)]),redirect:'error',credentials:'omit'
   })
   if(!r.ok)throw Error('failed')
   return decodeTile(new Uint8Array(await r.arrayBuffer()))
  }catch(e){
   if(attempt===2||signal.aborted)throw e
   await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)))
  }
 }
}

export function sampler(data,width,height){
 const {cx,cy,w,h,c,q,list}=data
 const x0=Math.min(...list.map(t=>t.i)),y0=Math.min(...list.map(t=>t.j))
 const stride=Math.max(...list.map(t=>t.i))-x0+1,blocks=[]
 for(const t of list)blocks[(t.j-y0)*stride+t.i-x0]=t.values
 const at=(x,y)=>blocks[(y>>8)*stride+(x>>8)][(y&255)*256+(x&255)]
 return (i,j)=>{
  // Edge samples are vertices, source DEM pixels represent cell centres.
  const u=(i/(width-1)-.5)*w,v=(j/(height-1)-.5)*h
  const x=(cx-x0+c*u-q*v)*256-.5,y=(cy-y0+q*u+c*v)*256-.5
  const a=Math.floor(x),b=Math.floor(y),fx=x-a,fy=y-b
  return (at(a,b)*(1-fx)+at(a+1,b)*fx)*(1-fy)+(at(a,b+1)*(1-fx)+at(a+1,b+1)*fx)*fy
 }
}

export function heightBase(s,{min,max,water}){
 return fileBase(s)+'-Heightmap-Min'+min+'m_Max'+max+'m_'+heightText[s.lang].waterTag+water+'m'
}

// Clip before normalizing so the importer reproduces the original shoreline.
const floorTF3=-100
export function encodeHeight(width,height,sample,report,signal){
 let min=Infinity,max=-Infinity
 for(let y=0;y<height;y++){
  for(let x=0;x<width;x++){
   const h=sample(x,y)
   min=Math.min(min,h);max=Math.max(max,h)
  }
  if(y%128===0){signal.throwIfAborted();report(50+20*y/height)}
 }
 min=Math.max(floorTF3,Math.floor(min));max=Math.max(min+1,Math.ceil(max))
 if(!Number.isFinite(max-min))throw Error('failed')
 const valueAt=(x,y)=>Math.round((Math.max(min,sample(x,y))-min)*65535/(max-min))
 const png=grayPNG(width,height,16,valueAt,f=>report(70+28*f),signal)
 return {png,min,max,water:0}
}

export async function loadTerrain(s,report,signal,scaleHeights){
 const data=plan(s),queue=data.list.slice()
 let count=0
 async function run(){
  while(queue.length){
   const t=queue.shift()
   t.values=await fetchTile(t.path,signal)
   report(50*(++count)/data.list.length)
  }
 }
 await Promise.all([run(),run(),run()])
 const [width,height]=resolution(s)
 const sample=sampler(data,width,height)
 const factor=elevationFactor(s,scaleHeights)
 // Scale around sea level before both range detection and TF3's depth limit.
 return {width,height,sample:(x,y)=>sample(x,y)*factor}
}

export async function generate(input,report,signal,scaleHeights=true){
 const s=validate(input)
 const {width,height,sample}=await loadTerrain(s,report,signal,scaleHeights)
 const result=encodeHeight(width,height,sample,report,signal)
 return {...result,file:heightBase(s,result)+'.png'}
}
