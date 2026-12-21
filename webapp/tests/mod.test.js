import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const read=name=>fs.readFileSync(new URL('../../mod/'+name,import.meta.url),'utf8')
test('TF3 UI and mod list have all eight languages and both Chinese variants',()=>{
 const text=JSON.parse(read('strings.json'))
 const info=JSON.parse(read('_metadata/modinfo.json'))
 for(const lang of ['en','de','fr','es','zh_CN','zh_TW','ja','ko','ru']){
  const entry=lang==='en'?info:info.localization[lang]
  const labels=text[lang]
  assert.equal(entry.name,info.name)
  assert.equal(entry.summary,labels.NEIDHARD_TF3_TITLE)
  assert.deepEqual(Object.keys(labels).sort(),Object.keys(text.en).sort())
  for(const name of ['TITLE','ALL','ERROR',...Array.from({length:7},(_,i)=>'LAYER_'+(i+1))]){
   assert.ok(labels['NEIDHARD_TF3_'+name]?.trim(),lang+' '+name)
  }
 }
})
test('installer uses numeric layer mask, independent of browser language',()=>{
 const source=read('content/gui/map.script.lua')
 assert.deepEqual(source.match(/@@\w+@@/g),['@@MASK@@'])
 for(let mask=0;mask<=127;mask++){
  const base=Math.fround(1200+(256+mask)/512)
  assert.equal((base%1)*512-256,mask)
 }
})
