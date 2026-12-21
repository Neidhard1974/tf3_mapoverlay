import {defineConfig} from 'vite'
import {fileURLToPath} from 'node:url'

const allow=['./','../mod/','../shader/'].map(dir=>fileURLToPath(new URL(dir,import.meta.url)))
export default defineConfig({
 base:'./',
 // Prebundle lazy worker dependencies so the first export cannot reload the page.
 optimizeDeps:{include:['fflate','pbf','@mapbox/vector-tile','fast-png']},
 server:{host:'127.0.0.1',port:5173,strictPort:true,cors:false,fs:{allow}},
 preview:{host:'127.0.0.1',cors:false},
 worker:{format:'es'}
})
