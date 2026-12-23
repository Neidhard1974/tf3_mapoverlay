import {VectorTile} from '@mapbox/vector-tile'
import Pbf from 'pbf'
import {tiles} from './geometry.js'
import {spanXY} from './model.js'
import {loadTile,vectorTemplate} from './sources.js'

export const WOOD=1,OPEN=2,ROCK=4,RIVER=8,WATER=16
const LINE=32 // Temporary centre lines must not alter the coverage test for other lines.
const open=new Set(['grass','grassland','meadow','farmland','farm','farmyard','orchard',
 'vineyard','residential','industrial','commercial','retail','park','recreation_ground','sports_centre'])
const rock=new Set(['rock','bare_rock','scree','glacier','ice'])

function classification(layer,feature){
 const {class:kind,brunnel}=feature.properties
 if(layer==='waterway')return feature.type===2&&kind==='river'&&brunnel!=='tunnel'?LINE:0
 if(feature.type!==3)return 0
 if(layer==='water')return kind==='river'?RIVER:WATER
 if(kind==='wood'||kind==='forest')return WOOD
 if(open.has(kind))return OPEN
 if(rock.has(kind))return ROCK
 return 0
}

// Scan integer sample positions with half-open edges. Pairing every ring's
// crossings together preserves islands and holes without a canvas or antialiasing.
const ceil=v=>Math.ceil(v-1e-8)
function fill({flags,width,height},rings,bit){
 const edges=[]
 for(const ring of rings){
  for(let i=1;i<ring.length;i++){
   let a=ring[i-1],b=ring[i]
   if(b.y<a.y)[a,b]=[b,a]
   const start=Math.max(0,ceil(a.y)),stop=Math.min(height,ceil(b.y))
   if(start>=stop)continue
   const step=(b.x-a.x)/(b.y-a.y)
   edges.push({start,stop,x:a.x+(start-a.y)*step,step})
  }
 }
 if(!edges.length)return
 edges.sort((a,b)=>a.start-b.start)
 const active=[]
 let next=0
 for(let y=edges[0].start;next<edges.length||active.length;y++){
  let live=0
  for(const edge of active)if(edge.stop>y)active[live++]=edge
  active.length=live
  if(!live&&next<edges.length)y=edges[next].start
  while(next<edges.length&&edges[next].start===y)active.push(edges[next++])
  active.sort((a,b)=>a.x-b.x)
  for(let k=1;k<active.length;k+=2){
   const left=Math.max(0,ceil(active[k-1].x)),right=Math.min(width,ceil(active[k].x))
   for(let p=y*width+left,end=y*width+right;p<end;p++)flags[p]|=bit
  }
  for(const edge of active)edge.x+=edge.step
 }
}

const unit=t=>Math.max(0,Math.min(1,t))
// Cover only the narrow strip around each segment, even on long diagonals.
// Mapped banks take precedence over a guessed width at the nearest line point.
function stroke({flags,width,height},a,b,r){
 const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy
 if(!len2)return
 const top=Math.max(0,Math.ceil(Math.min(a.y,b.y)-r))
 const bottom=Math.min(height-1,Math.floor(Math.max(a.y,b.y)+r))
 for(let y=top;y<=bottom;y++){
  const x0=dy?a.x+unit((y-r-a.y)/dy)*dx:a.x
  const x1=dy?a.x+unit((y+r-a.y)/dy)*dx:b.x
  const left=Math.max(0,Math.ceil(Math.min(x0,x1)-r))
  const right=Math.min(width-1,Math.floor(Math.max(x0,x1)+r))
  for(let x=left;x<=right;x++){
   const t=unit(((x-a.x)*dx+(y-a.y)*dy)/len2)
   const cx=a.x+t*dx,cy=a.y+t*dy
   if((x-cx)**2+(y-cy)**2>r*r)continue
   const i=Math.round(cx),j=Math.round(cy)
   if(i>=0&&i<width&&j>=0&&j<height&&(flags[j*width+i]&(WATER|RIVER)))continue
   flags[y*width+x]|=LINE
  }
 }
}

function raster(data,tile,layers,surface,signal){
 const {cx,cy,w,h,c,q}=data
 const {width,height,lines,pxPerMetre}=surface
 for(const name of ['landcover','landuse','water','waterway']){
  const layer=layers[name]
  if(!layer)continue
  for(let k=0;k<layer.length;k++){
   signal.throwIfAborted()
   const feature=layer.feature(k),bit=classification(name,feature)
   if(!bit)continue
   if(!feature.extent)throw Error('failed')
   const shape=feature.loadGeometry()
   for(const ring of shape)for(const p of ring){
    // Use unwrapped tile indices across the date line. Like DEM vertices, both
    // endpoints lie on the exact edges of the rotated area, not half a pixel in.
    const u=tile.i-cx+p.x/feature.extent,v=tile.j-cy+p.y/feature.extent
    p.x=(width-1)*(.5+(u*c+v*q)/w)
    p.y=(height-1)*(.5+(v*c-u*q)/h)
   }
   if(bit===LINE){
    const metres=Number(feature.properties.width)
    const radius=Math.max(.5,(metres>0&&metres<=100?metres:8)*pxPerMetre/2)
    for(const ring of shape)lines.push({ring,radius})
   }else fill(surface,shape,bit)
  }
 }
}

export async function landCover(s,width,height,report,signal){
 signal.throwIfAborted()
 report(0)
 let z=14,data=tiles(s,z)
 while(z>2&&data.list.length>60)data=tiles(s,--z)
 if(data.list.length>60)throw Error('limit')
 const template=await vectorTemplate(signal)
 signal.throwIfAborted()
 const [sx,sy]=spanXY(s)
 const pxPerMetre=Math.sqrt((width-1)/sx*(height-1)/sy)
 const flags=new Uint8Array(width*height),lines=[]
 const surface={width,height,flags,lines,pxPerMetre}
 let next=0,bytes=0,done=0
 async function download(){
  while(next<data.list.length){
   signal.throwIfAborted()
   const tile=data.list[next++]
   const buffer=await loadTile(tile.path,template,signal)
   signal.throwIfAborted()
   bytes+=buffer.byteLength
   if(bytes>50000000)throw Error('limit')
   const {layers}=new VectorTile(new Pbf(new Uint8Array(buffer)))
   raster(data,tile,layers,surface,signal)
   report(.9*(++done)/data.list.length)
  }
 }
 await Promise.all([download(),download(),download()])
 // Draw centre lines only after all (possibly buffered) polygon tiles are known.
 for(const {ring,radius} of lines){
  signal.throwIfAborted()
  for(let i=1;i<ring.length;i++)stroke(surface,ring[i-1],ring[i],radius)
 }
 signal.throwIfAborted()
 for(let p=0;p<flags.length;p++){
  const f=flags[p]
  if(f&WATER)flags[p]=f&~(RIVER|LINE)
  else if(f&LINE)flags[p]=(f&~LINE)|RIVER
 }
 report(1)
 return flags
}
