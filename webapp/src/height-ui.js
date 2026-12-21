import {game} from './model.js'
import heightText from './height-languages.json'
import {scaleText,elevationFactor} from './geometry.js'

export const heightLabels=lang=>heightText[lang]
export function heightScale(s,el){
 const text=scaleText(s)
 el.textContent=text
 el.title=heightText[s.lang].scale+' · '+text
}

export async function exportHeight(snapshot,resolveRegion,t,dialog){
 const labels=heightText[snapshot.lang]
 let worker,url
 const relief=elevationFactor(snapshot).toLocaleString(snapshot.lang,{style:'percent',maximumSignificantDigits:5})
 const [width,height]=game(snapshot).map(n=>n/4+1)
 dialog.innerHTML=`<h2>${labels.heightTitle}</h2>
 <p>${width} × ${height} px · PNG 16 bit · ${labels.scale} ${scaleText(snapshot)}<br>${labels.reliefScale} · ${relief}</p>
 <progress max="100" value="0"></progress>
 <p id="heightStatus" role="status"></p><div id="heightResult"></div>
 <small><a target="_blank" rel="noopener" href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen Terrain Tiles · AWS Open Data</a></small>
 <footer><button id="cancel">${t.cancel}</button></footer>`
 const status=dialog.querySelector('#heightStatus'),out=dialog.querySelector('#heightResult')
 const close=dialog.querySelector('#cancel'),bar=dialog.querySelector('progress')
 close.onclick=()=>dialog.close()
 dialog.addEventListener('close',()=>{
  worker?.terminate()
  if(url)setTimeout(()=>URL.revokeObjectURL(url),60000)
 },{once:true})
 dialog.showModal()
 status.textContent=t.wait
 const active=()=>dialog.open&&status.isConnected
 function fail(code){
  worker?.terminate()
  if(!active())return
  status.textContent=t[code]||t.failed
  close.textContent=t.close
 }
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
   worker.terminate()
   status.textContent=t.done+' · 100%'
   close.textContent=t.close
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
   const save=document.createElement('button')
   save.id='ok'
   save.textContent=labels.downloadPNG
   save.onclick=()=>download.click()
   close.after(save)
  }
  worker.postMessage(snapshot)
 }catch{fail('failed')}
}
