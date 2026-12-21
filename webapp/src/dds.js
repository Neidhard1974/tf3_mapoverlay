// Opaque BC1, with grey as the no-data value. Blocks contain the two most
// distant samples along the largest channel range and their interpolants.
export function makeDDS(){
 const bytes=new Uint8Array(128+8192*8192/2),h=new Uint32Array(bytes.buffer,0,32)
 h.set([0x20534444,124,0x81007,8192,8192,33554432,0,1])
 h.set([32,4,0x31545844],19);h[27]=4096
 const view=new Uint32Array(bytes.buffer,128)
 for(let i=0;i<view.length;i+=2)view[i]=0x84108410
 return bytes
}
const pack=(p,i)=>((p[i]&248)<<8)|((p[i+1]&252)<<3)|(p[i+2]>>3)
export function encode(bytes,ctx,x,y,w,h){
 const dest=new Uint32Array(bytes.buffer,128)
 const p=ctx.getImageData(0,0,w,h).data
 const pos=new Int32Array(16)
 for(let j=0;j<16;j++)pos[j]=((j>>2)*w+(j%4))*4
 const lo=new Int32Array(3),hi=new Int32Array(3)
 for(let v=0;v<h;v+=4)for(let u=0;u<w;u+=4){
 const start=(v*w+u)*4
 lo.fill(start);hi.fill(start)
 for(let i=1;i<16;i++){
 const a=start+pos[i]
 for(let c=0;c<3;c++){
 if(p[a+c]<p[lo[c]+c])lo[c]=a
 if(p[a+c]>p[hi[c]+c])hi[c]=a
 }}
 let k=0
 for(let c=1;c<3;c++)if(p[hi[c]+c]-p[lo[c]+c]>p[hi[k]+k]-p[lo[k]+k])k=c
 let a=hi[k],b=lo[k]
 if(pack(p,a)<pack(p,b))[a,b]=[b,a]
 const R=p[a]-p[b],G=p[a+1]-p[b+1],B=p[a+2]-p[b+2],len=R*R+G*G+B*B
 let bits=0
 if(pack(p,a)!==pack(p,b))for(let i=0;i<16;i++){
 const q=start+pos[i],t=((p[q]-p[b])*R+(p[q+1]-p[b+1])*G+(p[q+2]-p[b+2])*B)/len
 bits|=(t<1/6?1:t<.5?3:t<5/6?2:0)<<(2*i)
 }
 const dst=((y+v)*2048+x+u)/2
 dest[dst]=pack(p,a)|(pack(p,b)<<16);dest[dst+1]=bits
 }}
