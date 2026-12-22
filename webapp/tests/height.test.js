import test from 'node:test'
import assert from 'node:assert/strict'
import {PNG} from 'pngjs'
import {initial,resizeToGame} from '../src/model.js'
import {scaleText,elevationFactor} from '../src/geometry.js'
import {heightBase,plan,resolution,sampler,encodeHeight,decodeTile,generate} from '../src/heights.js'
import strings from '../src/height-languages.json' with {type:'json'}

test('game to reality scale and restoring dimensions without rotation changes',()=>{
 const s={...initial,angle:123,span:40960}
 assert.equal(scaleText(s),'1:2')
 s.span=10240
 assert.equal(scaleText(s),'2:1')
 resizeToGame(s)
 assert.equal(scaleText(s),'1:1')
 assert.equal(s.angle,123)
 assert.deepEqual(resolution(s),[2561,5121])
 assert.deepEqual(resolution({...s,size:7,ratio:5}),[3201,16001])
 for(const dict of Object.values(strings))assert.deepEqual(Object.keys(dict),Object.keys(strings.de))
})
test('bilinear DEM sampling across four tiles and rotated axes',()=>{
 const list=[]
 for(let j=0;j<2;j++)for(let i=0;i<2;i++)list.push({i,j,values:new Float32Array(65536).fill(i+10*j)})
 const f=sampler({list,cx:1,cy:1,c:0,q:1,w:1,h:1},3,3)
 assert.equal(f(1,1),5.5)
 assert.equal(f(0,0),1)
 assert.equal(f(2,2),10)
})
test('rotated and date line selections include all border samples',()=>{
 for(const angle of [0,42,90,160,287]){
  const data=plan({...initial,angle,center:[-12,179.99],span:107000})
  for(const t of data.list)t.values=new Float32Array(65536).fill(42)
  const f=sampler(data,101,101)
  for(let i=0;i<=100;i++)for(const p of [[i,0],[0,i],[100,i],[i,100]])assert.ok(Math.abs(f(...p)-42)<1e-6)
 }
})
test('PNG grayscale 16 bit retains negative elevations, intermediate samples and endpoints',async()=>{
 const {png,min,max}=await encodeHeight(3,2,(x,y)=>x+3*y-2,()=>{},new AbortController().signal)
 const decoded=PNG.sync.read(Buffer.from(await png.arrayBuffer()),{skipRescale:true})
 assert.deepEqual([min,max,decoded.depth,decoded.colorType],[-2,3,16,0])
 for(let i=0;i<6;i++)assert.equal(decoded.data[4*i],i*13107)
})
test('TF3 import settings preserve sea level and land above deep bathymetry',async()=>{
 const samples=[-3100,-101,-100,-50,0,1,800,1594]
 const result=await encodeHeight(samples.length,1,x=>samples[x],()=>{},new AbortController().signal)
 const {min,max,water,png}=result
 assert.deepEqual([min,max,water],[-100,1594,0])
 assert.ok(heightBase(initial,result).endsWith('Heightmap-Min-100m_Max1594m_Wasser0m'))
 const pixels=PNG.sync.read(Buffer.from(await png.arrayBuffer()),{skipRescale:true}).data
 samples.forEach((value,i)=>{
  const decoded=min+pixels[4*i]*(max-min)/65535
  assert.ok(Math.abs(decoded-Math.max(-100,value))<.014)
 })
})
test('fully submerged terrain never produces a zero encoding range',async()=>{
 const {min,max}=await encodeHeight(2,2,()=>-500,()=>{},new AbortController().signal)
 assert.deepEqual([min,max],[-100,-99])
})

test('Terrarium decoder preserves raw channel fractions and rejects invalid tiles',()=>{
 const tile=new PNG({width:256,height:256})
 tile.data.set([128,12,128,255,127,254,64,255])
 const encoded=PNG.sync.write(tile,{colorType:2})
 assert.deepEqual([...decodeTile(encoded).slice(0,2)],[12.5,-1.75])
 const bad=new PNG({width:255,height:256})
 assert.throws(()=>decodeTile(PNG.sync.write(bad)),/failed/)
})

