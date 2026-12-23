// All requests carry only the search term or the required map coordinates.
async function get(url,signal,timeout=25000){
 const deadline=AbortSignal.timeout(timeout)
 const response=await fetch(url,{
  signal:signal?AbortSignal.any([signal,deadline]):deadline,
  credentials:'omit',redirect:'error'
 })
 if(!response.ok)throw Error('failed')
 return response
}

// Space consecutive requests to the shared Photon service, including name lookups.
let nextRequest=0
async function photon(path,args,signal,timeout){
 while(nextRequest>Date.now()){
  await new Promise(resolve=>setTimeout(resolve,nextRequest-Date.now()))
  signal?.throwIfAborted()
 }
 nextRequest=Date.now()+1000
 const response=await get('https://photon.komoot.io/'+path+'?'+args,signal,timeout)
 return response.json()
}

export async function searchPlaces(query,signal){
 const args=new URLSearchParams({q:query.trim().slice(0,120),limit:5})
 const data=await photon('api/',args,signal)
 return data.features.slice(0,5).map(({geometry,properties:p})=>({
  name:[p.name,p.city,p.country].filter(Boolean).join(', '),
  point:[geometry.coordinates[1],geometry.coordinates[0]]
 }))
}

export async function lookupRegion(lat,lon){
 const args=new URLSearchParams({lat:lat.toFixed(5),lon:lon.toFixed(5),limit:1})
 const data=await photon('reverse',args,null,3500)
 const p=data.features?.[0]?.properties||{}
 const area=p.city||p.district||p.county||p.state||p.country
 return [...new Set([area,p.state,p.countrycode].filter(Boolean))].join('-')
}

export async function vectorTemplate(signal){
 const meta=await (await get('https://tiles.openfreemap.org/planet',signal)).json()
 const template=meta.tiles?.[0]
 if(!template?.startsWith('https://tiles.openfreemap.org/planet/')||
    !['{z}','{x}','{y}'].every(key=>template.includes(key)))throw Error('failed')
 return template
}

export async function loadTile(key,template,signal){
 const [z,x,y]=key.split('/')
 const url=template?template.replace('{z}',z).replace('{x}',x).replace('{y}',y)
  :'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/GoogleMapsCompatible/'+z+'/'+y+'/'+x+'.jpg'
 for(let attempt=0;;attempt++){
  try{
   signal?.throwIfAborted()
   const r=await get(url,signal)
   if(!template&&!r.headers.get('content-type')?.startsWith('image/jpeg'))throw Error('failed')
   const bytes=await r.arrayBuffer()
   if(!bytes.byteLength)throw Error('failed')
   return bytes
  }catch(e){
   if(attempt>=2||signal?.aborted)throw e
   await new Promise(resolve=>setTimeout(resolve,1000*2**attempt))
  }
 }
}
