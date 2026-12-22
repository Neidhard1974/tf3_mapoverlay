import {game} from './model.js'
import heightText from './height-languages.json'
import {scaleText,elevationFactor} from './geometry.js'

export const heightLabels=lang=>heightText[lang]
export function heightScale(s,el){
 const text=scaleText(s)
 el.textContent=text
 el.title=heightText[s.lang].scale+' · '+text
}

export function exportHeight(snapshot,resolveRegion,t,dialog){
 const labels=heightText[snapshot.lang]
 let worker,url
 const [width,height]=game(snapshot).map(n=>n/4+1)
 dialog.innerHTML=`<h2>${labels.heightTitle}</h2>
 <p>${width} × ${height} px · PNG 16 bit · ${labels.scale} ${scaleText(snapshot)}</p>
 <label class="heightChoice">
  <input type="checkbox" id="scaleHeights" checked autocomplete="off" aria-describedby="heightFactor">
  <span>${labels.scaleHeights}</span>
  <small id="heightFactor" aria-live="polite"></small>
 </label>
 <progress max="100" value="0"></progress>
 <p id="heightStatus" role="status"></p><div id="heightResult"></div>
 <small><a target="_blank" rel="noopener" href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen Terrain Tiles · AWS Open Data</a></small>
 <footer><button id="cancel">${t.cancel}</button><button id="ok">${t.start}</button></footer>`
 const status=dialog.querySelector('#heightStatus'),out=dialog.querySelector('#heightResult')
 const close=dialog.querySelector('#cancel'),bar=dialog.querySelector('progress')
 const scale=dialog.querySelector('#scaleHeights'),action=dialog.querySelector('#ok')
 const active=()=>dialog.open&&status.isConnected

 function release(){
  if(!url)return
  const old=url
  url=null
  setTimeout(()=>URL.revokeObjectURL(old),60000)
 }
 function prepare(){
  release()
  out.replaceChildren()
  bar.value=0
  status.textContent=t.ready
  const factor=elevationFactor(snapshot,scale.checked)
  const relief=factor.toLocaleString(snapshot.lang,{style:'percent',maximumSignificantDigits:5})
  dialog.querySelector('#heightFactor').textContent=labels.reliefScale+' · '+relief
  close.textContent=t.cancel
  action.textContent=t.start
  action.onclick=start
 }
 function finish(){
  worker?.terminate()
  worker=null
  action.disabled=scale.disabled=false
  close.textContent=t.close
 }
 function fail(code){
  if(!active())return
  finish()
  status.textContent=t[code]||t.failed
 }
 async function start(){
  action.disabled=scale.disabled=true
  status.textContent=t.wait
  bar.value=0
  try{
   await resolveRegion(snapshot)
   if(!active())return
   worker=new Worker(new URL('./height-worker.js',import.meta.url),{type:'module'})
   worker.onerror=()=>fail('failed')
   worker.onmessage=({data:d})=>{
    if(!active())return
    if(d.error)return fail(d.error)
    bar.value=d.percent
    status.textContent=(d.percent<50?labels.loadDem:d.percent<70?labels.compute:labels.png)+' · '+d.percent+'%'
    if(!d.png)return
    finish()
    status.textContent=t.done+' · 100%'
    out.innerHTML=`<h3>${labels.importTF}</h3>
     <dl class="importValues">
      <dt>${labels.low}</dt><dd>${d.min} m</dd>
      <dt>${labels.high}</dt><dd>${d.max} m</dd>
      <dt>${labels.waterLevel}</dt><dd>${d.water} m</dd>
     </dl><strong></strong><p>${labels.copyPNG}</p>`
    out.querySelector('strong').textContent=d.file
    url=URL.createObjectURL(d.png)
    const download=document.createElement('a')
    download.href=url
    download.download=d.file
    action.textContent=labels.downloadPNG
    action.onclick=()=>download.click()
   }
   worker.postMessage({snapshot,scaleHeights:scale.checked})
  }catch{fail('failed')}
 }
 scale.onchange=prepare
 close.onclick=()=>dialog.close()
 dialog.addEventListener('close',()=>{
  worker?.terminate()
  release()
 },{once:true})
 prepare()
 dialog.showModal()
}
