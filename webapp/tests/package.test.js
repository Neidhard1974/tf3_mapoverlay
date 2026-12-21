import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {build} from 'vite'
import {unzipSync,strFromU8} from 'fflate'
import {insertOverlay,patch} from '../src/patch.js'
import {initial} from '../src/model.js'
import {makeDDS} from '../src/dds.js'
import ui from '../src/languages.json' with {type:'json'}
import languages from '../src/install-languages.json' with {type:'json'}

test('offline shader tool rejects unknown files before changing them',async()=>{
 await assert.rejects(patch(new TextEncoder().encode('unrecognized'),''),/unknown/)
})

test('shader insertion requires unique sites and preserves T3 expressions',()=>{
 for(const t3 of [false,true]){
  const val=t3?'RBK_T3(color)':'color'
  const other=t3?'RBK_T3(overlay(col0, col.rgb))':'overlay(col0, col.rgb)'
  const example='vec3 getLevelColor(){pos = pos * doSizeoStrength.x;return '+val+';return '+other+';}'
  const out=insertOverlay(example,'// test',t3)
  assert.ok(out.startsWith('// test\nvec3 getLevelColor('))
  assert.ok(out.includes('vec2 neidhardXY=pos.xy;'))
  for(const expr of [val,other])assert.ok(out.includes('return NEIDHARD_MAP('+expr+');'))
  assert.throws(()=>insertOverlay(example+example,'',t3),/unknown/)
  assert.throws(()=>insertOverlay(example.replace('pos = ','a = '),'',t3),/unknown/)
 }
})

// Build in memory to cover Vite's production handling of the static templates
// without writing into dist or needing any installed TF3 files.
test('static bundle produces a complete, localized installation ZIP',async()=>{
 const root=fileURLToPath(new URL('../',import.meta.url))
 const result=await build({configFile:false,root,logLevel:'silent',build:{
  write:false,lib:{entry:'src/package.js',formats:['es'],fileName:'package'}
 }})
 const {code}=result[0].output.find(entry=>entry.type==='chunk'&&entry.isEntry)
 const {makePackage}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
 const dds=makeDDS()
 const s={...initial,size:7,ratio:5,lang:'ja',enabled:[true,false,true,false,false,false,true]}
 assert.throws(()=>makePackage(s,dds.subarray(0,128),{}),/invalid/)
 assert.throws(()=>makePackage({...s,enabled:Array(7).fill(false)},dds,{}),/invalid/)
 const bytes=makePackage(s,dds,{profile:'neidhard-bc1-v1'})
 const zip=unzipSync(bytes)
 const read=name=>strFromU8(zip[name])
 const dir='mods/Neidhard-TF3-MapOverlay/'
 const manifest=JSON.parse(read('install.json'))
 assert.equal(manifest.profile,'neidhard-bc1-v1')
 assert.equal(manifest.texture,dir+'content/terrain/maps.dds')
 assert.equal(manifest.language,'ja')
 assert.equal(manifest.mask,69)
 assert.equal(manifest.tag,760)
 assert.ok(Buffer.from(dds.buffer).equals(zip[manifest.texture]))
 assert.equal(Object.keys(zip).length,13)
 assert.equal(JSON.parse(read(dir+'mod.json')).modId,'neidhard_tf3_mapoverlay')
 assert.match(read(dir+'content/mod.script.lua'),/overlaySize=760\/4096/)
 assert.match(read(dir+'content/gui/map.script.lua'),/local available\s*=\s*69/)
 const guide=read('INSTALL.txt')
 assert.ok(guide.includes(ui.ja.size+' · '+ui.ja.giga))
 assert.ok(guide.includes(ui.ja.ratio+' · 1 : 5'))
 assert.ok(guide.includes(ui.ja.profile+' · 12800 × 64000 m'))
 assert.ok(guide.includes(languages.ja.instructions.slice(1).join('\r\n')))
 assert.equal(read('shader/overlay.glsl'),readFileSync(new URL('../../shader/overlay.glsl',import.meta.url),'utf8'))
 const page=read('Shader.html')
 assert.match(page,/<html lang="ja">/)
 assert.match(page,/download="level_color.fs.bak"/)
 assert.match(page,/download="level_color.fs"/)
 assert.ok(page.includes(readFileSync(new URL('../src/patch.js',import.meta.url),'utf8')))
 assert.doesNotMatch(page,/<script[^>]+src=|fetch\(|https?:\/\//)
})

test('the offline tool and manual are complete in each selectable language',()=>{
 assert.deepEqual(Object.keys(languages).sort(),Object.keys(ui).sort())
 for(const [lang,labels] of Object.entries(languages)){
  assert.deepEqual(Object.keys(labels).sort(),Object.keys(languages.en).sort(),lang)
  for(const [key,value] of Object.entries(labels)){
   if(key!=='instructions')assert.ok(value.trim(),lang+' '+key)
  }
  const manual=labels.instructions.join('\n')
  assert.doesNotMatch(manual+' '+labels.invalid,/backups\/|0\.bak/,lang)
  for(const expected of ['Shader.html','level_color.fs.bak','mods/Neidhard-TF3-MapOverlay','3493540/local/mods','level_color.fs']){
   assert.ok(manual.includes(expected),lang+' '+expected)
  }
 }
})
