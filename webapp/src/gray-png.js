import {Zlib} from 'fflate'

const crcTable=Uint32Array.from({length:256},(_,c)=>{
 for(let bit=0;bit<8;bit++)c=(c>>>1)^((c&1)?0xedb88320:0)
 return c
})

function chunk(tag,body=new Uint8Array()){
 const buf=new Uint8Array(body.length+12),view=new DataView(buf.buffer)
 view.setUint32(0,body.length)
 buf.set(new TextEncoder().encode(tag),4)
 buf.set(body,8)
 let crc=0xffffffff
 for(let i=4;i<buf.length-4;i++)crc=crcTable[(crc^buf[i])&255]^(crc>>>8)
 view.setUint32(buf.length-4,~crc)
 return buf
}

// Grayscale (color type 0) only. Compress in strips for TF3's largest maps.
export function grayPNG(width,height,depth,valueAt,progress,signal){
 if(depth!==8&&depth!==16)throw Error('invalid')
 const header=new Uint8Array(13),view=new DataView(header.buffer)
 view.setUint32(0,width);view.setUint32(4,height);header[8]=depth
 const parts=[Uint8Array.of(137,80,78,71,13,10,26,10),chunk('IHDR',header)]
 const stream=new Zlib({level:4},bytes=>parts.push(chunk('IDAT',bytes)))
 const stride=width*(depth/8)+1,rows=32
 for(let start=0;start<height;start+=rows){
  signal.throwIfAborted()
  const count=Math.min(rows,height-start)
  const strip=new Uint8Array(stride*count)
  for(let i=0;i<count;i++){
   let off=i*stride
   if(depth===8){
    off++ // No predictor for categorical masks.
    for(let x=0;x<width;x++)strip[off++]=valueAt(x,start+i)
   }else{
    strip[off++]=1 // Sub prediction operates on individual bytes.
    let prev=0
    for(let x=0;x<width;x++){
     const value=valueAt(x,start+i)
     strip[off++]=(value>>8)-(prev>>8)
     strip[off++]=value-prev
     prev=value
    }
   }
  }
  stream.push(strip,start+count===height)
  progress((start+count)/height)
 }
 signal.throwIfAborted()
 parts.push(chunk('IEND'))
 return new Blob(parts,{type:'image/png'})
}
