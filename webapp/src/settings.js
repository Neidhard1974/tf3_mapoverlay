import {initial,validate} from './model.js'

export function readSettings(storage){
 // Remove old installation paths even when there is no saved map.
 try{storage.removeItem('tf3.paths.v1')}catch{}
 let map=structuredClone(initial)
 const raw=storage.getItem('tf3')
 if(raw){
  try{map=validate(JSON.parse(raw))}catch{}
  const clean=JSON.stringify(map)
  if(raw!==clean)try{storage.setItem('tf3',clean)}catch{}
 }
 return map
}
