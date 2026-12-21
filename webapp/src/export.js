import {tiles} from './geometry.js'
import {VectorTile} from '@mapbox/vector-tile'
import Pbf from 'pbf'
import {makePackage} from './package.js'
import {vectorTemplate,loadTile} from './sources.js'
import {atlas,spanXY,game,mpp,layers} from './model.js'
import {makeDDS,encode} from './dds.js'
const progress=(msg,percent)=>postMessage({msg,percent:Math.round(percent)})
async function load(s,satellite,base,gain){
 const target=s.span/atlas(s.ratio).h
 let z=14
 if(satellite)while(z>2&&mpp(s.center[0],z-1)<=target)z--
 let data=tiles(s,z)
 while(data.list.length>(satellite?256:60)&&z>2)data=tiles(s,--z)
 if(data.list.length>256)throw Error('limit')
 let count=0,total=0
 const template=satellite?null:await vectorTemplate()
 const pending=data.list.slice()
 async function next(){
 while(pending.length){
 const tile=pending.shift()
 const b=await loadTile(tile.path,template);total+=b.byteLength
 if(total>50000000)throw Error('limit')
 tile.content=satellite?await createImageBitmap(new Blob([b],{type:'image/jpeg'})):new VectorTile(new Pbf(new Uint8Array(b)))
 progress(satellite?'sat':'vector',base+gain*(++count/data.list.length))
 }}
 await Promise.all([next(),next(),next()])
 return {...data,z}
}
const styles=[
 ['transportation','#ffb000',f=>!['rail','transit','ferry','aerialway','pier','path'].includes(f.class)],
 ['transportation','#f044e8',f=>['rail','transit'].includes(f.class)],
 ['water waterway','#00acff',()=>true],
 ['landcover landuse','#318459',f=>['wood','forest'].includes(f.class)],
 ['landuse','#4488ff',f=>['residential','industrial','commercial','retail'].includes(f.class)],
 ['place','#ffffff',f=>['city','town','village','hamlet','suburb'].includes(f.class)]]
function paint(ctx,W,H,data,id,lang){
 const {w,h,c,q,cx,cy,list}=data
 const points=[]
 for(const {i,j,content} of list){
 const x=i-cx,y=j-cy
 const point=(u,v)=>[W*(.5+((x+u)*c+(y+v)*q)/w),H*(.5+((y+v)*c-(x+u)*q)/h)]
 if(id===6){
 ctx.save();ctx.setTransform(W*c/w,-H*q/h,W*q/w,H*c/h,...point(0,0))
 ctx.drawImage(content,0,0,1+1.1*w/W,1+1.1*h/H);ctx.restore();content.close();continue
 }
 const [names,color,accept]=styles[id]
 ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineJoin='round';ctx.lineCap='round'
 for(const n of names.split(' ')){
 const layer=content.layers[n];if(!layer)continue
 for(let k=0;k<layer.length;k++){
 const feature=layer.feature(k),p=feature.properties
 if(!accept(p))continue
 const shape=feature.loadGeometry(),e=feature.extent
 if(id===5){
 const a=shape[0][0]
 if(a.x>=0&&a.x<e&&a.y>=0&&a.y<e)points.push([...point(a.x/e,a.y/e),p['name:'+lang]||p.name,+p.rank||10]);continue
 }
 ctx.beginPath()
 for(const ring of shape){
 for(let a=0;a<ring.length;a++){
 const xy=point(ring[a].x/e,ring[a].y/e)
 if(!a)ctx.moveTo(...xy);else ctx.lineTo(...xy)
 }
 if(feature.type===3)ctx.closePath()
 }
 if(feature.type===3)ctx.fill('evenodd')
 else if(feature.type===2){ctx.lineWidth=['primary','motorway','trunk'].includes(p.class)?3:1.55;ctx.stroke()}
 }
 }
 }
 const used=[]
 for(const [x,y,text,rank] of points.sort((a,b)=>a[3]-b[3])){
 if(!text||x<0||x>W||y<0||y>H)continue
 const size=rank<6?28:18
 ctx.font='bold '+size+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
 const half=ctx.measureText(text).width/2+6
 if(used.some(([u,v,r])=>Math.abs(u-x)<r+half&&Math.abs(v-y)<size+8))continue
 used.push([x,y,half]);ctx.lineWidth=5;ctx.strokeStyle='#101420';ctx.fillStyle='#fff'
 ctx.strokeText(text,x,y);ctx.fillText(text,x,y)
 }
}
self.onmessage=async({data:s})=>{
 try{
 progress('wait',1)
 const dds=makeDDS(),layout=atlas(s.ratio),{w,h,dx,dy,cols}=layout
 const vector=s.enabled.slice(0,6).some(Boolean)?await load(s,false,2,43):null
 const earth=s.enabled[6]?await load(s,true,45,10):null
 const canv=new OffscreenCanvas(w,h),ctx=canv.getContext('2d',{willReadFrequently:true})
 for(let i=0;i<7;i++){
 if(!s.enabled[i])continue
 progress('compress',55+5*i)
 ctx.fillStyle='#808080';ctx.fillRect(0,0,w,h)
 paint(ctx,w,h,i===6?earth:vector,i,s.lang)
 encode(dds,ctx,(i%cols)*dx+4,Math.floor(i/cols)*dy+4,w,h)
 }
 progress('package',94)
 const meta={version:1,satelliteZoom:earth?.z,profile:'neidhard-bc1-v1',game:game(s),center:s.center,span:spanXY(s),angle:s.angle,layout,layers:layers.filter((_,i)=>s.enabled[i]),attribution:'OpenFreeMap / © OpenMapTiles / © OpenStreetMap contributors (ODbL) https://www.openstreetmap.org/copyright'+(earth?' • EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024) · cropped, rotated and resampled · CC BY-NC-SA 4.0 https://creativecommons.org/licenses/by-nc-sa/4.0/':'')}
 const zip=makePackage(s,dds,meta)
 postMessage({zip:new Blob([zip],{type:'application/zip'}),msg:'done',percent:100})
 }catch(e){postMessage({error:e.message==='limit'?'limit':'failed'})}
}