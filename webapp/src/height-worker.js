import {generate} from './heights.js'

self.onmessage=async({data})=>{
 const ctrl=new AbortController()
 let last=-1
 const report=value=>{
  const percent=Math.floor(value)
  if(percent<=last)return
  last=percent
  postMessage({percent})
 }
 try{
  report(0)
  const result=await generate(data.snapshot,report,ctrl.signal,data.scaleHeights)
  postMessage({...result,percent:100})
 }catch(e){
  ctrl.abort()
  postMessage({error:['invalid','limit'].includes(e.message)?e.message:'failed'})
 }
}
