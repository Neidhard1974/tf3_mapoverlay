// Embedded verbatim in the offline Shader.html. Keep this module self-contained.
const originalHash='aaa7f40998b01b7ab382cf8d8d24264a7696c9e8a76f530ef3b9fb6c21e0b431'
const t3Hash='4ca5986bd56374906fb9bf2b4477c5dfb7febac3989e3cad529144cf410307da'

export function insertOverlay(source,overlay,t3){
 const changes=[
  ['vec3 getLevelColor(',overlay+'\nvec3 getLevelColor('],
  ['pos = pos * doSizeoStrength.x;', 'vec2 neidhardXY=pos.xy;\n    pos = pos * doSizeoStrength.x;']
 ]
 for(const expr of ['color','overlay(col0, col.rgb)']){
  const val=t3?'RBK_T3('+expr+')':expr
  changes.push(['return '+val+';','return NEIDHARD_MAP('+val+');'])
 }
 for(const [before,after] of changes){
  if(source.split(before).length!==2)throw Error('unknown')
  source=source.replace(before,()=>after)
 }
 return source
}

export async function patch(bytes,overlay){
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 const digest=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')
 if(digest!==originalHash&&digest!==t3Hash)throw Error('unknown')
 const source=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)
 return new TextEncoder().encode(insertOverlay(source,overlay,digest===t3Hash))
}

export function attachPicker(overlay,labels){
 const picker=document.getElementById('picker')
 const status=document.getElementById('status')
 const backup=document.getElementById('backup')
 const download=document.getElementById('download')
 if(!globalThis.crypto?.subtle){
  picker.disabled=true
  status.textContent=labels.unsupported
  return
 }
 let patchURL
 picker.onchange=async()=>{
  if(backup.href)URL.revokeObjectURL(backup.href)
  if(patchURL)URL.revokeObjectURL(patchURL)
  backup.removeAttribute('href')
  download.removeAttribute('href')
  backup.onclick=null
  status.textContent=''
  const file=picker.files[0]
  if(!file)return
  try{
   if(file.size>2*1024*1024)throw Error('unknown')
   const bytes=await file.arrayBuffer()
   const result=await patch(bytes,overlay)
   if(picker.files[0]!==file)return
   backup.href=URL.createObjectURL(new Blob([bytes]))
   patchURL=URL.createObjectURL(new Blob([result]))
   backup.onclick=()=>{download.href=patchURL}
   status.textContent=file.name+' · '+labels.ready
  }catch{
   if(picker.files[0]===file)status.textContent=labels.invalid
  }
 }
}
