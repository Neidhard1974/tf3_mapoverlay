import {generate} from './heights.js'

import {generateBundle} from './biome-package.js'

self.onmessage=async({data})=>{
 const ctrl=new AbortController()
 let last=-1
 const report=(value,stage)=>{
  const percent=Math.floor(value)
  if(percent<=last)return
  last=percent
  postMessage({percent,stage})
 }
 try{
  report(0)
  const run=data.biomes?generateBundle:generate
  const result=await run(data.snapshot,report,ctrl.signal,data.scaleHeights,data.biomes)
  postMessage({...result,percent:100})
 }catch(e){
  ctrl.abort()
  postMessage({error:['invalid','limit','vectorError'].includes(e.message)?e.message:'failed'})
 }
}