test('heightmap generates a named downloadable PNG entirely from public DEM tiles',async t=>{
 const tile=new PNG({width:256,height:256})
 for(let i=0;i<tile.data.length;i+=4)tile.data.set([128,73,128,255],i)
 const bytes=PNG.sync.write(tile,{colorType:2})
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  assert.match(url,/^https:\/\/s3\.amazonaws\.com\/elevation-tiles-prod\/terrarium\/\d+\/\d+\/\d+\.png$/)
  assert.equal(options.credentials,'omit')
  return new Response(bytes)
 })
 const s={...initial,size:0,ratio:1,span:4096,angle:18,lang:'de',region:'Test'}
 const progress=[]
 const result=await generate(s,n=>progress.push(n),new AbortController().signal)
 assert.equal(result.file,'Neidhard-TF3-Test-4096x4096m-Heightmap-Min73m_Max74m_Wasser0m.png')
 assert.equal(result.png.type,'image/png')
 assert.equal(progress.at(-1),98)
 const decoded=PNG.sync.read(Buffer.from(await result.png.arrayBuffer()),{skipRescale:true})
 assert.deepEqual([decoded.width,decoded.height,decoded.depth,decoded.colorType],[1025,1025,16,0])
 assert.equal(decoded.data.at(-4),32768)
})

test('cancelling during compression prevents a partial PNG result',()=>{
 const ctrl=new AbortController()
 assert.throws(()=>encodeHeight(256,128,()=>1,n=>{if(n>=70)ctrl.abort()},ctrl.signal),{name:'AbortError'})
})

test('vertical scale uses exact game metres for every size, ratio and rotation',()=>{
 for(let size=0;size<8;size++)for(let ratio=1;ratio<=5;ratio++){
  const s={...initial,size,ratio,angle:127}
  resizeToGame(s)
  assert.equal(elevationFactor(s),1)
  s.span*=4
  assert.equal(elevationFactor(s),0.25)
  s.span/=8
  assert.equal(elevationFactor(s),2)
 }
 const legacy={...initial,actualRatio:false,size:0,ratio:4,span:6144}
 assert.ok(Math.abs(elevationFactor(legacy)-Math.sqrt(4/3))<1e-12)
 const island={...initial,size:7,ratio:1,span:82493.92710975908}
 assert.equal(elevationFactor(island),28672/island.span)
})

test('heightmap scales land and water about sea level before clipping to the TF3 floor',async t=>{
 // Centre on a tile junction and use four flat quadrants with known heights.
 const quadrants=[-400,-120,0,600].map(m=>{
  const tile=new PNG({width:256,height:256})
  const pixel=[(m+32768)>>8,m&255,0,255]
  for(let i=0;i<tile.data.length;i+=4)tile.data.set(pixel,i)
  return PNG.sync.write(tile,{colorType:2})
 })
 t.mock.method(globalThis,'fetch',async url=>{
  const [z,x,y]=url.slice(0,-4).split('/').slice(-3).map(Number)
  const half=2**(z-1)
  return new Response(quadrants[Number(x>=half)+2*Number(y>=half)])
 })
 for(const [mapFactor,scaleHeights,factor] of [[0.5,undefined,0.5],[1,true,1],[2,true,2],[0.5,false,1],[2,false,1]]){
  const s={...initial,center:[0,0],size:0,ratio:1,span:4096/mapFactor,lang:'en',region:'Test'}
  const {min,max,water,file,png}=await generate(s,()=>{},new AbortController().signal,scaleHeights)
  assert.deepEqual([min,max,water],[-100,600*factor,0])
  assert.equal(file,'Neidhard-TF3-Test-4096x4096m-Heightmap-Min-100m_Max'+max+'m_Water0m.png')
  const {data,width,height}=PNG.sync.read(Buffer.from(await png.arrayBuffer()),{skipRescale:true})
  const offsets=[0,width-1,width*(height-1),width*height-1]
  const expected=[-100,Math.max(-100,-120*factor),0,600*factor]
  offsets.forEach((offset,i)=>{
   const actual=min+data[offset*4]*(max-min)/65535
   assert.ok(Math.abs(expected[i]-actual)<0.011)
  })
 }
})
