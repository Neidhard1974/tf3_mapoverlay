import {zipSync,strToU8} from 'fflate'
import {flags,validate,game,sizes} from './model.js'
import ui from './languages.json'
import languages from './install-languages.json'
import patcher from './patch.js?raw'
import overlay from '../../shader/overlay.glsl?raw'

// Only the distribution templates are allowed into the generated mod.
const templates=import.meta.glob([
 '../../mod/mod.json','../../mod/_metadata/modinfo.json','../../mod/sources.txt',
 '../../mod/strings.json','../../mod/content/mod.script.lua',
 '../../mod/content/gui/map.css.lua','../../mod/content/gui/map.res.lua',
 '../../mod/content/gui/map.script.lua'
],{eager:true,query:'?raw',import:'default'})
const modDir='mods/Neidhard-TF3-MapOverlay/'
const texture=modDir+'content/terrain/maps.dds'
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')

function shaderPage(lang,labels){
 const {ready,invalid,unsupported}=labels
 const args=JSON.stringify([overlay,{ready,invalid,unsupported}]).replaceAll('<','\\u003c')
 return `<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${escape(labels.title)}</title>
<style>
*{box-sizing:border-box}
body{margin:0;padding:5vh 1rem;background:#edf3f6;color:#193140;font:1rem/1.5 system-ui,sans-serif}
main{max-width:40rem;margin:auto;padding:clamp(1rem,5vw,2.25rem);background:white;border-radius:1rem;box-shadow:0 6px 24px #102f411a}
strong{font-size:.875rem;color:#08776e}
h1{font-size:1.55rem;margin:.5rem 0}
p{white-space:pre-line;overflow-wrap:anywhere}
label,a{display:block;position:relative;padding:.75rem 1rem;margin-top:.75rem;border-radius:.5rem;font-weight:600;background:#e4f2f1;color:#075b54;text-decoration:none}
label,a[href]{cursor:pointer}
label:hover,a[href]:hover{background:#b3ece2}
label:focus-within,a:focus-visible{outline:2px solid #08776e;outline-offset:3px}
input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
a:not([href]){background:#edf1f3;color:#526875}
#download[href]{background:#36d7be;color:#0c3136}
</style></head>
<body><main>
<strong>Neidhard's TF3-MapOverlay</strong>
<h1>${escape(labels.title)}</h1>
<p>${escape(labels.intro)}</p>
<label>${escape(labels.choose)}<input type="file" id="picker"></label>
<p id="status" role="status"></p>
<a id="backup" download="level_color.fs.bak">${escape(labels.backup)}</a>
<a id="download" download="level_color.fs">${escape(labels.download)}</a>
</main>
<script type="module">
${patcher}
attachPicker(...${args})
</script>
</body></html>`
}

function guide(s,labels){
 const [title,...steps]=labels.instructions
 const t=ui[s.lang]
 const [w,h]=game(s)
 const details=[
  t.size+' · '+t[sizes[s.size]],
  t.ratio+' · 1 : '+s.ratio,
  t.profile+' · '+w+' × '+h+' m'
 ]
 if(w*s.ratio!==h)details.push(t.warning)
 return [title,'',...details,...steps,''].join('\r\n')
}

function checkDDS(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length!==33554560)throw Error('invalid')
 const h=new DataView(bytes.buffer,bytes.byteOffset,128)
 if(h.getUint32(0,true)!==0x20534444||h.getUint32(12,true)!==8192||
    h.getUint32(16,true)!==8192||h.getUint32(84,true)!==0x31545844)throw Error('invalid')
}

export function makePackage(input,dds,meta){
 const s=validate(input)
 const settings={MASK:flags(s),TAG:721+s.size*5+s.ratio-1}
 if(!settings.MASK||Object.keys(templates).length!==8)throw Error('invalid')
 checkDDS(dds)
 const labels=languages[s.lang]
 const manifest={...meta,texture,tag:settings.TAG,mask:settings.MASK,language:s.lang}
 const files={
  [texture]:dds,
  'install.json':strToU8(JSON.stringify(manifest,null,2)),
  'INSTALL.txt':strToU8(guide(s,labels)),
  'shader/overlay.glsl':strToU8(overlay),
  'Shader.html':strToU8(shaderPage(s.lang,labels))
 }
 for(const [path,template] of Object.entries(templates)){
  const text=template.replace(/@@(\w+)@@/g,(_,key)=>{
   if(!Object.hasOwn(settings,key))throw Error('invalid')
   return settings[key]
  })
  files[modDir+path.slice('../../mod/'.length)]=strToU8(text)
 }
 return zipSync(files,{level:1})
}
