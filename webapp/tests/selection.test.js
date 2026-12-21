import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,game,validate,resizeToGame,spanXY,fileBase} from '../src/model.js'

test('all 40 formats reset to world dimensions while preserving rotation and center',()=>{
 for(let size=0;size<8;size++)for(let ratio=1;ratio<=5;ratio++){
  const s={...initial,size,ratio,angle:37,span:50251,actualRatio:false}
  resizeToGame(s)
  assert.deepEqual(spanXY(s),game(s))
  assert.equal(s.angle,37)
  assert.deepEqual(s.center,initial.center)
  s.span*=2
  assert.deepEqual(spanXY(validate(s)),game(s).map(x=>2*x))
 }
})
test('old custom frames preserve the original nominal ratio',()=>{
 const s={...initial,size:0,ratio:4,span:20000}
 delete s.actualRatio
 delete s.region
 assert.deepEqual(spanXY(validate(s)),[5000,20000])
})
test('shared regional names support Unicode, reject path separators and fall back to coordinates',()=>{
 const s={...initial,region:'../São Paulo : 東京 /'}
 assert.equal(fileBase(validate(s)),'Neidhard-TF3-São-Paulo-東京-10240x20480m')
 assert.match(fileBase({...initial,center:[-12,-77]}),/12.0000S-77.0000W/)
})