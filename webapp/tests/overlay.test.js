import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {initial,atlas,game,validate,flags} from '../src/model.js'
import {makeDDS,encode} from '../src/dds.js'
test('40 game sizes and all seven atlas rectangles match GLSL',()=>{
 const source=fs.readFileSync(new URL('../../shader/overlay.glsl',import.meta.url),'utf8')
 for(let size=0;size<8;size++)for(let ratio=1;ratio<=5;ratio++){
 const [x,y]=game({size,ratio}),{w,h,cols,dx,dy}=atlas(ratio)
 assert.ok(source.includes('vec2('+x+'.0,'+y+'.0)'))
 assert.ok(source.includes('vec4('+[w,h,dx,dy].join(',')+')'))
 assert.equal(w*ratio,h)
 for(const n of [w,h,dx,dy])assert.equal(n%4,0)
 for(let i=0;i<7;i++){
 assert.ok((i%cols)*dx+4+w<=8192)
 assert.ok(Math.floor(i/cols)*dy+4+h<=8192)
 }
 }
})
test('settings contain no payload and reject invalid ranges',()=>{
 assert.deepEqual(validate({...initial,dds:42}),initial)
 for(const values of [{size:8},{lang:'xx'},{zoom:-1},{center:[89,0]},{ratio:6},{enabled:[1]}])assert.throws(()=>validate({...initial,...values}))
 for(let n=0;n<128;n++)assert.equal(flags({enabled:initial.enabled.map((_,i)=>Boolean(n&1<<i))}),n)
})
test('eight locales have complete keys',()=>{
 const locales=JSON.parse(fs.readFileSync(new URL('../src/languages.json',import.meta.url)))
 assert.equal(Object.keys(locales).length,8)
 for(const l of Object.values(locales)){
 assert.deepEqual(Object.keys(l),Object.keys(locales.de))
 assert.ok(Object.values(l).every(x=>x.length))
 }
})
test('DDS header, BC1 pixel offset and untouched padding',()=>{
 const data=makeDDS(),b=Buffer.from(data.buffer)
 assert.equal(b.length,33554560)
 assert.equal(b.toString('ascii',84,88),'DXT1')
 const pixel=new Uint8Array(64)
 for(let i=0;i<64;i+=4)pixel[i]=255
 encode(data,{getImageData(){return {data:pixel}}},4,4,4,4)
 assert.equal(b.readUInt16LE(128),0x8410)
 assert.equal(b.readUInt16LE(128+8192*2+8),0xf800)
})
