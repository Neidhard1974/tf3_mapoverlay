import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,validate} from '../src/model.js'
import {readSettings} from '../src/settings.js'

const storage=()=>{const data=new Map();return {
 getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k),data
}}
const paths={game:'game-test',mods:'mods-test',work:'work-test'}

test('fresh sessions start without paths',()=>{
 const first=storage()
 assert.deepEqual(readSettings(first),initial)
 assert.equal(first.data.size,0)
 for(const k of Object.keys(paths))assert.equal(Object.hasOwn(initial,k),false)
})
test('retired directory storage is cleared without resetting the map',()=>{
 const local=storage()
 local.setItem('tf3.paths.v1',JSON.stringify(paths))
 local.setItem('tf3',JSON.stringify({...initial,...paths,angle:71}))
 assert.deepEqual(readSettings(local),{...initial,angle:71})
 assert.deepEqual(JSON.parse(local.getItem('tf3')),{...initial,angle:71})
 assert.equal(local.getItem('tf3.paths.v1'),null)
})
test('importing old JSON excludes all path fields from future exports',()=>{
 const s=validate({...initial,...paths,angle:42})
 assert.deepEqual(s,{...initial,angle:42})
 assert.deepEqual(validate(JSON.parse(JSON.stringify(s))),s)
})
