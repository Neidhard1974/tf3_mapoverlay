import test from 'node:test'
import assert from 'node:assert/strict'
import {n,area,box,tile} from './terrain-fixture.js'
import {landCover,WOOD,OPEN,ROCK,RIVER,WATER} from '../src/biome-vectors.js'
import {mpp} from '../src/model.js'

function serve(t,get){
 const root='https://tiles.openfreemap.org/planet'
 const calls=[]
 t.mock.method(globalThis,'fetch',async (url,opts)=>{
  assert.equal(opts.credentials,'omit')
  if(url===root)return Response.json({tiles:[root+'/{z}/{x}/{y}.pbf']})
  const key=url.slice(root.length+1,-4).split('/').map(Number)
  calls.push(key)
  return new Response(get(...key))
 })
 return calls
}
const generate=(s=area,report=()=>{},signal=new AbortController().signal)=>landCover(s,513,513,report,signal)

test('land cover retains polygon holes, mixed flags and exact endpoint registration',async t=>{
 const bytes=tile({
  landcover:[['wood',box(-10,-10,380,530),box(100,100,200,200).reverse()],
   ['rock',box(480,0,520,520)],['grass',box(405,400,460,470)]],
  landuse:[['residential',box(250,40,450,200)],['farmland',box(390,300,450,350)]]
 })
 const calls=serve(t,()=>bytes),progress=[]
 const data=await generate(area,p=>progress.push(p))
 assert.deepEqual(calls,[[14,8192,8192]])
 assert.ok(data instanceof Uint8Array)
 assert.equal(data.length,513*513)
 const at=(x,y)=>data[y*513+x]
 assert.equal(at(0,0),WOOD)
 assert.equal(at(99,100),WOOD)
 assert.equal(at(100,100),0)
 assert.equal(at(200,100),WOOD)
 assert.equal(at(260,100),WOOD|OPEN)
 assert.equal(at(400,325),OPEN)
 assert.equal(at(420,420),OPEN)
 assert.equal(at(479,511),0)
 assert.equal(at(480,511),ROCK)
 assert.equal(at(512,512),ROCK)
 assert.equal(progress[0],0)
 assert.equal(progress.at(-1),1)
 assert.deepEqual(progress,progress.toSorted((a,b)=>a-b))
})

test('river areas and centre lines exclude still water, canals and smaller waterways',async t=>{
 const bytes=tile({
  water:[['river',box(200,250,300,253)],['lake',box(224,220,288,280)],
   ['river',box(384,256,448,257)],['ocean',box(450,215,530,320)],['canal',box(100,100,130,130)]],
  waterway:[['river',[[0,256],[512,256]]],['stream',[[0,128],[512,128]]],['canal',[[0,64],[512,64]]]]
 })
 serve(t,()=>bytes)
 const data=await generate(),at=(x,y)=>data[y*513+x]
 assert.equal(at(64,256),RIVER)
 assert.equal(at(208,251),RIVER)
 assert.equal(at(256,251),WATER)
 assert.equal(at(256,256),WATER)
 assert.equal(at(500,256),WATER)
 assert.equal(at(400,256),RIVER)
 assert.equal(at(400,255),0) // Known banks override the centre line's fallback width.
 assert.equal(at(20,64),0)
 assert.equal(at(20,128),0)
 assert.equal(at(120,120),WATER)
 assert.ok(data.every(f=>f===0||f===RIVER||f===WATER))
 const zoom=await generate({...area,span:area.span/2})
 const count=(d,x)=>Array.from({length:513},(_,y)=>d[y*513+x]).filter(v=>v===RIVER).length
 assert.equal(count(data,64),3)
 assert.equal(count(zoom,64),7)
})

test('wrapped requests and rotated unwrapped tile coordinates align at the date line',async t=>{
 const calls=serve(t,(z,x,y)=>{
  const kind=(x===0?['wood','grass']:['rock','forest'])[Number(y===n/2)]
  return tile({landcover:[[kind,box(0,0,1024,1024)]]},0)
 })
 const s={...area,center:[0,180],span:mpp(0,14)*256,angle:90}
 const data=await landCover(s,41,41,()=>{},new AbortController().signal)
 assert.equal(calls.length,4)
 assert.deepEqual(new Set(calls.map(c=>c[1])),new Set([0,n-1]))
 assert.deepEqual([data[0],data[40],data[40*41],data.at(-1)],[WOOD,OPEN,ROCK,WOOD])
 assert.ok(data.every(f=>[WOOD,ROCK,OPEN].includes(f)))
 const spun=await generate({...s,angle:37})
 assert.ok(spun.every(f=>[WOOD,ROCK,OPEN].includes(f)))
})

test('bounded vector requests on a large area and no requests after early cancellation',async t=>{
 const empty=tile({landuse:[]})
 const calls=serve(t,()=>empty)
 const ctrl=new AbortController()
 ctrl.abort()
 await assert.rejects(generate(area,()=>{},ctrl.signal),{name:'AbortError'})
 assert.equal(calls.length,0)
 const data=await landCover({...area,angle:23,span:1000000},42,48,()=>{},new AbortController().signal)
 assert.ok(data.every(f=>f===0))
 assert.ok(calls.length>0&&calls.length<=60)
 assert.ok(calls.every(([z])=>z<14))
})
