export const sizes=["tiny","small","medium","large","veryLarge","huge","mega","giga"]
export const layers=['roads','rail','water','forest','settlements','labels','satellite']
// TF3 build 40464. Some menu ratios differ from the actual game dimensions.
const dimensions=[[4096,4096],[2560,5120],[2048,6144],[2048,6144],[1536,7680],[8192,8192],[5632,11264],[4608,13824],[4096,13824],[3584,17920],[11264,11264],[8192,16384],[6656,19968],[5632,22528],[5120,25600],[14336,14336],[10240,20480],[8192,24576],[7168,28672],[6144,32256],[16384,16384],[11264,22528],[9216,27648],[8192,32768],[7168,35840],[20480,20480],[14336,28672],[11776,35328],[10240,40960],[8704,43520],[24576,24576],[16896,33792],[13824,41472],[12288,49152],[10752,53760],[28672,28672],[20480,40960],[16384,49152],[14336,57344],[12800,64000]]
export function game(s){return dimensions[s.size*5+s.ratio-1]}
export const initial={version:1,lang:'de',size:3,ratio:2,enabled:[true,true,true,false,true,true,false],center:[50.915,13.34],view:[50.915,13.34],zoom:11,angle:0,span:20480,actualRatio:true,region:''}
export function validate(x){
 const y=Object.fromEntries(Object.keys(initial).map(k=>[k,x?.[k]]))
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<85&&Math.abs(p[1])<=180
 if(y.version!==1||!['de','en','fr','es','zh','ja','ko','ru'].includes(y.lang)||!point(y.view)||!point(y.center)||![y.angle,y.zoom,y.span].every(Number.isFinite)||y.span<100||y.span>2000000||y.zoom<2||y.zoom>19||!Number.isInteger(y.size)||y.size<0||y.size>=8||!Number.isInteger(y.ratio)||y.ratio<1||y.ratio>5||!Array.isArray(y.enabled)||y.enabled.length!==7||!y.enabled.every(v=>typeof v==='boolean'))throw Error('invalid')
 y.region=cleanRegion(y.region)
 y.actualRatio=y.actualRatio===true
 return y
}
export const mpp=(lat,z)=>40075016.68557849*Math.cos(lat*Math.PI/180)/(256*2**z)
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export function spanXY(s){
 const [w,h]=game(s)
 return [s.actualRatio?w*(s.span/h):s.span/s.ratio,s.span]
}
export function resizeToGame(s){
 s.actualRatio=true
 s.span=game(s)[1]
}
export function cleanRegion(value){
 if(typeof value!=='string')return ''
 return Array.from(value.normalize('NFC').replace(/[^\p{L}\p{N}\p{M}]+/gu,'-')).slice(0,55).join('').replace(/^-|-$/g,'')
}
export function fileBase(s){
 const place=cleanRegion(s.region)||s.center.map((v,i)=>Math.abs(v).toFixed(4)+(i?(v<0?'W':'E'):(v<0?'S':'N'))).join('-')
 return 'Neidhard-TF3-'+place+'-'+game(s).join('x')+'m'
}
export const flags=s=>s.enabled.reduce((n,x,i)=>n+(x?1<<i:0),0)
export function atlas(r){
 let cols=r>=3?7:4, rows=cols===7?1:2
 const dx=Math.floor(8192/cols/4)*4,dy=8192/rows
 const w=Math.min(dx-8,Math.floor((dy-8)/r/4)*4),h=w*r
 return {w,h,dx,dy,cols}
}