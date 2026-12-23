import test from 'node:test'
import assert from 'node:assert/strict'
import {unzipSync,strFromU8} from 'fflate'
import {PNG} from 'pngjs'
import {decode} from 'fast-png'
import {area,box,tile} from './terrain-fixture.js'
import {WOOD,ROCK,OPEN,WATER,RIVER} from '../src/biome-vectors.js'
import {generate,resolution} from '../src/heights.js'
import {makeMasks,lowerRivers} from '../src/temperate.js'
import {generateBundle} from '../src/biome-package.js'
import text from '../src/height-languages.json' with {type:'json'}

const opts={mountains:true,rivers:true,carve:false,water:0}
const signal=new AbortController().signal
const bytes=async blob=>new Uint8Array(await blob.arrayBuffer())
const extract=async result=>unzipSync(await bytes(result.zip))
const values=data=>[...new Set(data)].sort((a,b)=>a-b)

function mockMap(t,fail=false){
 const dem=new PNG({width:256,height:256})
 for(let i=0;i<dem.data.length;i+=4)dem.data.set([128,5,0,255],i)
 const heights=PNG.sync.write(dem,{colorType:2})
 const shapes=tile({landcover:[['wood',box(0,0,120,512)]],water:[['river',box(232,0,280,512)]]})
 const root='https://tiles.openfreemap.org/planet'
 t.mock.method(globalThis,'fetch',async url=>{
  if(url.endsWith('.png'))return new Response(heights)
  if(url===root){
   if(fail)return new Response('unavailable',{status:503})
   return Response.json({tiles:[root+'/{z}/{x}/{y}.pbf']})
  }
  assert.ok(url.startsWith(root+'/'))
  return new Response(shapes)
 })
}

test('temperate masks use exact editor grayscale levels at the heightmap vertices',async()=>{
 assert.deepEqual(resolution({...area,size:7,ratio:3}),[4097,12289])
 const width=513,height=65
 const terrain={width,height,sample:x=>x<64?-3:x<256?10:x<432?10+(x-256)*.8:151+(x-432)*2.5}
 const cover=new Uint8Array(width*height)
 cover.fill(WOOD,110,160)
 cover[200]=OPEN
 cover[4]=WATER
 cover[42]=RIVER
 cover[width*height-1]=ROCK
 const {masks}=makeMasks(terrain,cover,opts,()=>{},signal)
 for(const [name,blob] of Object.entries(masks)){
  const png=decode(await bytes(blob),{checkCrc:true})
  assert.deepEqual([png.width,png.height,png.depth,png.channels],[width,height,8,1])
  assert.deepEqual(values(png.data),name==='biomes'?[0,63,127,191,255]:[0,255])
  if(name==='biomes')assert.deepEqual([png.data[4],png.data[112],png.data[200],png.data.at(-1)],[0,127,63,255])
  if(name==='biomes')assert.equal(png.data[42],63) // Separate river layer, unlike the lake at x=4
  if(name==='rivers')assert.equal(png.data.indexOf(255),42)
  if(name==='mountains')assert.equal(png.data.at(-1),255)
 }
})
test('flat highlands stay distinct from peaks and terrain below water',async()=>{
 const terrain={width:31,height:17,sample:()=>650}
 const {masks:mask}=makeMasks(terrain,new Uint8Array(31*17),opts,()=>{},signal)
 assert.deepEqual(values(decode(await bytes(mask.mountains)).data),[0])
 assert.deepEqual(values(decode(await bytes(mask.biomes)).data),[63])
})
test('riverbed and banks are bounded, smoothly taper, preserve deep water and do not wrap rows',()=>{
 const width=17,height=13
 const cover=new Uint8Array(width*height)
 for(let y=0;y<height;y++)cover[y*width]=RIVER
 cover[width+1]=WATER
 const terrain={width,height,sample:(x,y)=>y===2?-7:y===3?15:7}
 const f=lowerRivers(terrain,cover,5,signal)
 assert.equal(f(0,0),3)
 assert.ok(f(1,0)>3&&f(1,0)<f(2,0)&&f(2,0)<7)
 assert.deepEqual([f(5,0),f(16,0),f(1,1),f(0,2),f(0,3)],[7,7,7,-7,15])
})

