import test from 'node:test'
import assert from 'node:assert/strict'
import {PNG} from 'pngjs'
import {initial,resizeToGame} from '../src/model.js'
import {scaleText} from '../src/geometry.js'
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
 const s={...initial,size:0,ratio:1,span:100,angle:18,lang:'de',region:'Test'}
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
