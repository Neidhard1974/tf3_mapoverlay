import {WOOD,OPEN,ROCK,RIVER,WATER} from './biome-vectors.js'
import {grayPNG} from './gray-png.js'

// Observed in the temperate editor export. TF3 truncates 255*i/4.
export const temperateLevels=[0,63,127,191,255]

// Two chamfer passes with orthogonal/diagonal costs of 3/4. The banks
// transition back to the original terrain over five TF3 grid steps (20 m).
function riverDistance(cover,width,height,sample,water,signal){
 let found=false
 const d=new Uint8Array(cover.length)
 for(let y=0;y<height;y++){
  signal.throwIfAborted()
  for(let x=0,i=y*width;x<width;x++,i++){
   if(cover[i]&RIVER){
    const above=sample(x,y)-water
    if(above> -2&&above<10){found=true;continue}
   }
   let v=x?Math.min(15,d[i-1]+3):15
   if(y){
    v=Math.min(v,d[i-width]+3)
    if(x)v=Math.min(v,d[i-width-1]+4)
    if(x+1<width)v=Math.min(v,d[i-width+1]+4)
   }
   d[i]=v
  }
 }
 if(!found)return null
 for(let y=height-1;y>=0;y--){
  signal.throwIfAborted()
  for(let x=width-1,i=(y+1)*width-1;x>=0;x--,i--){
   let v=d[i]
   if(x+1<width)v=Math.min(v,d[i+1]+3)
   if(y+1<height){
    v=Math.min(v,d[i+width]+3)
    if(x)v=Math.min(v,d[i+width-1]+4)
    if(x+1<width)v=Math.min(v,d[i+width+1]+4)
   }
   d[i]=v
  }
 }
 return d
}

const smooth=t=>t*t*(3-2*t)
export function lowerRivers({sample,width,height},cover,water,signal){
 const distance=riverDistance(cover,width,height,sample,water,signal)
 if(!distance)return sample
 return (x,y)=>{
  const i=y*width+x,z=sample(x,y),above=z-water
  if(distance[i]>=15||above>=10||above<=-2||cover[i]&WATER)return z
  const bank=1-smooth(distance[i]/15)
  // Fade out near the height limit to keep raised river stretches intact.
  const blend=above<=8?1:smooth((10-above)/2)
  return z-(above+2)*bank*blend
 }
}

// Estimate relief in game metres, including the selected vertical scale.
// A 64 m lattice keeps the 512 m neighbourhood affordable on large maps.
// Sea depths are excluded so an offshore trench cannot create mountains.
function reliefField({width,height,sample},water,signal){
 const step=16,cols=Math.ceil((width-1)/step)+1,rows=Math.ceil((height-1)/step)+1
 const grid=new Float32Array(cols*rows),relief=new Float32Array(grid.length)
 for(let y=0;y<rows;y++){
  signal.throwIfAborted()
  for(let x=0;x<cols;x++){
   const h=sample(Math.min(width-1,x*step),Math.min(height-1,y*step))
   grid[y*cols+x]=Math.max(0,h-water)
  }
 }
 for(let y=0;y<rows;y++){
  signal.throwIfAborted()
  for(let x=0;x<cols;x++){
   const i=y*cols+x
   let lo=grid[i],hi=lo
   for(let v=Math.max(0,y-4);v<=Math.min(rows-1,y+4);v++){
    for(let u=Math.max(0,x-4);u<=Math.min(cols-1,x+4);u++){
     const z=grid[v*cols+u]
     lo=Math.min(lo,z);hi=Math.max(hi,z)
    }
   }
   const dx=grid[i+Number(x+1<cols)]-grid[i-Number(x>0)]
   const dy=grid[i+(y+1<rows?cols:0)]-grid[i-(y?cols:0)]
   // Neighbourhood range, prominence above a valley and local slope.
   relief[i]=.45*(hi-lo)+.55*(grid[i]-lo)+Math.hypot(dx,dy)
  }
 }
 return (x,y)=>{
  const ix=Math.floor(x/step),iy=Math.floor(y/step),fx=x/step-ix,fy=y/step-iy
  const a=iy*cols+ix,b=a+Number(ix+1<cols),dy=iy+1<rows?cols:0
  return (relief[a]*(1-fx)+relief[b]*fx)*(1-fy)+(relief[a+dy]*(1-fx)+relief[b+dy]*fx)*fy
 }
}

// The five classes describe landscapes, not individual trees. Keep high
// plateaus distinct from steep slopes at the same absolute elevation.
function biome(z,relief,flags,rivers){
 // TF3 excludes the separately supplied river mask from submerged biome 0.
 if(!(rivers&&(flags&RIVER))&&(z<0||z===0&&(flags&WATER)))return 0
 if(z>=100&&(relief>=135||flags&ROCK))return 4
 if(z>=100&&relief>=72)return 3
 if(flags&WOOD)return 2
 if(flags&OPEN)return 1
 return relief>=32?2:1
}

export function makeMasks(terrain,cover,options,report,signal){
 const {width,height,sample}=terrain
 const {water,mountains,rivers}=options
 const relief=reliefField(terrain,water,signal)
 const peaks=mountains?new Uint8Array(width*height):null
 const count=1+Number(mountains)+Number(rivers)
 const progress=index=>fraction=>report((index+fraction)/count)
 const masks={},coverage={}
 let peakCount=0,riverCount=0
 masks.biomes=grayPNG(width,height,8,(x,y)=>{
  const i=y*width+x,h=sample(x,y),z=h-water,r=relief(x,y)
  // The temperate import generator filters mountains by absolute elevation.
  if(peaks&&z>0&&h>=100&&h<1000&&r>=95){
   peaks[i]=255
   peakCount++
  }
  if(cover[i]&RIVER)riverCount++
  return temperateLevels[biome(z,r,cover[i],rivers)]
 },progress(0),signal)
 if(mountains)masks.mountains=grayPNG(width,height,8,(x,y)=>peaks[y*width+x],progress(1),signal)
 if(rivers)masks.rivers=grayPNG(width,height,8,(x,y)=>cover[y*width+x]&RIVER?255:0,progress(count-1),signal)
 if(mountains)coverage.mountains=peakCount/(width*height)
 if(rivers)coverage.rivers=riverCount/(width*height)
 return {masks,coverage}
}