test('heightmap is byte-identical by default and the ZIP lists precisely the requested files',async t=>{
 mockMap(t)
 const s={...area,region:'Freiberg',lang:'de',enabled:Array(7).fill(false)}
 const progress=[]
 const result=await generateBundle(s,(p,phase)=>progress.push([p,phase]),signal,true,opts)
 const files=await extract(result)
 const single=await generate(s,()=>{},signal,true)
 const base=single.file.slice(0,-4)
 assert.equal(result.file,base+'-Temperate.zip')
 assert.deepEqual(result.coverage,{mountains:0,rivers:96*1024/(1025*1025)})
 assert.equal(result.zip.type,'application/zip')
 assert.deepEqual(Object.keys(files),['heightmaps/'+single.file,'biomes/'+base+'_biomes.png',
  'biomes/'+base+'_mountains.png','biomes/'+base+'_rivers.png','README.md'])
 assert.deepEqual(files['heightmaps/'+single.file],await bytes(single.png))
 const doc=strFromU8(files['README.md'])
 for(const path in files)if(path.endsWith('.png'))assert.ok(doc.includes(path))
 assert.ok(doc.includes(text.de.instructions[0]))
 assert.ok(doc.includes('Mindesthöhe · '+result.min+' m'))
 assert.ok(progress.every(([p],i)=>!i||p>=progress[i-1][0]))
 assert.ok(progress.some(([,stage])=>stage==='makeMasks'))
 const river=decode(files['biomes/'+base+'_rivers.png'])
 assert.equal(river.data[512*1025+512],255)
 assert.equal(river.data[512*1025+100],0)
})
test('adjusting an inland river changes the PNG, filename and import values together',async t=>{
 mockMap(t)
 const result=await generateBundle({...area,lang:'ja',region:'東京'},()=>{},signal,false,
  {...opts,carve:true,water:4,mountains:false})
 assert.deepEqual([result.min,result.max,result.water],[2,5,4])
 assert.ok(result.file.includes('Min2m_Max5m_'+text.ja.waterTag+'4m'))
 const files=await extract(result)
 assert.ok(!Object.keys(files).some(path=>path.endsWith('_mountains.png')))
 const doc=strFromU8(files['README.md'])
 assert.ok(doc.includes(text.ja.carveHint))
 const terrain=decode(files[Object.keys(files).find(key=>key.startsWith('heightmaps/'))])
 assert.equal(terrain.data[512*1025+512],0)
 assert.equal(terrain.data[512*1025+100],65535)
 assert.equal(terrain.depth,16)
 assert.equal(result.unchanged,false)
 const skipped=await generateBundle(area,()=>{},signal,false,{...opts,carve:true,water:-12})
 assert.equal(skipped.unchanged,true)
 assert.equal(skipped.min,5)
})
test('base biome only, cancellation, malformed options and failed vector source',async t=>{
 mockMap(t)
 const files=await extract(await generateBundle(area,()=>{},signal,true,{...opts,rivers:false,mountains:false}))
 assert.equal(Object.keys(files).length,3)
 assert.ok(!strFromU8(files['README.md']).includes('_rivers.png'))
 await assert.rejects(generateBundle(area,()=>{},signal,true,{...opts,carve:true,rivers:false}),/invalid/)
 await assert.rejects(generateBundle(area,()=>{},signal,true,{...opts,carve:true,water:NaN}),/invalid/)
 const ctrl=new AbortController()
 await assert.rejects(generateBundle(area,n=>{if(n>=75)ctrl.abort()},ctrl.signal,true,opts),{name:'AbortError'})
 t.mock.restoreAll()
 mockMap(t,true)
 await assert.rejects(generateBundle(area,()=>{},signal,true,opts),/vectorError/)
})

test('mountain eligibility uses the scaled absolute heights, independently of water offset',async()=>{
 const terrain={width:257,height:17,sample:x=>x<128?71:150}
 const {masks}=makeMasks(terrain,new Uint8Array(257*17),{...opts,water:70},()=>{},signal)
 assert.equal(decode(await bytes(masks.mountains)).data[128],255)
})
