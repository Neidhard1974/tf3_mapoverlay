import test from 'node:test'
import assert from 'node:assert/strict'
import {searchPlaces,lookupRegion,vectorTemplate,loadTile} from '../src/sources.js'

test('browser fetch uses HTTPS providers, no server headers, correct XYZ and WMTS axes',async t=>{
 const urls=[]
 const template='https://tiles.openfreemap.org/planet/edition/{z}/{x}/{y}.pbf'
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  urls.push(url)
  assert.equal(options.credentials,'omit')
  assert.equal(options.headers,undefined)
  if(url.endsWith('/planet'))return Response.json({tiles:[template]})
  if(url.startsWith('https://photon.komoot.io/'))return Response.json({features:[{
   properties:{name:'Freiberg',state:'Sachsen',countrycode:'DE',city:'Freiberg'},
   geometry:{coordinates:[13.34,50.915]}
  }]})
  return new Response(new Uint8Array([42]),{headers:{'Content-Type':'image/jpeg'}})
 })
 await loadTile('10/549/343',await vectorTemplate())
 await loadTile('10/549/343',null)
 assert.deepEqual((await searchPlaces('Freiberg & mehr'))[0].point,[50.915,13.34])
 assert.equal(await lookupRegion(50.915,13.34),'Freiberg-Sachsen-DE')
 assert.equal(urls[1],'https://tiles.openfreemap.org/planet/edition/10/549/343.pbf')
 assert.equal(urls[2],'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/GoogleMapsCompatible/10/343/549.jpg')
 assert.equal(new URL(urls[3]).searchParams.get('q'),'Freiberg & mehr')
 assert.equal(new URL(urls[4]).searchParams.get('lat'),'50.91500')
})
test('reject untrusted tile templates',async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({tiles:['https://example.org/{z}/{x}/{y}']}))
 await assert.rejects(vectorTemplate(),/failed/)
})
