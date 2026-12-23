import Pbf from 'pbf'
import {initial,mpp} from '../src/model.js'

// Offline, real MVT commands. Coordinates are relative to the selected square,
// the middle half of tile 8192/8192 at z14, unless the test overrides offset.
const n=2**14,lat=Math.atan(Math.sinh(-Math.PI/n))*180/Math.PI
const area={...initial,size:0,ratio:1,center:[lat,180/n],span:mpp(lat,14)*128}
const box=(x,y,r,b)=>[[x,y],[r,y],[r,b],[x,b]]
function tile(layers,offset=256){
 const out=new Pbf()
 for(const [name,features] of Object.entries(layers))out.writeMessage(3,(_,layer)=>{
  layer.writeVarintField(15,2)
  layer.writeStringField(1,name)
  layer.writeVarintField(5,1024)
  layer.writeStringField(3,'class')
  for(const [index,[kind,...rings]] of features.entries()){
   layer.writeMessage(4,(value,v)=>v.writeStringField(1,value),kind)
   layer.writeMessage(2,(_,f)=>{
    f.writePackedVarint(2,[0,index])
    const line=name==='waterway'
    f.writeVarintField(3,line?2:3)
    const commands=[]
    let x=0,y=0
    const zigzag=v=>v<0?-2*v-1:2*v
    for(const ring of rings){
     for(const [i,[u,v]] of ring.entries()){
      if(i===0)commands.push(9)
      if(i===1)commands.push(8*(ring.length-1)+2)
      const nx=u+offset,ny=v+offset
      commands.push(zigzag(nx-x),zigzag(ny-y))
      x=nx;y=ny
     }
     if(!line)commands.push(15)
    }
    f.writePackedVarint(4,commands)
   })
  }
 })
 return out.finish()
}

export {n,area,box,tile}
