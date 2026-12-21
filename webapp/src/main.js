import L from 'leaflet'
import {readSettings} from './settings.js'
import {searchPlaces,lookupRegion} from './sources.js'
import 'leaflet/dist/leaflet.css'
import './style.css'
import './height.css'
import {heightLabels,heightScale,exportHeight} from './height-ui.js'
import {createIcons, Save,Mountain,FolderOpen,Globe,ChevronDown,Layers,Search,Plus,Minus,LocateFixed,RotateCcw,RotateCw,Move,Box,Ratio,FileDown,ArrowUpRight} from 'lucide'
import strings from './languages.json'
import {sizes,initial,validate,game,spanXY,clamp,mpp,flags,resizeToGame,fileBase,cleanRegion} from './model.js'

const $=q=>document.querySelector(q), ui=$('#ui'), dialog=$('dialog')
const icon=n=>'<i data-lucide="'+n+'"></i>'
const icons=()=>createIcons({icons:{Save,Mountain,FolderOpen,Globe,ChevronDown,Layers,Search,Plus,Minus,LocateFixed,RotateCcw,RotateCw,Move,Box,Ratio,FileDown,ArrowUpRight}})
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const labels=['road','rail','water','forest','places','names','satellite']
let s={...initial,enabled:[...initial.enabled]},t,worker,timer,fetchSearch
try{s=readSettings(localStorage)}catch{}
const map=L.map('map',{zoomControl:false,zoomAnimation:false,worldCopyJump:true,minZoom:2,maxZoom:19,attributionControl:false}).setView(s.view,s.zoom)
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(map)
L.control.attribution({prefix:false}).addAttribution('<a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a>').addTo(map)
L.control.scale({imperial:false,position:'bottomleft'}).addTo(map)
function persist(){
 const c=map.getCenter().wrap()
 s.view=[c.lat,c.lng];s.zoom=map.getZoom()
 try{localStorage.setItem('tf3',JSON.stringify(s))}catch{}
}
const toast=msg=>{clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',4500)}
const btn=(id,i,label=t[id])=>`<button id="${id}" aria-label="${esc(t[id]||label)}" title="${esc(t[id]||label)}">${icon(i)}<span>${label}</span></button>`
const tool=(id,i)=>`<button id="${id}" title="${t[id]}" aria-label="${t[id]}">${icon(i)}</button>`
const select=(id,list,v)=>`<span class="select-wrap"><select id="${id}" aria-label="${t[id]}">${list.map(([k,a])=>`<option value="${k}" ${k==v?'selected':''}>${a}</option>`).join('')}</select>${icon('chevron-down')}</span>`
const format=v=>new Intl.NumberFormat(s.lang,{maximumFractionDigits:2}).format(v/1000)
const dimensions=a=>a.map(format).join(' × ')+' km'
function render(){
 t={...strings[s.lang],...heightLabels(s.lang)};document.documentElement.lang=s.lang
 ui.innerHTML=`<header><div class="brand"><img src="${import.meta.env.BASE_URL}mark.svg" alt=""><b>Neidhard's <span>TF3-MapOverlay</span></b></div>
 <nav>${btn('save','save')}${btn('load','folder-open')}</nav>
 <label class="locale">${icon('globe')}${select('lang',Object.entries(strings).map(([k,a])=>[k,a.lang]),s.lang)}</label>
 ${btn('export','file-down')}<button id="height" aria-label="${t.heightTitle}" title="${t.heightTitle}">${icon('mountain')}<span>${t.height}</span></button></header>
 <div class="toolbar">
 <label>${icon('box')}<div><small>${t.size}</small>${select('size',sizes.map((k,i)=>[i,t[k]]),s.size)}</div></label>
 <label>${icon('ratio')}<div><small>${t.ratio}</small>${select('ratio',[1,2,3,4,5].map(i=>[i,'1 : '+i]),s.ratio)}</div></label>
 <div class="choose"><button id="layers" aria-expanded="false">${icon('layers')}<div><small>${t.overlays}</small><strong></strong></div>${icon('chevron-down')}</button>
 <div class="pop" hidden><div class="bulk"><button id="all">${t.all}</button><button id="none">${t.none}</button></div>
 ${labels.map((k,i)=>`<label><input type="checkbox" value="${i}"><i class="swatch c${i}"></i>${t[k]}</label>`).join('')}</div></div>
 <div class="world"><small>${t.profile}</small><strong id="actual"></strong></div></div>
 <form id="searchBox">${icon('search')}<input id="search" autocomplete="off" placeholder="${t.search}" aria-label="${t.search}"><button title="${t.search}">${icon('arrow-up-right')}</button><section hidden></section></form>
 <div id="tools">${tool('zoomIn','plus')}${tool('zoomOut','minus')}${tool('fit','locate-fixed')}${tool('reset','rotate-ccw')}<button id="resetScale" aria-label="${t.resetScale}" title="${t.resetScale}">1:1</button></div>
 <div id="frame" title="${t.drag}"><b class="turn" title="${t.rotate}">${icon('rotate-cw')}</b>${[0,1,2,3].map(i=>`<b class="corner n${i}" title="${t.resize}"></b>`).join('')}<span>${icon('move')}</span></div>
 <div class="bar"><span class="dot"></span><span>${t.area}</span><b id="extent"></b><b id="scale"></b><em></em>${icon('rotate-cw')}<b id="degrees"></b><em></em><span id="coords"></span></div>
 <input hidden type="file" id="file" accept=".json">`
 icons();sync();position()
 $('#lang').onchange=e=>{s.lang=e.target.value;persist();render()}
 for(const k of ['ratio','size']) $('#'+k).onchange=e=>{s[k]=+e.target.value;resizeToGame(s);sync();position();persist()}
 $('#layers').onclick=()=>toggle($('.pop').hidden)
 $('.pop').onchange=e=>{s.enabled[+e.target.value]=e.target.checked;sync();persist()}
 for(const id of ['all','none']) $('#'+id).onclick=()=>{s.enabled.fill(id==='all');sync();persist()}
 $('#zoomIn').onclick=()=>map.zoomIn();$('#zoomOut').onclick=()=>map.zoomOut()
 $('#reset').onclick=()=>{s.angle=0;position();persist()}
 $('#fit').onclick=fit
 $('#resetScale').onclick=()=>{resizeToGame(s);position();persist()}
 $('#height').onclick=()=>{persist();exportHeight(structuredClone(s),resolveRegion,t,dialog)}
 $('#frame').onpointerdown=drag
 $('#frame').onwheel=e=>{e.preventDefault();map.setZoomAround(map.latLngToContainerPoint(s.center),clamp(map.getZoom()-Math.sign(e.deltaY),2,19),{animate:false})}
 $('#save').onclick=async()=>{
  persist()
  const snapshot=structuredClone(s)
  await resolveRegion(snapshot)
  download(new Blob([JSON.stringify(snapshot,null,2)],{type:'application/json'}),fileBase(snapshot)+'.json')
 }
 $('#load').onclick=()=>$('#file').click()
 $('#file').onchange=async e=>{try{const file=e.target.files[0];if(!file||file.size>65536)throw Error();s=validate(JSON.parse(await file.text()));map.setView(s.view,s.zoom,{animate:false});persist();render()}catch{toast(t.invalid);e.target.value=''}}
 $('#export').onclick=exportDialog
 $('#searchBox').onsubmit=e=>{e.preventDefault();search()}
}
function toggle(on){$('.pop').hidden=!on;$('#layers').setAttribute('aria-expanded',on)}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.choose'))toggle(false);if(!e.target.closest('#searchBox'))$('#searchBox section').hidden=true})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);$('#searchBox section').hidden=true}})
function sync(){
 const n=s.enabled.filter(Boolean).length
 $('#layers strong').textContent=n+' / 7 '+t.count
 document.querySelectorAll('.pop input').forEach(el=>el.checked=s.enabled[+el.value])
 const [w,h]=game(s),warn=w*s.ratio!==h
 $('#actual').textContent=dimensions([w,h])+(warn?' ⚠':'')
 $('#actual').title=warn?t.warning:''
}
function position(){
 const p=map.latLngToContainerPoint(s.center), k=mpp(s.center[0],map.getZoom()), [w,h]=spanXY(s)
 Object.assign($('#frame').style,{left:p.x+'px',top:p.y+$('#map').offsetTop+'px',width:w/k+'px',height:h/k+'px',transform:'translate(-50%,-50%) rotate('+s.angle+'deg)'})
 $('#extent').textContent=dimensions([w,h]);heightScale(s,$('#scale'));$('#degrees').textContent=Math.round(s.angle*10)/10+'°'
 $('#coords').textContent=s.center.map(v=>v.toFixed(4)+'°').join('  ·  ')
}
function fit(){
 const a=s.angle*Math.PI/180,c=Math.abs(Math.cos(a)),q=Math.abs(Math.sin(a)),[w,h]=spanXY(s)
 const scale=Math.max((w*c+h*q)/(innerWidth*.75),(h*c+w*q)/Math.max(120,innerHeight-335))
 map.setView(s.center,clamp(Math.floor(Math.log2(mpp(s.center[0],0)/scale)),2,19),{animate:false})
}
function drag(e){
 if(e.button!==0)return
 e.preventDefault()
 const el=$('#frame'),p=map.latLngToContainerPoint(s.center),y0=$('#map').getBoundingClientRect().top
 const x=e.clientX-p.x,y=e.clientY-y0-p.y,angle=s.angle,span=s.span
 const rotate=e.target.closest('.turn'),resize=e.target.closest('.corner')
 el.setPointerCapture(e.pointerId);map.scrollWheelZoom.disable()
 el.onpointermove=ev=>{
  const u=ev.clientX-p.x,v=ev.clientY-y0-p.y
  if(rotate)s.angle=(angle+(Math.atan2(v,u)-Math.atan2(y,x))*180/Math.PI+720)%360
  else if(resize)s.span=clamp(span*Math.hypot(u,v)/Math.max(1,Math.hypot(x,y)),100,2000000)
  else {const c=map.containerPointToLatLng([ev.clientX-x,ev.clientY-y0-y]).wrap();s.region='';s.center=[clamp(c.lat,-84,84),c.lng]}
  position()
 }
 el.onlostpointercapture=()=>{el.onpointermove=null;map.scrollWheelZoom.enable();persist()}
}
async function resolveRegion(snapshot){
 if(snapshot.region)return
 const [lat,lon]=snapshot.center
 try{
  snapshot.region=cleanRegion(await lookupRegion(lat,lon))
  if(s.center[0]===lat&&s.center[1]===lon&&!s.region){s.region=snapshot.region;persist()}
 }catch{} // fileBase uses coordinates when the lookup is unavailable.
}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function search(){
 const input=$('#search'),list=$('#searchBox section'),q=input.value.trim()
 if(!q)return
 fetchSearch?.abort();fetchSearch=new AbortController()
 list.hidden=false;list.textContent=t.wait+' …'
 try{
 const coords=q.match(/^(-?[\d.]+)[, ]+(-?[\d.]+)$/)
 const items=coords?[{name:q,point:coords.slice(1).map(Number)}]:await searchPlaces(q,fetchSearch.signal)
 list.textContent=items.length?'':t.noData
 for(const v of items){
  if(!(Math.abs(v.point[0])<85&&Math.abs(v.point[1])<=180))throw Error()
  const b=document.createElement('button');b.type='button';b.textContent=v.name
  b.onclick=()=>{s.center=v.point;s.region=coords?'':cleanRegion(v.name);list.hidden=true;input.value=v.name;fit();position();persist()}
  list.append(b)
 }
 }catch(e){if(e.name!=='AbortError')list.textContent=t.failed}
}

function modal(title,content,ok,fn){
 dialog.innerHTML=`<h2>${title}</h2>${content}<footer><button id="cancel">${t.cancel}</button><button id="ok">${ok}</button></footer>`
 $('#cancel').onclick=()=>dialog.close();$('#ok').onclick=fn
 if(!dialog.open)dialog.showModal()
}
function exportDialog(){
 const ds=dimensions(spanXY(s)), [w,h]=game(s)
 modal(t.packageTitle,`<p class="package-info">${t.packageInfo}</p><p>${t.profile} · ${dimensions([w,h])}</p>${w*s.ratio!==h?'<p>'+t.warning+'</p>':''}<p>${ds} · ${s.enabled.filter(Boolean).length} / 7 ${t.overlays}</p><p class="legend">${labels.filter((_,i)=>s.enabled[i]).map(k=>t[k]).join(' · ')}</p>
 <progress max="100" value="0"></progress><p id="status" role="status">${flags(s)?t.ready:t.choose}</p><small>OpenFreeMap · © OpenMapTiles · © OpenStreetMap${s.enabled[6]?' · <a target="_blank" rel="noopener" href="https://cloudless.eox.at">EOxCloudless · EOX IT Services GmbH (modified Copernicus Sentinel data 2024)</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>':''}</small>`,t.start,()=>{
 const status=$('#status'),ok=$('#ok')
 const snapshot=structuredClone(s),named=resolveRegion(snapshot)
 ok.disabled=true
 worker=new Worker(new URL('./export.js',import.meta.url),{type:'module'})
 const fail=key=>{status.textContent=t[key]||t.failed;ok.disabled=false;worker?.terminate();worker=null}
 worker.onerror=()=>fail('failed')
 worker.onmessage=async({data:d})=>{
 if(d.error)return fail(d.error)
 $('progress').value=d.percent;status.textContent=(t[d.msg]||d.msg)+' '+d.percent+'%'
 if(d.zip){
 await named
 if(!dialog.open||!ok.isConnected)return
 worker.terminate();worker=null
 $('#cancel').textContent=t.close;ok.textContent=t.download;ok.disabled=false;ok.onclick=()=>download(d.zip,fileBase(snapshot)+'.zip')
 status.textContent=t.done+' · '+fileBase(snapshot)+'.zip'
 }
 }
 worker.postMessage(snapshot)
 })
 $('#ok').disabled=!flags(s)
}
dialog.onclose=()=>{worker?.terminate();worker=null}
render()
map.on('move zoom resize',position).on('moveend',persist)
new ResizeObserver(()=>map.invalidateSize()).observe($('#map'))
