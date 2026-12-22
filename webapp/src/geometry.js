import {spanXY,mpp,game} from './model.js'

// Map one metre of real elevation to the same scale as horizontal distances.
// Legacy nominal ratios can stretch X and Y differently. Preserve their area scale.
export function elevationFactor(s,scaleHeights=true){
 if(!scaleHeights)return 1
 const [width,height]=game(s)
 const y=height/s.span
 if(s.actualRatio||width*s.ratio===height)return y
 return Math.sqrt((width/spanXY(s)[0])*y)
}

export function scaleText(s){
 const [x,y]=spanXY(s).map((v,i)=>v/game(s)[i])
 const ratio=k=>{
  if(k===1)return '1:1'
  const n=Math.max(k,1/k)
  const value=n.toLocaleString(s.lang,{maximumFractionDigits:n<1.01?6:3})
  return k>1?'1:'+value:value+':1'
 }
 return Math.abs(x-y)<1e-10?ratio(y):'X '+ratio(x)+' · Y '+ratio(y)
}
export function tiles(s,z,pad=0){
 const [lat,lon]=s.center,k=2**z
 const cx=(lon+180)/360*k,cy=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*k/2
 const factor=1/(256*mpp(lat,z)),a=s.angle*Math.PI/180
 const c=Math.cos(a),q=Math.sin(a),[w,h]=spanXY(s).map(n=>n*factor)
 const rx=(Math.abs(w*c)+Math.abs(h*q))/2,ry=(Math.abs(w*q)+Math.abs(h*c))/2
 if(cy-ry-pad<0||cy+ry+pad>=k)throw Error('limit')
 const list=[]
 for(let i=Math.floor(cx-rx-pad);i<=cx+rx+pad;i++)for(let j=Math.floor(cy-ry-pad);j<=cy+ry+pad;j++){
 // Reject tiles entirely outside the rotated selection on its local axes.
 const u=i+.5-cx,v=j+.5-cy,margin=(Math.abs(c)+Math.abs(q))*(.5+pad)
 if(Math.abs(u*c+v*q)>w/2+margin||Math.abs(v*c-u*q)>h/2+margin)continue
 list.push({i,j,path:z+'/'+((i%k+k)%k)+'/'+j})
 if(list.length>256) return {list}
 }
 return {cx,cy,w,h,c,q,list}
}
