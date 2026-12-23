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
 <fieldset id="heightOptions">
 <label class="heightChoice">
  <input type="checkbox" id="scaleHeights" checked autocomplete="off" aria-describedby="heightFactor">
  <span>${labels.scaleHeights}</span>
  <small id="heightFactor" aria-live="polite"></small>
 </label>
 <section class="biomePanel">
  <label class="biomeToggle">
   <input type="checkbox" id="includeBiomes" autocomplete="off" aria-controls="biomeOptions">
   <span>${labels.includeBiomes}</span><small>${labels.temperate} · ZIP</small>
  </label>
  <div id="biomeOptions" hidden>
   <div class="maskList">
    <span>✓ ${labels.biomes}</span>
    <label><input id="mountains" type="checkbox" checked autocomplete="off">${labels.mountains}</label>
    <label><input id="rivers" type="checkbox" checked autocomplete="off" aria-controls="riverOptions">${labels.rivers}</label>
   </div>
   <div id="riverOptions">
    <label class="riverToggle"><input id="carve" type="checkbox" autocomplete="off" aria-describedby="riverNote">${labels.carve}</label>
    <label id="levelField" hidden>${labels.waterLevel}
     <input id="riverLevel" type="number" step="1" value="0" min="-98" max="3177" autocomplete="off" required> m
    </label>
    <small id="riverNote"></small>
   </div>
  </div>
 </section>
 </fieldset>
 <progress max="100" value="0"></progress>
 <p id="heightStatus" role="status"></p><div id="heightResult"></div>
 <small><a target="_blank" rel="noopener" href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen Terrain Tiles · AWS Open Data</a><span id="vectorSources" hidden> · <a target="_blank" rel="noopener" href="https://openfreemap.org/">OpenFreeMap</a> · <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> · <a target="_blank" rel="noopener" href="https://openmaptiles.org/">© OpenMapTiles</a></span></small>
 <footer><button id="cancel">${t.cancel}</button><button id="ok">${t.start}</button></footer>`
 const status=dialog.querySelector('#heightStatus'),out=dialog.querySelector('#heightResult')
 const close=dialog.querySelector('#cancel'),bar=dialog.querySelector('progress')
 const scale=dialog.querySelector('#scaleHeights'),action=dialog.querySelector('#ok')
 const options=dialog.querySelector('#heightOptions'),bundle=dialog.querySelector('#includeBiomes')
 const mountains=dialog.querySelector('#mountains'),rivers=dialog.querySelector('#rivers')
 const carve=dialog.querySelector('#carve'),water=dialog.querySelector('#riverLevel')
 const active=()=>dialog.open&&status.isConnected

 function release(){
  if(!url)return
  const old=url
  url=null
  setTimeout(()=>URL.revokeObjectURL(old),60000)
 }
 function prepare(){
  release()
  dialog.querySelector('#biomeOptions').hidden=!bundle.checked
  dialog.querySelector('#vectorSources').hidden=!bundle.checked
  dialog.querySelector('#riverOptions').hidden=!rivers.checked
  dialog.querySelector('#levelField').hidden=!carve.checked
  dialog.querySelector('#riverNote').textContent=carve.checked?labels.carveHint:labels.riverHint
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
  action.disabled=options.disabled=false
  close.textContent=t.close
 }
 function fail(code){
  if(!active())return
  finish()
  status.textContent=t[code]||t.failed
 }
 async function start(){
  const adjust=bundle.checked&&rivers.checked&&carve.checked
  if(adjust&&!water.reportValidity())return
  const biomes=bundle.checked?{
   mountains:mountains.checked,rivers:rivers.checked,carve:adjust,water:adjust?water.valueAsNumber:0
  }:null
  action.disabled=options.disabled=true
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
    status.textContent=(labels[d.stage]||(d.percent<50?labels.loadDem:d.percent<70?labels.compute:labels.png))+' · '+d.percent+'%'
    if(!d.png&&!d.zip)return
    finish()
    status.textContent=t.done+' · 100%'
    out.innerHTML=`<h3>${labels.importTF}</h3>
     <dl class="importValues">
      <dt>${labels.low}</dt><dd>${d.min} m</dd>
      <dt>${labels.high}</dt><dd>${d.max} m</dd>
      <dt>${labels.waterLevel}</dt><dd>${d.water} m</dd>
     </dl><strong></strong><p>${d.zip?labels.copyZIP:labels.copyPNG}</p>`
    out.querySelector('strong').textContent=d.file
    if(d.coverage){
     const rows=out.querySelector('dl')
     for(const [key,fraction] of Object.entries(d.coverage)){
      const term=document.createElement('dt'),value=document.createElement('dd')
      term.textContent=labels[key]
      value.textContent=fraction.toLocaleString(snapshot.lang,{style:'percent',maximumSignificantDigits:3})
      rows.append(term,value)
     }
    }
    if(d.unchanged){
     const note=document.createElement('p')
     note.className='riverWarning'
     note.textContent=labels.unchanged
     out.prepend(note)
    }
    url=URL.createObjectURL(d.zip||d.png)
    const download=document.createElement('a')
    download.href=url
    download.download=d.file
    action.textContent=d.zip?t.download:labels.downloadPNG
    action.onclick=()=>download.click()
    action.scrollIntoView({block:'nearest'})
   }
   worker.postMessage({snapshot,scaleHeights:scale.checked,biomes})
  }catch{fail('failed')}
 }
 options.oninput=prepare
 close.onclick=()=>dialog.close()
 dialog.addEventListener('close',()=>{
  worker?.terminate()
  release()
 },{once:true})
 prepare()
 dialog.showModal()
}
