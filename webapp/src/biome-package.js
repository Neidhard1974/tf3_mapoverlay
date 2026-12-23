import {Zip,ZipPassThrough} from 'fflate'
import ui from './languages.json' with {type:'json'}
import text from './height-languages.json' with {type:'json'}
import {validate,game,sizes} from './model.js'
import {loadTerrain,encodeHeight,heightBase} from './heights.js'
import {landCover} from './biome-vectors.js'
import {makeMasks,lowerRivers} from './temperate.js'

function guide(s,values,options,paths){
 const t=ui[s.lang],l=text[s.lang]
 const items=Object.entries(paths).map(([key,path])=>'- '+l[key]+' · `'+path+'`')
 return [
  "# Neidhard's TF3-MapOverlay · "+l.temperate,'',
  ...l.instructions.map((line,i)=>(i+1)+'. '+line),'',
  '## '+l.importTF,'',
  '- '+t.size+' · '+t[sizes[s.size]]+' · '+game(s).join(' × ')+' m',
  '- '+t.ratio+' · 1 : '+s.ratio,
  '- '+l.low+' · '+values.min+' m',
  '- '+l.high+' · '+values.max+' m',
  '- '+l.waterLevel+' · '+values.water+' m',
  '',...items,'',
  ...(options.rivers?[options.carve?l.carve+' — '+l.carveHint:l.riverHint,'']:[]),
  '[Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) · '+
  '[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · '+
  '[OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/)',''
 ].join('\r\n')
}

// PNG streams are already compressed. Store them without another deflate pass
// or a second full-size input buffer for the ZIP.
async function pack(files,signal){
 const parts=[]
 const zip=new Zip((error,bytes)=>{
  if(error)throw error
  parts.push(bytes)
 })
 for(const [path,blob] of Object.entries(files)){
  const entry=new ZipPassThrough(path)
  zip.add(entry)
  const reader=blob.stream().getReader()
  while(true){
   signal.throwIfAborted()
   const {done,value}=await reader.read()
   if(done)break
   entry.push(value,false)
  }
  entry.push(new Uint8Array(),true)
 }
 zip.end()
 return new Blob(parts,{type:'application/zip'})
}

export async function generateBundle(input,report,signal,scaleHeights,options){
 const s=validate(input)
 const {mountains,rivers,carve,water}=options
 if(![mountains,rivers,carve].every(v=>typeof v==='boolean')||
    (carve&&!rivers)||(!carve&&water!==0)||!Number.isInteger(water)||water< -98||water>3177)throw Error('invalid')
 const terrain=await loadTerrain(s,n=>report(n*.6,'loadDem'),signal,scaleHeights)
 const {width,height}=terrain
 let cover
 try{
  cover=await landCover(s,width,height,f=>report(30+20*f,'loadCover'),signal)
 }catch(e){
  signal.throwIfAborted()
  if(e.message==='limit')throw e
  throw Error('vectorError',{cause:e})
 }
 report(50,'compute')
 const original=terrain.sample
 if(carve)terrain.sample=lowerRivers(terrain,cover,water,signal)
 const heights=encodeHeight(width,height,terrain.sample,
  n=>report(50+(n-50)*.5,n<70?'compute':'png'),signal)
 const values={min:heights.min,max:heights.max,water}
 const base=heightBase(s,values)
 report(75,'makeMasks')
 const {masks,coverage}=makeMasks(terrain,cover,options,f=>report(75+22*f,'makeMasks'),signal)
 const paths={height:'heightmaps/'+base+'.png'}
 const files={[paths.height]:heights.png}
 for(const [key,png] of Object.entries(masks)){
  paths[key]='biomes/'+base+'_'+key+'.png'
  files[paths[key]]=png
 }
 files['README.md']=new Blob([guide(s,values,options,paths)])
 report(98,'zip')
 const zip=await pack(files,signal)
 return {...values,zip,coverage,unchanged:carve&&terrain.sample===original,file:base+'-Temperate.zip'}
}
