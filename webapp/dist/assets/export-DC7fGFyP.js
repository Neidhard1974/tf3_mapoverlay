const at=["tiny","small","medium","large","veryLarge","huge","mega","giga"],nt=["roads","rail","water","forest","settlements","labels","satellite"],it=[[4096,4096],[2560,5120],[2048,6144],[2048,6144],[1536,7680],[8192,8192],[5632,11264],[4608,13824],[4096,13824],[3584,17920],[11264,11264],[8192,16384],[6656,19968],[5632,22528],[5120,25600],[14336,14336],[10240,20480],[8192,24576],[7168,28672],[6144,32256],[16384,16384],[11264,22528],[9216,27648],[8192,32768],[7168,35840],[20480,20480],[14336,28672],[11776,35328],[10240,40960],[8704,43520],[24576,24576],[16896,33792],[13824,41472],[12288,49152],[10752,53760],[28672,28672],[20480,40960],[16384,49152],[14336,57344],[12800,64e3]];function _e(t){return it[t.size*5+t.ratio-1]}const ot={version:1,lang:"de",size:3,ratio:2,enabled:[!0,!0,!0,!1,!0,!0,!1],center:[50.915,13.34],view:[50.915,13.34],zoom:11,angle:0,span:20480,actualRatio:!0,region:""};function st(t){const e=Object.fromEntries(Object.keys(ot).map(a=>[a,t?.[a]])),r=a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite)&&Math.abs(a[0])<85&&Math.abs(a[1])<=180;if(e.version!==1||!["de","en","fr","es","zh","ja","ko","ru"].includes(e.lang)||!r(e.view)||!r(e.center)||![e.angle,e.zoom,e.span].every(Number.isFinite)||e.span<100||e.span>2e6||e.zoom<2||e.zoom>19||!Number.isInteger(e.size)||e.size<0||e.size>=8||!Number.isInteger(e.ratio)||e.ratio<1||e.ratio>5||!Array.isArray(e.enabled)||e.enabled.length!==7||!e.enabled.every(a=>typeof a=="boolean"))throw Error("invalid");return e.region=lt(e.region),e.actualRatio=e.actualRatio===!0,e}const Be=(t,e)=>4007501668557849e-8*Math.cos(t*Math.PI/180)/(256*2**e);function je(t){const[e,r]=_e(t);return[t.actualRatio?e*(t.span/r):t.span/t.ratio,t.span]}function lt(t){return typeof t!="string"?"":Array.from(t.normalize("NFC").replace(/[^\p{L}\p{N}\p{M}]+/gu,"-")).slice(0,55).join("").replace(/^-|-$/g,"")}const dt=t=>t.enabled.reduce((e,r,a)=>e+(r?1<<a:0),0);function Ye(t){let e=t>=3?7:4,r=e===7?1:2;const a=Math.floor(8192/e/4)*4,n=8192/r,i=Math.min(a-8,Math.floor((n-8)/t/4)*4),o=i*t;return{w:i,h:o,dx:a,dy:n,cols:e}}function Se(t,e,r=0){const[a,n]=t.center,i=2**e,o=(n+180)/360*i,s=(1-Math.asinh(Math.tan(a*Math.PI/180))/Math.PI)*i/2,l=1/(256*Be(a,e)),c=t.angle*Math.PI/180,d=Math.cos(c),h=Math.sin(c),[u,p]=je(t).map(_=>_*l),v=(Math.abs(u*d)+Math.abs(p*h))/2,g=(Math.abs(u*h)+Math.abs(p*d))/2;if(s-g-r<0||s+g+r>=i)throw Error("limit");const y=[];for(let _=Math.floor(o-v-r);_<=o+v+r;_++)for(let T=Math.floor(s-g-r);T<=s+g+r;T++){const F=_+.5-o,x=T+.5-s,E=(Math.abs(d)+Math.abs(h))*(.5+r);if(!(Math.abs(F*d+x*h)>u/2+E||Math.abs(x*d-F*h)>p/2+E)&&(y.push({i:_,j:T,path:e+"/"+(_%i+i)%i+"/"+T}),y.length>256))return{list:y}}return{cx:o,cy:s,w:u,h:p,c:d,q:h,list:y}}function Y(t,e){this.x=t,this.y=e}Y.prototype={clone(){return new Y(this.x,this.y)},add(t){return this.clone()._add(t)},sub(t){return this.clone()._sub(t)},multByPoint(t){return this.clone()._multByPoint(t)},divByPoint(t){return this.clone()._divByPoint(t)},mult(t){return this.clone()._mult(t)},div(t){return this.clone()._div(t)},rotate(t){return this.clone()._rotate(t)},rotateAround(t,e){return this.clone()._rotateAround(t,e)},matMult(t){return this.clone()._matMult(t)},unit(){return this.clone()._unit()},perp(){return this.clone()._perp()},round(){return this.clone()._round()},mag(){return Math.sqrt(this.x*this.x+this.y*this.y)},equals(t){return this.x===t.x&&this.y===t.y},dist(t){return Math.sqrt(this.distSqr(t))},distSqr(t){const e=t.x-this.x,r=t.y-this.y;return e*e+r*r},angle(){return Math.atan2(this.y,this.x)},angleTo(t){return Math.atan2(this.y-t.y,this.x-t.x)},angleWith(t){return this.angleWithSep(t.x,t.y)},angleWithSep(t,e){return Math.atan2(this.x*e-this.y*t,this.x*t+this.y*e)},_matMult(t){const e=t[0]*this.x+t[1]*this.y,r=t[2]*this.x+t[3]*this.y;return this.x=e,this.y=r,this},_add(t){return this.x+=t.x,this.y+=t.y,this},_sub(t){return this.x-=t.x,this.y-=t.y,this},_mult(t){return this.x*=t,this.y*=t,this},_div(t){return this.x/=t,this.y/=t,this},_multByPoint(t){return this.x*=t.x,this.y*=t.y,this},_divByPoint(t){return this.x/=t.x,this.y/=t.y,this},_unit(){return this._div(this.mag()),this},_perp(){const t=this.y;return this.y=this.x,this.x=-t,this},_rotate(t){const e=Math.cos(t),r=Math.sin(t),a=e*this.x-r*this.y,n=r*this.x+e*this.y;return this.x=a,this.y=n,this},_rotateAround(t,e){const r=Math.cos(t),a=Math.sin(t),n=e.x+r*(this.x-e.x)-a*(this.y-e.y),i=e.y+a*(this.x-e.x)+r*(this.y-e.y);return this.x=n,this.y=i,this},_round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this},constructor:Y};Y.convert=function(t){if(t instanceof Y)return t;if(Array.isArray(t))return new Y(+t[0],+t[1]);if(t.x!==void 0&&t.y!==void 0)return new Y(+t.x,+t.y);throw new Error("Expected [x, y] or {x, y} point format")};class Ue{constructor(e,r,a,n,i){for(this.properties=Object.create(null),this.extent=a,this.type=0,this.id=void 0,this._pbf=e,this._geometry=-1,this._keys=n,this._values=i;e.pos<r;){const o=e.readVarint();if(o===8)this.id=e.readVarint();else if(o===18){const s=e.readVarint()+e.pos;for(;e.pos<s;){const l=n[e.readVarint()],c=i[e.readVarint()];this.properties[l]=c}}else o===24?this.type=e.readVarint():(o===34&&(this._geometry=e.pos),e.skip(o))}}loadGeometry(){if(this._geometry<0)throw new Error("feature has no geometry");const e=this._pbf;e.pos=this._geometry;const r=e.readVarint()+e.pos,a=[];let n,i=1,o=0,s=0,l=0;for(;e.pos<r;){if(o<=0){const c=e.readVarint();if(i=c&7,o=c>>3,o===0)continue}if(o--,i===1)s+=e.readSVarint(),l+=e.readSVarint(),n&&a.push(n),n=[new Y(s,l)];else if(i===2)s+=e.readSVarint(),l+=e.readSVarint(),n&&n.push(new Y(s,l));else if(i===7)n&&n.push(n[0].clone());else throw new Error(`unknown command ${i}`)}return n&&a.push(n),a}bbox(){if(this._geometry<0)throw new Error("feature has no geometry");const e=this._pbf;e.pos=this._geometry;const r=e.readVarint()+e.pos;let a=1,n=0,i=0,o=0,s=1/0,l=-1/0,c=1/0,d=-1/0;for(;e.pos<r;){if(n<=0){const h=e.readVarint();if(a=h&7,n=h>>3,n===0)continue}if(n--,a===1||a===2)i+=e.readSVarint(),o+=e.readSVarint(),i<s&&(s=i),i>l&&(l=i),o<c&&(c=o),o>d&&(d=o);else if(a!==7)throw new Error(`unknown command ${a}`)}return[s,c,l,d]}toGeoJSON(e,r,a){const n=this.extent*Math.pow(2,a),i=this.extent*e,o=this.extent*r,s=this.loadGeometry();function l(u){return[(u.x+i)*360/n-180,360/Math.PI*Math.atan(Math.exp((1-(u.y+o)*2/n)*Math.PI))-90]}function c(u){return u.map(l)}let d;if(this.type===1){const u=[];for(const v of s)u.push(v[0]);const p=c(u);d=u.length===1?{type:"Point",coordinates:p[0]}:{type:"MultiPoint",coordinates:p}}else if(this.type===2){const u=s.map(c);d=u.length===1?{type:"LineString",coordinates:u[0]}:{type:"MultiLineString",coordinates:u}}else if(this.type===3){const u=ct(s),p=[];for(const v of u)p.push(v.map(c));d=p.length===1?{type:"Polygon",coordinates:p[0]}:{type:"MultiPolygon",coordinates:p}}else throw new Error("unknown feature type");const h={type:"Feature",geometry:d,properties:this.properties};return this.id!=null&&(h.id=this.id),h}}Ue.types=["Unknown","Point","LineString","Polygon"];function ct(t){const e=t.length;if(e<=1)return[t];const r=[];let a,n;for(let i=0;i<e;i++){const o=ht(t[i]);o!==0&&(n===void 0&&(n=o<0),n===o<0?(a&&r.push(a),a=[t[i]]):a&&a.push(t[i]))}return a&&r.push(a),r}function ht(t){let e=0;for(let r=0,a=t.length,n=a-1,i,o;r<a;n=r++)i=t[r],o=t[n],e+=(o.x-i.x)*(i.y+o.y);return e}class ut{constructor(e,r){for(this.version=1,this.name="",this.extent=4096,this.length=0,this._pbf=e,this._keys=[],this._values=[],this._features=[],r===void 0&&(r=e.length);e.pos<r;){const a=e.readVarint();a===10?this.name=e.readString():a===18?(this._features.push(e.pos),e.skip(a)):a===26?this._keys.push(e.readString()):a===34?this._values.push(ft(e)):a===40?this.extent=e.readVarint():a===120?this.version=e.readVarint():e.skip(a)}this.length=this._features.length}feature(e){if(e<0||e>=this._features.length)throw new Error("feature index out of bounds");this._pbf.pos=this._features[e];const r=this._pbf.readVarint()+this._pbf.pos;return new Ue(this._pbf,r,this.extent,this._keys,this._values)}}function ft(t){let e=null;const r=t.readVarint()+t.pos;for(;t.pos<r;){const a=t.readVarint();e=a===10?t.readString():a===21?t.readFloat():a===25?t.readDouble():a===32?t.readVarint64():a===40?t.readVarint():a===48?t.readSVarint():a===56?t.readBoolean():(t.skip(a),null)}if(e==null)throw new Error("unknown feature value");return e}class pt{constructor(e,r=e.length){const a=Object.create(null);for(;e.pos<r;){const n=e.readVarint();if(n===26){const i=new ut(e,e.readVarint()+e.pos);i.length&&(a[i.name]=i)}else e.skip(n)}this.layers=a}}const ve=65536*65536,be=1/ve,vt=12,ke=typeof TextDecoder>"u"?null:new TextDecoder("utf-8"),fe=0,ne=1,ee=2,ie=5;class gt{constructor(e=new Uint8Array(16)){this.buf=ArrayBuffer.isView(e)?e:new Uint8Array(e),this.dataView=new DataView(this.buf.buffer),this.pos=0,this.type=0,this.length=this.buf.length}readFields(e,r,a=this.length){for(;this.pos<a;){const n=this.readVarint(),i=n>>3,o=this.pos;this.type=n&7,e(i,r,this),this.pos===o&&this.skip(n)}return r}readMessage(e,r){return this.readFields(e,r,this.readVarint()+this.pos)}readFixed32(){const e=this.dataView.getUint32(this.pos,!0);return this.pos+=4,e}readSFixed32(){const e=this.dataView.getInt32(this.pos,!0);return this.pos+=4,e}readFixed64(){const e=this.dataView.getUint32(this.pos,!0)+this.dataView.getUint32(this.pos+4,!0)*ve;return this.pos+=8,e}readSFixed64(){const e=this.dataView.getUint32(this.pos,!0)+this.dataView.getInt32(this.pos+4,!0)*ve;return this.pos+=8,e}readFloat(){const e=this.dataView.getFloat32(this.pos,!0);return this.pos+=4,e}readDouble(){const e=this.dataView.getFloat64(this.pos,!0);return this.pos+=8,e}readVarint(e){const r=this.buf;let a,n;return n=r[this.pos++],a=n&127,n<128||(n=r[this.pos++],a|=(n&127)<<7,n<128)||(n=r[this.pos++],a|=(n&127)<<14,n<128)||(n=r[this.pos++],a|=(n&127)<<21,n<128)?a:(n=r[this.pos],a|=(n&15)<<28,mt(a,e,this))}readVarint64(){return this.readVarint(!0)}readSVarint(){const e=this.readVarint();return e%2===1?(e+1)/-2:e/2}readBoolean(){return!!this.readVarint()}readString(){const e=this.readVarint()+this.pos,r=this.pos;return this.pos=e,e-r>=vt&&ke?ke.decode(this.buf.subarray(r,e)):kt(this.buf,r,e)}readBytes(){const e=this.readVarint()+this.pos,r=this.buf.subarray(this.pos,e);return this.pos=e,r}readPackedVarint(e=[],r){const a=this.readPackedEnd();for(;this.pos<a;)e.push(this.readVarint(r));return e}readPackedSVarint(e=[]){const r=this.readPackedEnd();for(;this.pos<r;)e.push(this.readSVarint());return e}readPackedBoolean(e=[]){const r=this.readPackedEnd();for(;this.pos<r;)e.push(this.readBoolean());return e}readPackedFloat(e=[]){const r=this.readPackedEnd();for(;this.pos<r;)e.push(this.readFloat());return e}readPackedDouble(e=[]){const r=this.readPackedEnd();for(;this.pos<r;)e.push(this.readDouble());return e}readPackedFixed32(e=[]){const r=this.readPackedEnd();for(;this.pos<r;)e.push(this.readFixed32());return e}readPackedSFixed32(e=[]){const r=this.readPackedEnd();for(;this.pos<r;)e.push(this.readSFixed32());return e}readPackedFixed64(e=[]){const r=this.readPackedEnd();for(;this.pos<r;)e.push(this.readFixed64());return e}readPackedSFixed64(e=[]){const r=this.readPackedEnd();for(;this.pos<r;)e.push(this.readSFixed64());return e}readPackedEnd(){return this.type===ee?this.readVarint()+this.pos:this.pos+1}skip(e){const r=e&7;if(r===fe)for(;this.buf[this.pos++]>127;);else if(r===ee)this.pos=this.readVarint()+this.pos;else if(r===ie)this.pos+=4;else if(r===ne)this.pos+=8;else throw new Error(`Unimplemented type: ${r}`)}writeTag(e,r){this.writeVarint(e<<3|r)}realloc(e){let r=this.length||16;for(;r<this.pos+e;)r*=2;if(r!==this.length){const a=new Uint8Array(r);a.set(this.buf),this.buf=a,this.dataView=new DataView(a.buffer),this.length=r}}finish(){return this.length=this.pos,this.pos=0,this.buf.subarray(0,this.length)}writeFixed32(e){this.realloc(4),this.dataView.setInt32(this.pos,e,!0),this.pos+=4}writeSFixed32(e){this.realloc(4),this.dataView.setInt32(this.pos,e,!0),this.pos+=4}writeFixed64(e){this.realloc(8),this.dataView.setInt32(this.pos,e&-1,!0),this.dataView.setInt32(this.pos+4,Math.floor(e*be),!0),this.pos+=8}writeSFixed64(e){this.realloc(8),this.dataView.setInt32(this.pos,e&-1,!0),this.dataView.setInt32(this.pos+4,Math.floor(e*be),!0),this.pos+=8}writeVarint(e){if(e=+e||0,e>268435455||e<0){yt(e,this);return}this.realloc(4),this.buf[this.pos++]=e&127|(e>127?128:0),!(e<=127)&&(this.buf[this.pos++]=(e>>>=7)&127|(e>127?128:0),!(e<=127)&&(this.buf[this.pos++]=(e>>>=7)&127|(e>127?128:0),!(e<=127)&&(this.buf[this.pos++]=e>>>7&127)))}writeSVarint(e){this.writeVarint(e<0?-e*2-1:e*2)}writeBoolean(e){this.writeVarint(+e)}writeString(e){e=String(e),this.realloc(e.length*4),this.pos++;const r=this.pos;this.pos=It(this.buf,e,this.pos);const a=this.pos-r;a>=128&&Ie(r,a,this),this.pos=r-1,this.writeVarint(a),this.pos+=a}writeFloat(e){this.realloc(4),this.dataView.setFloat32(this.pos,e,!0),this.pos+=4}writeDouble(e){this.realloc(8),this.dataView.setFloat64(this.pos,e,!0),this.pos+=8}writeBytes(e){const r=e.length;this.writeVarint(r),this.realloc(r);for(let a=0;a<r;a++)this.buf[this.pos++]=e[a]}writeRawMessage(e,r){this.pos++;const a=this.pos;e(r,this);const n=this.pos-a;n>=128&&Ie(a,n,this),this.pos=a-1,this.writeVarint(n),this.pos+=n}writeMessage(e,r,a){this.writeTag(e,ee),this.writeRawMessage(r,a)}writePackedVarint(e,r){r.length&&this.writeMessage(e,xt,r)}writePackedSVarint(e,r){r.length&&this.writeMessage(e,Tt,r)}writePackedBoolean(e,r){r.length&&this.writeMessage(e,Et,r)}writePackedFloat(e,r){r.length&&this.writeMessage(e,Ft,r)}writePackedDouble(e,r){r.length&&this.writeMessage(e,Dt,r)}writePackedFixed32(e,r){r.length&&this.writeMessage(e,At,r)}writePackedSFixed32(e,r){r.length&&this.writeMessage(e,Rt,r)}writePackedFixed64(e,r){r.length&&this.writeMessage(e,St,r)}writePackedSFixed64(e,r){r.length&&this.writeMessage(e,bt,r)}writeBytesField(e,r){this.writeTag(e,ee),this.writeBytes(r)}writeFixed32Field(e,r){this.writeTag(e,ie),this.writeFixed32(r)}writeSFixed32Field(e,r){this.writeTag(e,ie),this.writeSFixed32(r)}writeFixed64Field(e,r){this.writeTag(e,ne),this.writeFixed64(r)}writeSFixed64Field(e,r){this.writeTag(e,ne),this.writeSFixed64(r)}writeVarintField(e,r){this.writeTag(e,fe),this.writeVarint(r)}writeSVarintField(e,r){this.writeTag(e,fe),this.writeSVarint(r)}writeStringField(e,r){this.writeTag(e,ee),this.writeString(r)}writeFloatField(e,r){this.writeTag(e,ie),this.writeFloat(r)}writeDoubleField(e,r){this.writeTag(e,ne),this.writeDouble(r)}writeBooleanField(e,r){this.writeVarintField(e,+r)}}function mt(t,e,r){const a=r.buf;let n,i;if(i=a[r.pos++],n=(i&112)>>4,i<128||(i=a[r.pos++],n|=(i&127)<<3,i<128)||(i=a[r.pos++],n|=(i&127)<<10,i<128)||(i=a[r.pos++],n|=(i&127)<<17,i<128)||(i=a[r.pos++],n|=(i&127)<<24,i<128)||(i=a[r.pos++],n|=(i&1)<<31,i<128))return $(t,n,e);throw new Error("Expected varint not more than 10 bytes")}function $(t,e,r){return r?e*4294967296+(t>>>0):(e>>>0)*4294967296+(t>>>0)}function yt(t,e){let r,a;if(t>=0?(r=t%4294967296|0,a=t/4294967296|0):(r=~(-t%4294967296),a=~(-t/4294967296),r^4294967295?r=r+1|0:(r=0,a=a+1|0)),t>=18446744073709552e3||t<-18446744073709552e3)throw new Error("Given varint doesn't fit into 10 bytes");e.realloc(10),wt(r,a,e),_t(a,e)}function wt(t,e,r){r.buf[r.pos++]=t&127|128,t>>>=7,r.buf[r.pos++]=t&127|128,t>>>=7,r.buf[r.pos++]=t&127|128,t>>>=7,r.buf[r.pos++]=t&127|128,t>>>=7,r.buf[r.pos]=t&127}function _t(t,e){const r=(t&7)<<4;e.buf[e.pos++]|=r|((t>>>=3)?128:0),t&&(e.buf[e.pos++]=t&127|((t>>>=7)?128:0),t&&(e.buf[e.pos++]=t&127|((t>>>=7)?128:0),t&&(e.buf[e.pos++]=t&127|((t>>>=7)?128:0),t&&(e.buf[e.pos++]=t&127|((t>>>=7)?128:0),t&&(e.buf[e.pos++]=t&127)))))}function Ie(t,e,r){const a=e<=16383?1:e<=2097151?2:e<=268435455?3:Math.floor(Math.log(e)/(Math.LN2*7));r.realloc(a);for(let n=r.pos-1;n>=t;n--)r.buf[n+a]=r.buf[n]}function xt(t,e){for(let r=0;r<t.length;r++)e.writeVarint(t[r])}function Tt(t,e){for(let r=0;r<t.length;r++)e.writeSVarint(t[r])}function Ft(t,e){for(let r=0;r<t.length;r++)e.writeFloat(t[r])}function Dt(t,e){for(let r=0;r<t.length;r++)e.writeDouble(t[r])}function Et(t,e){for(let r=0;r<t.length;r++)e.writeBoolean(t[r])}function At(t,e){for(let r=0;r<t.length;r++)e.writeFixed32(t[r])}function Rt(t,e){for(let r=0;r<t.length;r++)e.writeSFixed32(t[r])}function St(t,e){for(let r=0;r<t.length;r++)e.writeFixed64(t[r])}function bt(t,e){for(let r=0;r<t.length;r++)e.writeSFixed64(t[r])}function kt(t,e,r){let a="",n=e;for(;n<r;){const i=t[n];let o=null,s=i>239?4:i>223?3:i>191?2:1;if(n+s>r)break;let l,c,d;s===1?i<128&&(o=i):s===2?(l=t[n+1],(l&192)===128&&(o=(i&31)<<6|l&63,o<=127&&(o=null))):s===3?(l=t[n+1],c=t[n+2],(l&192)===128&&(c&192)===128&&(o=(i&15)<<12|(l&63)<<6|c&63,(o<=2047||o>=55296&&o<=57343)&&(o=null))):s===4&&(l=t[n+1],c=t[n+2],d=t[n+3],(l&192)===128&&(c&192)===128&&(d&192)===128&&(o=(i&15)<<18|(l&63)<<12|(c&63)<<6|d&63,(o<=65535||o>=1114112)&&(o=null))),o===null?(o=65533,s=1):o>65535&&(o-=65536,a+=String.fromCharCode(o>>>10&1023|55296),o=56320|o&1023),a+=String.fromCharCode(o),n+=s}return a}function It(t,e,r){for(let a=0,n,i;a<e.length;a++){if(n=e.charCodeAt(a),n>55295&&n<57344)if(i)if(n<56320){t[r++]=239,t[r++]=191,t[r++]=189,i=n;continue}else n=i-55296<<10|n-56320|65536,i=null;else{n>56319||a+1===e.length?(t[r++]=239,t[r++]=191,t[r++]=189):i=n;continue}else i&&(t[r++]=239,t[r++]=191,t[r++]=189,i=null);n<128?t[r++]=n:(n<2048?t[r++]=n>>6|192:(n<65536?t[r++]=n>>12|224:(t[r++]=n>>18|240,t[r++]=n>>12&63|128),t[r++]=n>>6&63|128),t[r++]=n&63|128)}return r}var Nt=`{
  "name": "Neidhard's TF3-MapOverlay",
  "summary": "Map overlays",
  "description": "Roads · Railways · Water · Forest · Settlements · Place names · Satellite imagery",
  "authors": [
    {
      "name": "Neidhard",
      "role": "CREATOR"
    }
  ],
  "tags": [
    "Script Mod"
  ],
  "url": "",
  "localization": {
    "de": {
      "name": "Neidhard's TF3-MapOverlay",
      "summary": "Kartenebenen",
      "description": "Straßen · Gleise · Gewässer · Wald · Ortschaften · Ortschaftsnamen · Satellitenbild"
    },
    "fr": {
      "name": "Neidhard's TF3-MapOverlay",
      "summary": "Calques de la carte",
      "description": "Routes · Voies ferrées · Eau · Forêt · Localités · Noms des lieux · Satellite"
    },
    "es": {
      "name": "Neidhard's TF3-MapOverlay",
      "summary": "Capas del mapa",
      "description": "Carreteras · Vías de tren · Agua · Bosque · Localidades · Topónimos · Satélite"
    },
    "zh_CN": {
      "name": "Neidhard's TF3-MapOverlay",
      "summary": "地图图层",
      "description": "道路 · 铁路 · 水域 · 森林 · 居民区 · 地名 · 卫星图像"
    },
    "zh_TW": {
      "name": "Neidhard's TF3-MapOverlay",
      "summary": "地圖圖層",
      "description": "道路 · 鐵路 · 水域 · 森林 · 聚落 · 地名 · 衛星影像"
    },
    "ja": {
      "name": "Neidhard's TF3-MapOverlay",
      "summary": "地図レイヤー",
      "description": "道路 · 線路 · 水域 · 森林 · 集落 · 地名 · 衛星画像"
    },
    "ko": {
      "name": "Neidhard's TF3-MapOverlay",
      "summary": "지도 레이어",
      "description": "도로 · 철도 · 수역 · 숲 · 주거지 · 지명 · 위성 사진"
    },
    "ru": {
      "name": "Neidhard's TF3-MapOverlay",
      "summary": "Слои карты",
      "description": "Дороги · Железные дороги · Вода · Лес · Поселения · Названия · Спутник"
    }
  }
}`,Mt=`local styles = require "::/gui/main/stylesheetutil.lua"
function data()
    local result = {}
    local add = styles.makeAdder(result)
    local colors = api.gui.genericRep.get(api.gui.genericRep.find("::/gui/main/default_colors.gres")).data
    -- Match the 24-unit terrain icon and the native layer button's padding.
    add("Button!neidhard-map-button", {
        size = {32,32}, padding = {4,4,4,4}, margin = {1,1,1,1},
        gravity = {0.5,0.5}, backgroundColor1 = colors.BaseMedium,
    })
    add("Button!neidhard-map-button:hover", {backgroundColor1 = colors.AccentMedium})
    add("Window!neidhard-map-window", {minSize = {240,-1}})
    add("Window!neidhard-map-window Window::TitleLayout Window::Title", {
        fontSize = 17, fontWeight = "Medium", padding = {4,8,4,8},
    })
    add("!neidhard-panel", {
        minSize = {208,-1}, padding = {10,16,14,16},
    })
    add("BoxLayout!neidhard-options", {innerSpacing = {6,6}})
    return result
end
`,Lt=`function data()
    return {type="react-plugin ::MainModButtonAreaExtension",
        data={filePath="neidhard_tf3_mapoverlay::/gui/map.script@Overlay",order=1}}
end`,Ot=`function data()
    local react = ug_require "::/gui/main/react.lua"
    local ui = ug_require "::/gui/main/builtin.lua"
    local globals = ug_require "::/gui/main/game_react_globals.tl"
    local available = @@MASK@@
    local windowId = "neidhard.tf3.layers"
    local function tr(key, english)
        local id = "NEIDHARD_TF3_" .. key
        local text = _(id)
        if not text or text == "" or text == id then return english end
        return text
    end

    local function apply(mask)
        local r = api.gui.rendering
        local env = r.getEnvironment()
        local value = math.floor(env.atmosphere.cloudBase) + (256 + mask) / 512
        if value >= env.atmosphere.cloudTop then value = value - 1 end
        env.atmosphere.cloudBase = value
        r.setEnvironment(env)
        assert(r.getEnvironment().atmosphere.cloudBase == value)
    end

    local function checked(mask, bit)
        return math.floor(mask / bit) % 2 == 1
    end

    local windowKey = 0
    local Options
    Options = react.RegisterWrapperRecipe("NeidhardMapOptions", ui.Window, function(params)
        local session = params.session
        local state = react.useState({mask = session:get(), err = false})
        local s = state:old()
        local function change(mask)
            local success = pcall(apply, mask)
            if success then session:set(mask) end
            state:set({mask = session:get(), err = not success})
        end
        local rows = {}
        local function add(label, value, fn)
            rows[#rows + 1] = ui.CheckBox{
                label = label, value = value, onValueChange = fn
            }
        end
        local all = s.mask == 0 and 0 or (s.mask == available and 1 or -1)
        add(tr("ALL","All layers"), all, function(value)
            change(value == 1 and available or 0)
        end)
        local names = {"Roads","Railways","Water","Forest","Settlements","Place names","Satellite imagery"}
        for i, english in ipairs(names) do
            local bit = 2 ^ (i - 1)
            if checked(available, bit) then
                local on = checked(s.mask, bit)
                add(tr("LAYER_" .. i, english), on and 1 or 0, function(value)
                    change(s.mask + (value == 1 and bit or -bit))
                end)
            end
        end
        if s.err then
            rows[#rows + 1] = ui.TextView{text = tr("ERROR","Could not update the overlay.")}
        end
        return ui.Window{
            meta = {class = "neidhard-map-window"},
            initialX = params.x, initialY = params.y,
            id = windowId, title = tr("TITLE","Map overlays"),
            movable = true, closable = true, autoVisibilityOnFocusChange = false,
            onClose = params.close,
            content = ui.Component{
                meta = {class = "neidhard-panel"},
                layout = ui.BoxLayout{
                    meta = {class = "neidhard-options"},
                    orientation = ui.type.Orientation.Vertical, children = rows
                }
            }
        }
    end)

    local Overlay = react.RegisterRecipe("NeidhardTF3Overlay", function()
        local anchor = react.useSelfRef()
        local session = react.useRef(0)
        local started = react.useRef(false)
        -- Only write in an event/step callback, never during recipe transformation.
        react.onStep(function()
            if started:get() then return end
            started:set(true)
            pcall(apply, 0)
        end)
        local function open()
            local windows = globals.getDefaultWindowApi()
            if not windows then return end
            -- TF3 uses normalized positions. A fresh key discards the last dragged position.
            local button = anchor:get()
            local top = button:getPosition(0, 0)
            local bottom = button:getPosition(0, 1)
            windows.removeAllWindows(Options)
            windowKey = windowKey + 1
            windows.addWindow(Options, tostring(windowKey), {
                x = bottom.x, y = bottom.y + (bottom.y - top.y) * 0.25,
                session = session,
                close = function() windows.removeAllWindows(Options) end
            })
        end
        return ui.BoxLayout{
            orientation = ui.type.Orientation.Horizontal,
            children = {
                ui.Button{
                    meta = {class = "neidhard-map-button", tooltip = tr("TITLE","Map overlays")},
                    content = ui.ImageView{path = "::/gui/layers/icons/symbol_terrain_wireframe.tga"},
                    onClick = open
                }
            }
        }
    end)
    return {Overlay = Overlay}
end
`,zt=`function data()
    return {postRunFn=function(_,config,params)
        local rep=api.res.terrainMaterialTypeRep
        for id in pairs(rep.getAll(true)) do
            local mat=rep.get(id)
            if mat and mat.detailSize and mat.detailSize>0 then
                mat.overlayTexture="neidhard_tf3_mapoverlay::/terrain/maps.dds"
                mat.overlaySize=@@TAG@@/4096
                mat.overlayStrength=0
            end
        end
    end}
end`,Pt=`{
  "modId": "neidhard_tf3_mapoverlay",
  "revision": 1,
  "severityAdd": "None",
  "severityRemove": "None",
  "visible": true,
  "params": [],
  "postRunScript": {
    "fileName": "neidhard_tf3_mapoverlay::/mod.script@postRunFn"
  }
}`,Ct=`OpenFreeMap https://openfreemap.org · © OpenMapTiles https://openmaptiles.org
© OpenStreetMap contributors (ODbL) https://www.openstreetmap.org/copyright
EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024) · cropped, rotated and resampled · CC BY-NC-SA 4.0 https://creativecommons.org/licenses/by-nc-sa/4.0/`,Vt=`{
  "de": {
    "NEIDHARD_TF3_TITLE": "Kartenebenen",
    "NEIDHARD_TF3_ALL": "Alle Ebenen",
    "NEIDHARD_TF3_ERROR": "Die Kartenebenen konnten nicht aktualisiert werden.",
    "NEIDHARD_TF3_LAYER_1": "Straßen",
    "NEIDHARD_TF3_LAYER_2": "Gleise",
    "NEIDHARD_TF3_LAYER_3": "Gewässer",
    "NEIDHARD_TF3_LAYER_4": "Wald",
    "NEIDHARD_TF3_LAYER_5": "Ortschaften",
    "NEIDHARD_TF3_LAYER_6": "Ortschaftsnamen",
    "NEIDHARD_TF3_LAYER_7": "Satellitenbild"
  },
  "en": {
    "NEIDHARD_TF3_TITLE": "Map overlays",
    "NEIDHARD_TF3_ALL": "All layers",
    "NEIDHARD_TF3_ERROR": "Could not update the overlay.",
    "NEIDHARD_TF3_LAYER_1": "Roads",
    "NEIDHARD_TF3_LAYER_2": "Railways",
    "NEIDHARD_TF3_LAYER_3": "Water",
    "NEIDHARD_TF3_LAYER_4": "Forest",
    "NEIDHARD_TF3_LAYER_5": "Settlements",
    "NEIDHARD_TF3_LAYER_6": "Place names",
    "NEIDHARD_TF3_LAYER_7": "Satellite imagery"
  },
  "fr": {
    "NEIDHARD_TF3_TITLE": "Calques de la carte",
    "NEIDHARD_TF3_ALL": "Tous les calques",
    "NEIDHARD_TF3_ERROR": "Impossible de modifier les calques.",
    "NEIDHARD_TF3_LAYER_1": "Routes",
    "NEIDHARD_TF3_LAYER_2": "Voies ferrées",
    "NEIDHARD_TF3_LAYER_3": "Eau",
    "NEIDHARD_TF3_LAYER_4": "Forêt",
    "NEIDHARD_TF3_LAYER_5": "Localités",
    "NEIDHARD_TF3_LAYER_6": "Noms des lieux",
    "NEIDHARD_TF3_LAYER_7": "Satellite"
  },
  "es": {
    "NEIDHARD_TF3_TITLE": "Capas del mapa",
    "NEIDHARD_TF3_ALL": "Todas las capas",
    "NEIDHARD_TF3_ERROR": "No se pudieron actualizar las capas.",
    "NEIDHARD_TF3_LAYER_1": "Carreteras",
    "NEIDHARD_TF3_LAYER_2": "Vías de tren",
    "NEIDHARD_TF3_LAYER_3": "Agua",
    "NEIDHARD_TF3_LAYER_4": "Bosque",
    "NEIDHARD_TF3_LAYER_5": "Localidades",
    "NEIDHARD_TF3_LAYER_6": "Topónimos",
    "NEIDHARD_TF3_LAYER_7": "Satélite"
  },
  "zh_CN": {
    "NEIDHARD_TF3_TITLE": "地图图层",
    "NEIDHARD_TF3_ALL": "所有图层",
    "NEIDHARD_TF3_ERROR": "无法更新地图图层。",
    "NEIDHARD_TF3_LAYER_1": "道路",
    "NEIDHARD_TF3_LAYER_2": "铁路",
    "NEIDHARD_TF3_LAYER_3": "水域",
    "NEIDHARD_TF3_LAYER_4": "森林",
    "NEIDHARD_TF3_LAYER_5": "居民区",
    "NEIDHARD_TF3_LAYER_6": "地名",
    "NEIDHARD_TF3_LAYER_7": "卫星图像"
  },
  "zh_TW": {
    "NEIDHARD_TF3_TITLE": "地圖圖層",
    "NEIDHARD_TF3_ALL": "所有圖層",
    "NEIDHARD_TF3_ERROR": "無法更新地圖圖層。",
    "NEIDHARD_TF3_LAYER_1": "道路",
    "NEIDHARD_TF3_LAYER_2": "鐵路",
    "NEIDHARD_TF3_LAYER_3": "水域",
    "NEIDHARD_TF3_LAYER_4": "森林",
    "NEIDHARD_TF3_LAYER_5": "聚落",
    "NEIDHARD_TF3_LAYER_6": "地名",
    "NEIDHARD_TF3_LAYER_7": "衛星影像"
  },
  "ja": {
    "NEIDHARD_TF3_TITLE": "地図レイヤー",
    "NEIDHARD_TF3_ALL": "すべてのレイヤー",
    "NEIDHARD_TF3_ERROR": "地図レイヤーを更新できませんでした。",
    "NEIDHARD_TF3_LAYER_1": "道路",
    "NEIDHARD_TF3_LAYER_2": "線路",
    "NEIDHARD_TF3_LAYER_3": "水域",
    "NEIDHARD_TF3_LAYER_4": "森林",
    "NEIDHARD_TF3_LAYER_5": "集落",
    "NEIDHARD_TF3_LAYER_6": "地名",
    "NEIDHARD_TF3_LAYER_7": "衛星画像"
  },
  "ko": {
    "NEIDHARD_TF3_TITLE": "지도 레이어",
    "NEIDHARD_TF3_ALL": "모든 레이어",
    "NEIDHARD_TF3_ERROR": "지도 레이어를 업데이트할 수 없습니다.",
    "NEIDHARD_TF3_LAYER_1": "도로",
    "NEIDHARD_TF3_LAYER_2": "철도",
    "NEIDHARD_TF3_LAYER_3": "수역",
    "NEIDHARD_TF3_LAYER_4": "숲",
    "NEIDHARD_TF3_LAYER_5": "주거지",
    "NEIDHARD_TF3_LAYER_6": "지명",
    "NEIDHARD_TF3_LAYER_7": "위성 사진"
  },
  "ru": {
    "NEIDHARD_TF3_TITLE": "Слои карты",
    "NEIDHARD_TF3_ALL": "Все слои",
    "NEIDHARD_TF3_ERROR": "Не удалось обновить слои карты.",
    "NEIDHARD_TF3_LAYER_1": "Дороги",
    "NEIDHARD_TF3_LAYER_2": "Железные дороги",
    "NEIDHARD_TF3_LAYER_3": "Вода",
    "NEIDHARD_TF3_LAYER_4": "Лес",
    "NEIDHARD_TF3_LAYER_5": "Поселения",
    "NEIDHARD_TF3_LAYER_6": "Названия",
    "NEIDHARD_TF3_LAYER_7": "Спутник"
  }
}`,O=Uint8Array,P=Uint16Array,xe=Int32Array,Te=new O([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Fe=new O([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),Ne=new O([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),qe=function(t,e){for(var r=new P(31),a=0;a<31;++a)r[a]=e+=1<<t[a-1];for(var n=new xe(r[30]),a=1;a<30;++a)for(var i=r[a];i<r[a+1];++i)n[i]=i-r[a]<<5|a;return{b:r,r:n}},Ge=qe(Te,2),Ht=Ge.b,ge=Ge.r;Ht[28]=258,ge[258]=28;var Bt=qe(Fe,0),Me=Bt.r,me=new P(32768);for(var D=0;D<32768;++D){var q=(D&43690)>>1|(D&21845)<<1;q=(q&52428)>>2|(q&13107)<<2,q=(q&61680)>>4|(q&3855)<<4,me[D]=((q&65280)>>8|(q&255)<<8)>>1}var ae=(function(t,e,r){for(var a=t.length,n=0,i=new P(e);n<a;++n)t[n]&&++i[t[n]-1];var o=new P(e);for(n=1;n<e;++n)o[n]=o[n-1]+i[n-1]<<1;var s;if(r){s=new P(1<<e);var l=15-e;for(n=0;n<a;++n)if(t[n])for(var c=n<<4|t[n],d=e-t[n],h=o[t[n]-1]++<<d,u=h|(1<<d)-1;h<=u;++h)s[me[h]>>l]=c}else for(s=new P(a),n=0;n<a;++n)t[n]&&(s[n]=me[o[t[n]-1]++]>>15-t[n]);return s}),Z=new O(288);for(var D=0;D<144;++D)Z[D]=8;for(var D=144;D<256;++D)Z[D]=9;for(var D=256;D<280;++D)Z[D]=7;for(var D=280;D<288;++D)Z[D]=8;var se=new O(32);for(var D=0;D<32;++D)se[D]=5;var jt=ae(Z,9,0),Yt=ae(se,5,0),Ze=function(t){return(t+7)/8|0},Ke=function(t,e,r){return(r==null||r>t.length)&&(r=t.length),new O(t.subarray(e,r))},Ut=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],le=function(t,e,r){var a=new Error(e||Ut[t]);if(a.code=t,Error.captureStackTrace&&Error.captureStackTrace(a,le),!r)throw a;return a},j=function(t,e,r){r<<=e&7;var a=e/8|0;t[a]|=r,t[a+1]|=r>>8},te=function(t,e,r){r<<=e&7;var a=e/8|0;t[a]|=r,t[a+1]|=r>>8,t[a+2]|=r>>16},pe=function(t,e){for(var r=[],a=0;a<t.length;++a)t[a]&&r.push({s:a,f:t[a]});var n=r.length,i=r.slice();if(!n)return{t:$e,l:0};if(n==1){var o=new O(r[0].s+1);return o[r[0].s]=1,{t:o,l:1}}r.sort(function(E,R){return E.f-R.f}),r.push({s:-1,f:25001});var s=r[0],l=r[1],c=0,d=1,h=2;for(r[0]={s:-1,f:s.f+l.f,l:s,r:l};d!=n-1;)s=r[r[c].f<r[h].f?c++:h++],l=r[c!=d&&r[c].f<r[h].f?c++:h++],r[d++]={s:-1,f:s.f+l.f,l:s,r:l};for(var u=i[0].s,a=1;a<n;++a)i[a].s>u&&(u=i[a].s);var p=new P(u+1),v=ye(r[d-1],p,0);if(v>e){var a=0,g=0,y=v-e,_=1<<y;for(i.sort(function(R,w){return p[w.s]-p[R.s]||R.f-w.f});a<n;++a){var T=i[a].s;if(p[T]>e)g+=_-(1<<v-p[T]),p[T]=e;else break}for(g>>=y;g>0;){var F=i[a].s;p[F]<e?g-=1<<e-p[F]++-1:++a}for(;a>=0&&g;--a){var x=i[a].s;p[x]==e&&(--p[x],++g)}v=e}return{t:new O(p),l:v}},ye=function(t,e,r){return t.s==-1?Math.max(ye(t.l,e,r+1),ye(t.r,e,r+1)):e[t.s]=r},Le=function(t){for(var e=t.length;e&&!t[--e];);for(var r=new P(++e),a=0,n=t[0],i=1,o=function(l){r[a++]=l},s=1;s<=e;++s)if(t[s]==n&&s!=e)++i;else{if(!n&&i>2){for(;i>138;i-=138)o(32754);i>2&&(o(i>10?i-11<<5|28690:i-3<<5|12305),i=0)}else if(i>3){for(o(n),--i;i>6;i-=6)o(8304);i>2&&(o(i-3<<5|8208),i=0)}for(;i--;)o(n);i=1,n=t[s]}return{c:r.subarray(0,a),n:e}},re=function(t,e){for(var r=0,a=0;a<e.length;++a)r+=t[a]*e[a];return r},We=function(t,e,r){var a=r.length,n=Ze(e+2);t[n]=a&255,t[n+1]=a>>8,t[n+2]=t[n]^255,t[n+3]=t[n+1]^255;for(var i=0;i<a;++i)t[n+i+4]=r[i];return(n+4+a)*8},Oe=function(t,e,r,a,n,i,o,s,l,c,d){j(e,d++,r),++n[256];for(var h=pe(n,15),u=h.t,p=h.l,v=pe(i,15),g=v.t,y=v.l,_=Le(u),T=_.c,F=_.n,x=Le(g),E=x.c,R=x.n,w=new P(19),m=0;m<T.length;++m)++w[T[m]&31];for(var m=0;m<E.length;++m)++w[E[m]&31];for(var f=pe(w,7),I=f.t,z=f.l,b=19;b>4&&!I[Ne[b-1]];--b);var B=c+5<<3,k=re(n,Z)+re(i,se)+o,A=re(n,u)+re(i,g)+o+14+3*b+re(w,I)+2*w[16]+3*w[17]+7*w[18];if(l>=0&&B<=k&&B<=A)return We(e,d,t.subarray(l,l+c));var M,S,C,U;if(j(e,d,1+(A<k)),d+=2,A<k){M=ae(u,p,0),S=u,C=ae(g,y,0),U=g;var de=ae(I,z,0);j(e,d,F-257),j(e,d+5,R-1),j(e,d+10,b-4),d+=14;for(var m=0;m<b;++m)j(e,d+3*m,I[Ne[m]]);d+=3*b;for(var V=[T,E],Q=0;Q<2;++Q)for(var K=V[Q],m=0;m<K.length;++m){var H=K[m]&31;j(e,d,de[H]),d+=I[H],H>15&&(j(e,d,K[m]>>5&127),d+=K[m]>>12)}}else M=jt,S=Z,C=Yt,U=se;for(var m=0;m<s;++m){var L=a[m];if(L>255){var H=L>>18&31;te(e,d,M[H+257]),d+=S[H+257],H>7&&(j(e,d,L>>23&31),d+=Te[H]);var W=L&31;te(e,d,C[W]),d+=U[W],W>3&&(te(e,d,L>>5&8191),d+=Fe[W])}else te(e,d,M[L]),d+=S[L]}return te(e,d,M[256]),d+S[256]},qt=new xe([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),$e=new O(0),Gt=function(t,e,r,a,n,i){var o=i.z||t.length,s=new O(a+o+5*(1+Math.ceil(o/7e3))+n),l=s.subarray(a,s.length-n),c=i.l,d=(i.r||0)&7;if(e){d&&(l[0]=i.r>>3);for(var h=qt[e-1],u=h>>13,p=h&8191,v=(1<<r)-1,g=i.p||new P(32768),y=i.h||new P(v+1),_=Math.ceil(r/3),T=2*_,F=function(ue){return(t[ue]^t[ue+1]<<_^t[ue+2]<<T)&v},x=new xe(25e3),E=new P(288),R=new P(32),w=0,m=0,f=i.i||0,I=0,z=i.w||0,b=0;f+2<o;++f){var B=F(f),k=f&32767,A=y[B];if(g[k]=A,y[B]=k,z<=f){var M=o-f;if((w>7e3||I>24576)&&(M>423||!c)){d=Oe(t,l,0,x,E,R,m,I,b,f-b,d),I=w=m=0,b=f;for(var S=0;S<286;++S)E[S]=0;for(var S=0;S<30;++S)R[S]=0}var C=2,U=0,de=p,V=k-A&32767;if(M>2&&B==F(f-V))for(var Q=Math.min(u,M)-1,K=Math.min(32767,f),H=Math.min(258,M);V<=K&&--de&&k!=A;){if(t[f+C]==t[f+C-V]){for(var L=0;L<H&&t[f+L]==t[f+L-V];++L);if(L>C){if(C=L,U=V,L>Q)break;for(var W=Math.min(V,L-2),De=0,S=0;S<W;++S){var ce=f-V+S&32767,rt=g[ce],Ee=ce-rt&32767;Ee>De&&(De=Ee,A=ce)}}}k=A,A=g[k],V+=k-A&32767}if(U){x[I++]=268435456|ge[C]<<18|Me[U];var Ae=ge[C]&31,Re=Me[U]&31;m+=Te[Ae]+Fe[Re],++E[257+Ae],++R[Re],z=f+C,++w}else x[I++]=t[f],++E[t[f]]}}for(f=Math.max(f,z);f<o;++f)x[I++]=t[f],++E[t[f]];d=Oe(t,l,c,x,E,R,m,I,b,f-b,d),c||(i.r=d&7|l[d/8|0]<<3,d-=7,i.h=y,i.p=g,i.i=f,i.w=z)}else{for(var f=i.w||0;f<o+c;f+=65535){var he=f+65535;he>=o&&(l[d/8|0]=c,he=o),d=We(l,d+1,t.subarray(f,he))}i.i=o}return Ke(s,0,a+Ze(d)+n)},Zt=(function(){for(var t=new Int32Array(256),e=0;e<256;++e){for(var r=e,a=9;--a;)r=(r&1&&-306674912)^r>>>1;t[e]=r}return t})(),Kt=function(){var t=-1;return{p:function(e){for(var r=t,a=0;a<e.length;++a)r=Zt[r&255^e[a]]^r>>>8;t=r},d:function(){return~t}}},Wt=function(t,e,r,a,n){if(!n&&(n={l:1},e.dictionary)){var i=e.dictionary.subarray(-32768),o=new O(i.length+t.length);o.set(i),o.set(t,i.length),t=o,n.w=i.length}return Gt(t,e.level==null?6:e.level,e.mem==null?n.l?Math.ceil(Math.max(8,Math.min(13,Math.log(t.length)))*1.5):20:12+e.mem,r,a,n)},Xe=function(t,e){var r={};for(var a in t)r[a]=t[a];for(var a in e)r[a]=e[a];return r},N=function(t,e,r){for(;r;++e)t[e]=r,r>>>=8};function $t(t,e){return Wt(t,e||{},0,0)}var Je=function(t,e,r,a){for(var n in t){var i=t[n],o=e+n,s=a;Array.isArray(i)&&(s=Xe(a,i[1]),i=i[0]),i instanceof O?r[o]=[i,s]:(r[o+="/"]=[new O(0),s],Je(i,o,r,a))}},ze=typeof TextEncoder<"u"&&new TextEncoder,Xt=typeof TextDecoder<"u"&&new TextDecoder,Jt=0;try{Xt.decode($e,{stream:!0}),Jt=1}catch{}function G(t,e){var r;if(ze)return ze.encode(t);for(var a=t.length,n=new O(t.length+(t.length>>1)),i=0,o=function(c){n[i++]=c},r=0;r<a;++r){if(i+5>n.length){var s=new O(i+8+(a-r<<1));s.set(n),n=s}var l=t.charCodeAt(r);l<128||e?o(l):l<2048?(o(192|l>>6),o(128|l&63)):l>55295&&l<57344?(l=65536+(l&1047552)|t.charCodeAt(++r)&1023,o(240|l>>18),o(128|l>>12&63),o(128|l>>6&63),o(128|l&63)):(o(224|l>>12),o(128|l>>6&63),o(128|l&63))}return Ke(n,0,i)}var we=function(t){var e=0;if(t)for(var r in t){var a=t[r].length;a>65535&&le(9),e+=a+4}return e},Pe=function(t,e,r,a,n,i,o,s){var l=a.length,c=r.extra,d=s&&s.length,h=we(c);N(t,e,o!=null?33639248:67324752),e+=4,o!=null&&(t[e++]=20,t[e++]=r.os),t[e]=20,e+=2,t[e++]=r.flag<<1|(i<0&&8),t[e++]=n&&8,t[e++]=r.compression&255,t[e++]=r.compression>>8;var u=new Date(r.mtime==null?Date.now():r.mtime),p=u.getFullYear()-1980;if((p<0||p>119)&&le(10),N(t,e,p<<25|u.getMonth()+1<<21|u.getDate()<<16|u.getHours()<<11|u.getMinutes()<<5|u.getSeconds()>>1),e+=4,i!=-1&&(N(t,e,r.crc),N(t,e+4,i<0?-i-2:i),N(t,e+8,r.size)),N(t,e+12,l),N(t,e+14,h),e+=16,o!=null&&(N(t,e,d),N(t,e+6,r.attrs),N(t,e+10,o),e+=14),t.set(a,e),e+=l,h)for(var v in c){var g=c[v],y=g.length;N(t,e,+v),N(t,e+2,y),t.set(g,e+4),e+=4+y}return d&&(t.set(s,e),e+=d),e},Qt=function(t,e,r,a,n){N(t,e,101010256),N(t,e+8,r),N(t,e+10,r),N(t,e+12,a),N(t,e+16,n)};function er(t,e){e||(e={});var r={},a=[];Je(t,"",r,e);var n=0,i=0;for(var o in r){var s=r[o],l=s[0],c=s[1],d=c.level==0?0:8,h=G(o),u=h.length,p=c.comment,v=p&&G(p),g=v&&v.length,y=we(c.extra);u>65535&&le(11);var _=d?$t(l,c):l,T=_.length,F=Kt();F.p(l),a.push(Xe(c,{size:l.length,crc:F.d(),c:_,f:h,m:v,u:u!=o.length||v&&p.length!=g,o:n,compression:d})),n+=30+u+y+T,i+=76+2*(u+y)+(g||0)+T}for(var x=new O(i+22),E=n,R=i-n,w=0;w<a.length;++w){var h=a[w];Pe(x,h.o,h,h.f,h.u,h.c.length);var m=30+h.f.length+we(h.extra);x.set(h.c,h.o+m),Pe(x,n,h,h.f,h.u,h.c.length,h.o,h.m),n+=16+m+(h.m?h.m.length:0)}return Qt(x,n,a.length,R,E),x}const tr={lang:"Deutsch",save:"Speichern",load:"Laden",export:"Exportieren",size:"Kartengröße",ratio:"Seitenverhältnis",overlays:"Overlays",all:"Alle",none:"Keine",search:"Ort suchen …",fit:"Auswahl anzeigen",reset:"Drehung zurücksetzen",zoomIn:"Vergrößern",zoomOut:"Verkleinern",rotate:"Drehen",resize:"Skalieren",drag:"Rahmen verschieben",angle:"Drehung",area:"Ausschnitt",cancel:"Abbrechen",close:"Schließen",start:"Export starten",ready:"Bereit",error:"Fehler",invalid:"Ungültige Einstellungen",choose:"Mindestens eine Ebene auswählen",wait:"Vorbereitung",download:"ZIP herunterladen",vector:"Kartendaten laden",sat:"Satellitenbild laden",compress:"DDS komprimieren",package:"Paket erstellen",done:"Export abgeschlossen",stop:"Abbrechen",noData:"Keine Treffer",failed:"Daten konnten nicht geladen werden.",limit:"Gebiet zu groß. Bitte verkleinern.",test:"Auswahl",scale:"Maßstab",adjust:"Ziehe an den Ecken zum Skalieren",profile:"Spielwelt",warning:"Die tatsächlichen TF3-Maße weichen vom Formatnamen ab.",count:"ausgewählt",road:"Straßen",rail:"Gleise",water:"Gewässer",forest:"Wald",places:"Ortschaften",names:"Ortschaftsnamen",satellite:"Satellitenbild",tiny:"Winzig",small:"Klein",medium:"Mittel",large:"Groß",veryLarge:"Sehr groß",huge:"Riesig",mega:"Megalomanisch",giga:"Gigantisch",packageTitle:"Installationspaket exportieren",packageInfo:"Das ZIP enthält die Mod mit den ausgewählten Ebenen, das Shader-Werkzeug und eine deutsche Anleitung. Entpacke das ZIP und öffne INSTALL.txt."},rr={lang:"English",save:"Save",load:"Load",export:"Export",size:"Map size",ratio:"Aspect ratio",overlays:"Overlays",all:"All",none:"None",search:"Search places …",fit:"Fit selection",reset:"Reset rotation",zoomIn:"Zoom in",zoomOut:"Zoom out",rotate:"Rotate",resize:"Resize",drag:"Move selection",angle:"Rotation",area:"Region",cancel:"Cancel",close:"Close",start:"Start export",ready:"Ready",error:"Error",invalid:"Invalid settings",choose:"Select at least one layer",wait:"Preparing",download:"Download ZIP",vector:"Loading map data",sat:"Loading satellite image",compress:"Compressing DDS",package:"Creating package",done:"Export complete",stop:"Cancel",noData:"No results",failed:"Unable to load data.",limit:"Area too large. Reduce selection.",test:"Selection",scale:"Scale",adjust:"Drag corners to resize",profile:"Game world",warning:"Actual TF3 dimensions differ from the ratio label.",count:"selected",road:"Roads",rail:"Railways",water:"Water",forest:"Forest",places:"Settlements",names:"Place names",satellite:"Satellite",tiny:"Tiny",small:"Small",medium:"Medium",large:"Large",veryLarge:"Very large",huge:"Huge",mega:"Megalomaniac",giga:"Gigantomaniac",packageTitle:"Export installation package",packageInfo:"The ZIP contains the mod with the selected layers, the shader tool and English instructions. Extract the ZIP and open INSTALL.txt."},ar={lang:"Français",save:"Enregistrer",load:"Charger",export:"Exporter",size:"Taille de carte",ratio:"Format",overlays:"Calques",all:"Tous",none:"Aucun",search:"Rechercher un lieu …",fit:"Cadrer",reset:"Réinitialiser la rotation",zoomIn:"Zoom avant",zoomOut:"Zoom arrière",rotate:"Tourner",resize:"Redimensionner",drag:"Déplacer la zone",angle:"Rotation",area:"Zone",cancel:"Annuler",close:"Fermer",start:"Lancer l’export",ready:"Prêt",error:"Erreur",invalid:"Paramètres invalides",choose:"Choisir au moins un calque",wait:"Préparation",download:"Télécharger ZIP",vector:"Chargement des données",sat:"Chargement de l’image satellite",compress:"Compression DDS",package:"Création du paquet",done:"Export terminé",stop:"Annuler",noData:"Aucun résultat",failed:"Chargement impossible.",limit:"Réduisez la zone.",test:"Sélection",scale:"Échelle",adjust:"Faites glisser les coins",profile:"Monde du jeu",warning:"Les dimensions TF3 diffèrent du format indiqué.",count:"sélectionnés",road:"Routes",rail:"Voies ferrées",water:"Eau",forest:"Forêt",places:"Localités",names:"Noms des lieux",satellite:"Satellite",tiny:"Minuscule",small:"Petite",medium:"Moyenne",large:"Grande",veryLarge:"Très grande",huge:"Immense",mega:"Mégalomane",giga:"Gigantesque",packageTitle:"Exporter le pack d’installation",packageInfo:"Le ZIP contient le mod avec les calques choisis, l’outil de shader et les instructions en français. Décompressez le ZIP et ouvrez INSTALL.txt."},nr={lang:"Español",save:"Guardar",load:"Cargar",export:"Exportar",size:"Tamaño del mapa",ratio:"Proporción",overlays:"Capas",all:"Todas",none:"Ninguna",search:"Buscar lugar …",fit:"Ver selección",reset:"Restablecer giro",zoomIn:"Acercar",zoomOut:"Alejar",rotate:"Girar",resize:"Escalar",drag:"Mover selección",angle:"Rotación",area:"Región",cancel:"Cancelar",close:"Cerrar",start:"Iniciar exportación",ready:"Listo",error:"Error",invalid:"Ajustes no válidos",choose:"Selecciona una capa",wait:"Preparando",download:"Descargar ZIP",vector:"Cargando mapas",sat:"Cargando imagen satelital",compress:"Comprimiendo DDS",package:"Creando paquete",done:"Exportación completa",stop:"Cancelar",noData:"Sin resultados",failed:"Error al cargar los datos.",limit:"Reduce la región.",test:"Selección",scale:"Escala",adjust:"Arrastra las esquinas",profile:"Mundo del juego",warning:"Las medidas de TF3 difieren del formato nominal.",count:"seleccionadas",road:"Carreteras",rail:"Vías de tren",water:"Agua",forest:"Bosque",places:"Localidades",names:"Topónimos",satellite:"Satélite",tiny:"Diminuto",small:"Pequeño",medium:"Mediano",large:"Grande",veryLarge:"Muy grande",huge:"Enorme",mega:"Megalómano",giga:"Gigantesco",packageTitle:"Exportar paquete de instalación",packageInfo:"El ZIP incluye el mod con las capas seleccionadas, la herramienta de shaders y las instrucciones en español. Extrae el ZIP y abre INSTALL.txt."},ir={lang:"简体中文",save:"保存",load:"加载",export:"导出",size:"地图大小",ratio:"宽高比",overlays:"叠加层",all:"全选",none:"清空",search:"搜索地点…",fit:"查看选区",reset:"重置旋转",zoomIn:"放大",zoomOut:"缩小",rotate:"旋转",resize:"缩放",drag:"移动选区",angle:"旋转",area:"区域",cancel:"取消",close:"关闭",start:"开始导出",ready:"就绪",error:"错误",invalid:"设置无效",choose:"请至少选择一层",wait:"准备中",download:"下载 ZIP",vector:"加载地图数据",sat:"加载卫星图像",compress:"压缩 DDS",package:"创建文件包",done:"导出完成",stop:"取消",noData:"无结果",failed:"加载数据失败。",limit:"区域过大，请缩小。",test:"选区",scale:"比例尺",adjust:"拖动角点调整大小",profile:"游戏世界",warning:"TF3 实际尺寸与比例标签不同。",count:"已选择",road:"道路",rail:"铁路",water:"水域",forest:"森林",places:"居民区",names:"地名",satellite:"卫星图像",tiny:"极小",small:"小",medium:"中",large:"大",veryLarge:"很大",huge:"巨大",mega:"超大",giga:"特大",packageTitle:"导出安装包",packageInfo:"ZIP 压缩包包含带有所选图层的模组、着色器工具和中文安装说明。请解压后打开 INSTALL.txt。"},or={lang:"日本語",save:"保存",load:"読込",export:"エクスポート",size:"マップサイズ",ratio:"縦横比",overlays:"レイヤー",all:"すべて",none:"なし",search:"場所を検索…",fit:"選択範囲を表示",reset:"回転をリセット",zoomIn:"拡大",zoomOut:"縮小",rotate:"回転",resize:"サイズ変更",drag:"範囲を移動",angle:"回転",area:"地域",cancel:"キャンセル",close:"閉じる",start:"出力開始",ready:"準備完了",error:"エラー",invalid:"設定が無効です",choose:"レイヤーを選択してください",wait:"準備中",download:"ZIP をダウンロード",vector:"地図データを読込中",sat:"衛星画像を読込中",compress:"DDS を圧縮中",package:"パッケージ作成中",done:"出力完了",stop:"キャンセル",noData:"該当なし",failed:"データの読み込みに失敗しました。",limit:"範囲を小さくしてください。",test:"選択範囲",scale:"縮尺",adjust:"角をドラッグして調整",profile:"ゲーム世界",warning:"実際のサイズは表示の比率と異なります。",count:"選択中",road:"道路",rail:"線路",water:"水域",forest:"森林",places:"集落",names:"地名",satellite:"衛星画像",tiny:"極小",small:"小",medium:"中",large:"大",veryLarge:"特大",huge:"巨大",mega:"超巨大",giga:"最大",packageTitle:"インストールパッケージを出力",packageInfo:"ZIP には選択したレイヤーを含む MOD、シェーダーツール、日本語の手順書が入っています。解凍して INSTALL.txt を開いてください。"},sr={lang:"한국어",save:"저장",load:"불러오기",export:"내보내기",size:"지도 크기",ratio:"화면 비율",overlays:"레이어",all:"전체",none:"없음",search:"장소 검색…",fit:"선택 영역 보기",reset:"회전 초기화",zoomIn:"확대",zoomOut:"축소",rotate:"회전",resize:"크기 조절",drag:"영역 이동",angle:"회전",area:"지역",cancel:"취소",close:"닫기",start:"내보내기 시작",ready:"준비됨",error:"오류",invalid:"잘못된 설정",choose:"레이어를 선택하세요",wait:"준비 중",download:"ZIP 다운로드",vector:"지도 데이터 로딩",sat:"위성 사진 로딩",compress:"DDS 압축",package:"패키지 생성",done:"내보내기 완료",stop:"취소",noData:"결과 없음",failed:"데이터 로딩 실패",limit:"영역을 줄이세요.",test:"선택",scale:"축척",adjust:"모서리를 드래그하여 조절",profile:"게임 세계",warning:"실제 크기가 표시 비율과 다릅니다.",count:"선택됨",road:"도로",rail:"철도",water:"수역",forest:"숲",places:"주거지",names:"지명",satellite:"위성 사진",tiny:"초소형",small:"소형",medium:"중형",large:"대형",veryLarge:"특대형",huge:"거대",mega:"초거대",giga:"최대",packageTitle:"설치 패키지 내보내기",packageInfo:"ZIP 파일에는 선택한 레이어가 적용된 모드, 셰이더 도구 및 한국어 안내서가 들어 있습니다. 압축을 풀고 INSTALL.txt를 여세요."},lr={lang:"Русский",save:"Сохранить",load:"Загрузить",export:"Экспорт",size:"Размер карты",ratio:"Пропорции",overlays:"Слои",all:"Все",none:"Нет",search:"Найти место …",fit:"Показать область",reset:"Сброс поворота",zoomIn:"Увеличить",zoomOut:"Уменьшить",rotate:"Поворот",resize:"Масштаб",drag:"Переместить",angle:"Поворот",area:"Область",cancel:"Отмена",close:"Закрыть",start:"Начать экспорт",ready:"Готово",error:"Ошибка",invalid:"Неверные настройки",choose:"Выберите хотя бы один слой",wait:"Подготовка",download:"Скачать ZIP",vector:"Загрузка карты",sat:"Загрузка спутникового снимка",compress:"Сжатие DDS",package:"Создание архива",done:"Экспорт завершён",stop:"Отмена",noData:"Нет результатов",failed:"Ошибка загрузки данных.",limit:"Уменьшите область.",test:"Выбор",scale:"Масштаб",adjust:"Потяните за угол",profile:"Игровой мир",warning:"Размеры TF3 отличаются от указанной пропорции.",count:"выбрано",road:"Дороги",rail:"Железные дороги",water:"Вода",forest:"Лес",places:"Поселения",names:"Названия",satellite:"Спутник",tiny:"Миниатюрная",small:"Малая",medium:"Средняя",large:"Большая",veryLarge:"Очень большая",huge:"Огромная",mega:"Мегаломанская",giga:"Гигантская",packageTitle:"Экспорт установочного пакета",packageInfo:"В ZIP входят мод с выбранными слоями, инструмент для шейдера и инструкция на русском языке. Распакуйте архив и откройте INSTALL.txt."};var dr={de:tr,en:rr,fr:ar,es:nr,zh:ir,ja:or,ko:sr,ru:lr};const cr={title:"Terrain-Shader für Transport Fever 3",intro:"Wähle die unveränderte level_color.fs oder die Sicherung deines Original- oder T3-Shaders. Alles bleibt auf deinem Rechner. Kopiere die Dateien anschließend wie in INSTALL.txt beschrieben.",choose:"Shader oder Sicherung auswählen",backup:"1. Sicherung herunterladen",download:"2. Angepassten Shader herunterladen",ready:"Datei geprüft. Speichere zuerst level_color.fs.bak und lade danach die angepasste level_color.fs herunter.",invalid:"Datei nicht lesbar oder unbekannter Shader.",unsupported:"Dieser Browser kann die SHA-256-Prüfung nicht ausführen. Öffne Shader.html in einem aktuellen Browser wie Edge oder Chrome.",instructions:["Neidhard's TF3-MapOverlay","","1. Vorbereiten","Schließe TF3 und entpacke die ZIP-Datei vollständig. Klicke in der Steam-Bibliothek mit der rechten Maustaste auf Transport Fever 3. Wähle „Verwalten“ → „Lokale Dateien durchsuchen“, um den Spielordner zu öffnen.","Darin findest du den Terrain-Shader unter","base/content/rendering/programs/shaders/terrain/level_color.fs","","2. Shader sichern und anpassen","Öffne Shader.html im Browser und wähle die oben genannte level_color.fs. Unterstützt werden der Originalshader von Build 40464 und die geprüfte T3-Variante.","Brich ab, wenn du die Shader-Version nicht eindeutig bestimmen kannst.","Lade zuerst level_color.fs.bak herunter und bewahre die Datei außerhalb des Spielordners auf. Behalte vorhandene Sicherungen. Lade danach den angepassten Shader in einen leeren Ordner herunter. Er muss genau level_color.fs heißen.","","3. Dateien kopieren","Öffne im Explorer den Modordner deines Steam-Kontos. <ID> steht hier für die Nummer deines Benutzerordners.","Steam/userdata/<ID>/3493540/local/mods","Verschiebe eine vorhandene Version von Neidhard-TF3-MapOverlay zur Sicherung aus dem Modordner. Kopiere aus dem entpackten Paket den Ordner mods/Neidhard-TF3-MapOverlay in den Modordner. Prüfe, ob die Datei mods/Neidhard-TF3-MapOverlay/mod.json vorhanden ist. Lass andere Mods einschließlich RBK Revision 9 unverändert.","Ersetze jetzt die in Schritt 1 genannte Datei durch die angepasste level_color.fs. Shader.html enthält bereits den Code aus shader/overlay.glsl. install.json dokumentiert den Export.","","4. In TF3","Aktiviere Neidhard's TF3-MapOverlay und deaktiviere andere Overlay-Mods. Wähle dieselbe Kartengröße und dasselbe Seitenverhältnis wie beim Export. Anfangs sind alle Ebenen aus. Über das Geländesymbol oben links schaltest du die exportierten Ebenen einzeln ein.","","Wiederherstellen","Schließe TF3. Verschiebe nur Neidhard-TF3-MapOverlay aus dem Modordner und kopiere die Sicherung unter dem Namen level_color.fs an den Ort aus Schritt 1 zurück. Das stellt bei einer T3-Sicherung den T3-Shader wieder her. Überschreibe nach einem Spielupdate keinen neueren Shader mit einer alten Sicherung."]},hr={title:"Terrain shader for Transport Fever 3",intro:"Select an unmodified level_color.fs or a backup of the original or T3 shader. Everything stays on your computer. Follow INSTALL.txt to copy the files into place.",choose:"Select shader or backup",backup:"1. Download backup",download:"2. Download patched shader",ready:"File verified. Save level_color.fs.bak first, then download the patched level_color.fs.",invalid:"Unreadable file or unknown shader.",unsupported:"This browser cannot run the SHA-256 check. Open Shader.html in a current browser such as Edge or Chrome.",instructions:["Neidhard's TF3-MapOverlay","","1. Prepare","Close TF3 and extract the entire ZIP. In your Steam library, right-click Transport Fever 3 and select Manage → Browse local files to open the game folder.","Find the terrain shader inside that folder at","base/content/rendering/programs/shaders/terrain/level_color.fs","","2. Back up and patch the shader","Open Shader.html in your browser and select the level_color.fs from step 1. Supported files are the original shader from build 40464 and the verified T3 version.","Stop if you cannot identify the shader version.","Download level_color.fs.bak first and store it outside the game folder. Keep existing backups. Then download the patched shader to an empty folder. Its exact filename must be level_color.fs.","","3. Copy the files","In File Explorer, open the mods folder for your Steam account. Replace <ID> with the number of your user folder.","Steam/userdata/<ID>/3493540/local/mods","If Neidhard-TF3-MapOverlay is already present, move it outside the mods folder for safekeeping. Copy the extracted mods/Neidhard-TF3-MapOverlay folder into the mods folder. Check that mod.json is directly inside Neidhard-TF3-MapOverlay. Leave all other mods including RBK revision 9 untouched.","Replace the file from step 1 with the patched level_color.fs. Shader.html already includes the code from shader/overlay.glsl. The export details are in install.json.","","4. In TF3","Enable Neidhard's TF3-MapOverlay and disable other overlay mods. Use the map size and aspect ratio selected for the export. All layers start off. Click the terrain icon at the top left to enable individual exported layers.","","Restore","Close TF3. Move only Neidhard-TF3-MapOverlay out of the mods folder. Copy your backup to the location in step 1 and name the copy level_color.fs. A T3 backup restores the T3 shader. After a game update, never overwrite a newer shader with an old backup."]},ur={title:"Shader de terrain pour Transport Fever 3",intro:"Sélectionnez le fichier level_color.fs intact ou une sauvegarde du shader d’origine ou T3. Tout reste sur votre ordinateur. Suivez ensuite les indications du fichier INSTALL.txt pour copier les fichiers.",choose:"Sélectionner un shader ou une sauvegarde",backup:"1. Télécharger la sauvegarde",download:"2. Télécharger le shader modifié",ready:"Fichier vérifié. Enregistrez d’abord level_color.fs.bak, puis téléchargez le fichier level_color.fs modifié.",invalid:"Fichier illisible ou shader inconnu.",unsupported:"Ce navigateur ne permet pas la vérification SHA-256. Ouvrez Shader.html avec une version récente d’Edge ou de Chrome.",instructions:["Neidhard's TF3-MapOverlay","","1. Préparation","Fermez TF3 et extrayez tout le contenu du ZIP. Dans la bibliothèque Steam, faites un clic droit sur Transport Fever 3 et choisissez Gérer → Parcourir les fichiers locaux pour ouvrir le dossier du jeu.","Dans ce dossier, le shader de terrain se trouve à cet emplacement","base/content/rendering/programs/shaders/terrain/level_color.fs","","2. Sauvegarder et modifier le shader","Ouvrez Shader.html dans le navigateur et sélectionnez le fichier level_color.fs de l’étape 1. Le shader d’origine du build 40464 et la variante T3 vérifiée sont pris en charge.","En cas de doute sur la version du shader, arrêtez la procédure.","Téléchargez d’abord level_color.fs.bak et conservez ce fichier hors du dossier du jeu. Gardez les sauvegardes existantes. Téléchargez ensuite le shader modifié dans un dossier vide. Le fichier doit s’appeler exactement level_color.fs.","","3. Copier les fichiers","Dans l’Explorateur de fichiers, ouvrez le dossier des mods de votre compte Steam. Remplacez <ID> par le numéro de votre dossier utilisateur.","Steam/userdata/<ID>/3493540/local/mods","Si le dossier Neidhard-TF3-MapOverlay existe déjà, déplacez-le hors du dossier des mods pour le conserver. Copiez le dossier extrait mods/Neidhard-TF3-MapOverlay dans le dossier des mods. Vérifiez que mod.json se trouve directement dans Neidhard-TF3-MapOverlay. Laissez les autres mods intacts, y compris RBK révision 9.","Remplacez le fichier de l’étape 1 par le fichier level_color.fs modifié. Shader.html contient déjà le code de shader/overlay.glsl. Le fichier install.json décrit l’export.","","4. Dans TF3","Activez Neidhard's TF3-MapOverlay et désactivez les autres mods de superposition. Choisissez la taille et les proportions de carte utilisées pour l’export. Tous les calques sont désactivés au départ. Cliquez sur l’icône du terrain en haut à gauche pour activer les calques exportés de votre choix.","","Restauration","Fermez TF3. Sortez uniquement Neidhard-TF3-MapOverlay du dossier des mods. Copiez la sauvegarde à l’emplacement de l’étape 1 sous le nom level_color.fs. Une sauvegarde T3 rétablit le shader T3. Après une mise à jour du jeu, ne remplacez jamais un shader plus récent par une ancienne sauvegarde."]},fr={title:"Shader de terreno para Transport Fever 3",intro:"Selecciona el archivo level_color.fs sin modificar o una copia de seguridad del shader original o T3. Todo se procesa en tu equipo. Sigue las instrucciones de INSTALL.txt para copiar los archivos.",choose:"Seleccionar shader o copia de seguridad",backup:"1. Descargar copia de seguridad",download:"2. Descargar shader modificado",ready:"Archivo verificado. Guarda primero level_color.fs.bak y luego descarga el archivo level_color.fs modificado.",invalid:"No se puede leer el archivo o el shader es desconocido.",unsupported:"Este navegador no permite la verificación SHA-256. Abre Shader.html con una versión reciente de Edge o Chrome.",instructions:["Neidhard's TF3-MapOverlay","","1. Preparación","Cierra TF3 y extrae todo el contenido del ZIP. En la biblioteca de Steam, haz clic derecho en Transport Fever 3 y elige Administrar → Ver archivos locales para abrir la carpeta del juego.","Dentro de esa carpeta encontrarás el shader de terreno en esta ruta","base/content/rendering/programs/shaders/terrain/level_color.fs","","2. Guardar una copia de seguridad y modificar el shader","Abre Shader.html en el navegador y selecciona el archivo level_color.fs del paso 1. Se admiten el shader original de la compilación 40464 y la variante T3 verificada.","Detente si no puedes identificar la versión del shader.","Descarga primero level_color.fs.bak y guárdalo fuera de la carpeta del juego. Conserva las copias anteriores. Después, descarga el shader modificado en una carpeta vacía. El nombre del archivo debe ser exactamente level_color.fs.","","3. Copiar los archivos","En el Explorador de archivos, abre la carpeta de mods de tu cuenta de Steam. Sustituye <ID> por el número de tu carpeta de usuario.","Steam/userdata/<ID>/3493540/local/mods","Si ya existe la carpeta Neidhard-TF3-MapOverlay, muévela fuera de la carpeta de mods para conservarla. Copia la carpeta extraída mods/Neidhard-TF3-MapOverlay en la carpeta de mods. Comprueba que mod.json esté directamente dentro de Neidhard-TF3-MapOverlay. Deja intactos los demás mods, incluida la revisión 9 de RBK.","Reemplaza el archivo del paso 1 por el archivo level_color.fs modificado. Shader.html ya incluye el código de shader/overlay.glsl. El archivo install.json contiene los datos de la exportación.","","4. En TF3","Activa Neidhard's TF3-MapOverlay y desactiva los demás mods de superposición. Elige el tamaño y la relación de aspecto del mapa usados en la exportación. Todas las capas están desactivadas al inicio. Pulsa el icono del terreno en la esquina superior izquierda para activar las capas exportadas que quieras.","","Restauración","Cierra TF3. Mueve solo Neidhard-TF3-MapOverlay fuera de la carpeta de mods. Coloca una copia del archivo de respaldo en la ubicación del paso 1 con el nombre level_color.fs. Una copia de T3 restaura el shader T3. Tras actualizar el juego, nunca reemplaces un shader más reciente por una copia antigua."]},pr={title:"Transport Fever 3 地形着色器",intro:"请选择未修改的 level_color.fs 或原版、T3 版着色器的备份。所有操作均在本机完成。随后请按 INSTALL.txt 中的说明复制文件。",choose:"选择着色器或备份",backup:"1. 下载备份",download:"2. 下载修改后的着色器",ready:"文件验证通过。请先保存 level_color.fs.bak，再下载修改后的 level_color.fs。",invalid:"文件无法读取或着色器版本未知。",unsupported:"此浏览器无法执行 SHA-256 验证。请使用新版 Edge 或 Chrome 打开 Shader.html。",instructions:["Neidhard's TF3-MapOverlay","","1. 准备工作","关闭 TF3，完整解压 ZIP 文件。在 Steam 库中右键单击 Transport Fever 3，选择“管理”→“浏览本地文件”以打开游戏目录。","地形着色器在游戏目录中的相对路径如下。","base/content/rendering/programs/shaders/terrain/level_color.fs","","2. 备份并修改着色器","在浏览器中打开 Shader.html，选择第 1 步中的 level_color.fs。支持内部版本 40464 的原版着色器和已验证的 T3 版本。","如果无法确定着色器版本，请停止操作。","先下载 level_color.fs.bak 并保存在游戏目录之外。保留已有备份。然后将修改后的着色器下载到空文件夹中，确保文件名为 level_color.fs。","","3. 复制文件","在文件资源管理器中打开 Steam 帐户的模组目录。将 <ID> 替换为用户文件夹的数字编号。","Steam/userdata/<ID>/3493540/local/mods","如果已有 Neidhard-TF3-MapOverlay 文件夹，请先将其移出模组目录并妥善保留。将解压后的 mods/Neidhard-TF3-MapOverlay 文件夹复制到模组目录。确认 mod.json 直接位于 Neidhard-TF3-MapOverlay 文件夹下。保留其他模组（包括 RBK 第 9 版）不变。","用修改后的 level_color.fs 替换第 1 步中的文件。Shader.html 已包含 shader/overlay.glsl 中的代码。install.json 记录了导出信息。","","4. 在 TF3 中使用","启用 Neidhard's TF3-MapOverlay，停用其他地图叠加模组。选择与导出时相同的地图大小和宽高比。所有图层初始均为关闭状态。单击左上角的地形图标，即可逐一启用已导出的图层。","","恢复","关闭 TF3。仅将 Neidhard-TF3-MapOverlay 移出模组目录。将备份复制到第 1 步中的位置，并将副本命名为 level_color.fs。使用 T3 备份会恢复 T3 着色器。游戏更新后，请勿用旧备份覆盖新版着色器。"]},vr={title:"Transport Fever 3 地形シェーダー",intro:"未変更の level_color.fs、またはオリジナル版か T3 版のシェーダーのバックアップを選択してください。処理はすべてお使いのパソコンで行われます。次に INSTALL.txt の手順に従ってファイルをコピーしてください。",choose:"シェーダーまたはバックアップを選択",backup:"1. バックアップをダウンロード",download:"2. 変更済みシェーダーをダウンロード",ready:"ファイルを確認しました。まず level_color.fs.bak を保存し、次に変更済みの level_color.fs をダウンロードしてください。",invalid:"ファイルを読み込めないか、未対応のシェーダーです。",unsupported:"このブラウザーでは SHA-256 による確認ができません。最新版の Edge または Chrome で Shader.html を開いてください。",instructions:["Neidhard's TF3-MapOverlay","","1. 準備","TF3 を終了し、ZIP ファイルをすべて展開します。Steam ライブラリで Transport Fever 3 を右クリックし、「管理」→「ローカルファイルを閲覧」を選択するとゲームフォルダーが開きます。","ゲームフォルダー内の地形シェーダーは次の場所にあります。","base/content/rendering/programs/shaders/terrain/level_color.fs","","2. シェーダーのバックアップと変更","ブラウザーで Shader.html を開き、手順 1 の level_color.fs を選択します。ビルド 40464 のオリジナル版と、動作確認済みの T3 版に対応しています。","シェーダーのバージョンを確認できない場合は作業を中止してください。","まず level_color.fs.bak をダウンロードし、ゲームフォルダーの外に保存します。既存のバックアップも保管してください。次に変更済みシェーダーを空のフォルダーにダウンロードします。ファイル名が正確に level_color.fs であることを確認してください。","","3. ファイルのコピー","エクスプローラーで Steam アカウントの MOD フォルダーを開きます。<ID> はユーザーフォルダーの番号に置き換えてください。","Steam/userdata/<ID>/3493540/local/mods","すでに Neidhard-TF3-MapOverlay がある場合は MOD フォルダーの外に移して保管します。展開した mods/Neidhard-TF3-MapOverlay フォルダーを MOD フォルダーにコピーし、Neidhard-TF3-MapOverlay の直下に mod.json があることを確認します。RBK リビジョン 9 を含む他の MOD には手を加えないでください。","手順 1 のファイルを変更済みの level_color.fs で置き換えます。Shader.html には shader/overlay.glsl のコードが含まれています。エクスポートの詳細は install.json に記録されています。","","4. TF3 での操作","Neidhard's TF3-MapOverlay を有効にし、他の地図オーバーレイ MOD を無効にします。エクスポート時と同じマップサイズと縦横比を選択します。起動時は全レイヤーがオフです。左上の地形アイコンからエクスポートしたレイヤーを個別に有効にできます。","","元に戻す","TF3 を終了します。Neidhard-TF3-MapOverlay だけを MOD フォルダーの外へ移します。バックアップを手順 1 の場所にコピーし、コピーしたファイルの名前を level_color.fs にします。T3 版のバックアップを使うと T3 版に戻ります。ゲーム更新後は新しいシェーダーを古いバックアップで上書きしないでください。"]},gr={title:"Transport Fever 3 지형 셰이더",intro:"수정하지 않은 level_color.fs 또는 원본이나 T3 셰이더의 백업을 선택하세요. 모든 처리는 이 컴퓨터에서 이루어집니다. 다음으로 INSTALL.txt의 안내에 따라 파일을 복사하세요.",choose:"셰이더 또는 백업 선택",backup:"1. 백업 다운로드",download:"2. 수정한 셰이더 다운로드",ready:"파일이 확인되었습니다. 먼저 level_color.fs.bak을 저장한 다음 수정한 level_color.fs를 다운로드하세요.",invalid:"파일을 읽을 수 없거나 알 수 없는 셰이더입니다.",unsupported:"이 브라우저에서는 SHA-256 검사를 실행할 수 없습니다. 최신 Edge 또는 Chrome에서 Shader.html을 여세요.",instructions:["Neidhard's TF3-MapOverlay","","1. 준비","TF3를 종료하고 ZIP 파일의 압축을 모두 풉니다. Steam 라이브러리에서 Transport Fever 3를 마우스 오른쪽 버튼으로 클릭한 뒤 관리 → 로컬 파일 탐색을 선택하여 게임 폴더를 엽니다.","게임 폴더에서 지형 셰이더의 위치는 다음과 같습니다.","base/content/rendering/programs/shaders/terrain/level_color.fs","","2. 셰이더 백업 및 수정","브라우저에서 Shader.html을 열고 1단계의 level_color.fs를 선택합니다. 빌드 40464의 원본 셰이더와 검증된 T3 버전을 지원합니다.","셰이더 버전을 확인할 수 없으면 작업을 중지하세요.","먼저 level_color.fs.bak을 다운로드하여 게임 폴더 밖에 보관합니다. 기존 백업도 그대로 보관하세요. 다음으로 수정한 셰이더를 빈 폴더에 다운로드합니다. 파일 이름이 정확히 level_color.fs인지 확인하세요.","","3. 파일 복사","파일 탐색기에서 Steam 계정의 모드 폴더를 엽니다. <ID>를 사용자 폴더의 번호로 바꾸세요.","Steam/userdata/<ID>/3493540/local/mods","기존 Neidhard-TF3-MapOverlay 폴더가 있으면 모드 폴더 밖으로 옮겨 보관합니다. 압축을 푼 mods/Neidhard-TF3-MapOverlay 폴더를 모드 폴더에 복사합니다. Neidhard-TF3-MapOverlay 바로 아래에 mod.json이 있어야 합니다. RBK 리비전 9를 비롯한 다른 모드는 그대로 두세요.","1단계의 파일을 수정한 level_color.fs로 교체합니다. Shader.html에 shader/overlay.glsl의 코드가 이미 포함되어 있습니다. 내보내기 정보는 install.json에 기록되어 있습니다.","","4. TF3에서 사용","Neidhard's TF3-MapOverlay를 활성화하고 다른 지도 오버레이 모드는 비활성화합니다. 내보낼 때와 같은 지도 크기와 화면 비율을 선택합니다. 시작할 때는 모든 레이어가 꺼져 있습니다. 왼쪽 위 지형 아이콘을 클릭하면 내보낸 레이어를 개별적으로 켤 수 있습니다.","","복원","TF3를 종료합니다. 모드 폴더에서 Neidhard-TF3-MapOverlay만 밖으로 옮깁니다. 백업 파일을 1단계의 위치에 복사하고 복사본의 이름을 level_color.fs로 바꿉니다. T3 백업을 사용하면 T3 셰이더로 돌아갑니다. 게임 업데이트 후에는 새 셰이더를 이전 백업으로 덮어쓰지 마세요."]},mr={title:"Шейдер ландшафта для Transport Fever 3",intro:"Выберите неизменённый файл level_color.fs или резервную копию исходного шейдера либо версии T3. Все операции выполняются на вашем компьютере. Затем скопируйте файлы по инструкции из INSTALL.txt.",choose:"Выбрать шейдер или резервную копию",backup:"1. Скачать резервную копию",download:"2. Скачать изменённый шейдер",ready:"Файл проверен. Сначала сохраните level_color.fs.bak, затем скачайте изменённый файл level_color.fs.",invalid:"Не удалось прочитать файл или распознать шейдер.",unsupported:"Браузер не поддерживает проверку SHA-256. Откройте Shader.html в актуальной версии Edge или Chrome.",instructions:["Neidhard's TF3-MapOverlay","","1. Подготовка","Закройте TF3 и полностью распакуйте ZIP-архив. В библиотеке Steam нажмите правой кнопкой мыши на Transport Fever 3 и выберите «Управление» → «Просмотреть локальные файлы». Откроется папка игры.","В папке игры найдите шейдер ландшафта по следующему пути.","base/content/rendering/programs/shaders/terrain/level_color.fs","","2. Резервное копирование и изменение шейдера","Откройте Shader.html в браузере и выберите файл level_color.fs из шага 1. Поддерживаются исходный шейдер сборки 40464 и проверенный вариант T3.","Если вы не уверены в версии шейдера, остановите установку.","Сначала скачайте level_color.fs.bak и сохраните его вне папки игры. Сохраните и прежние резервные копии. Затем скачайте изменённый шейдер в пустую папку. Файл должен называться ровно level_color.fs.","","3. Копирование файлов","В Проводнике откройте папку модов своей учётной записи Steam. Вместо <ID> подставьте номер папки пользователя.","Steam/userdata/<ID>/3493540/local/mods","Если папка Neidhard-TF3-MapOverlay уже существует, переместите её за пределы папки модов для сохранности. Скопируйте распакованную папку mods/Neidhard-TF3-MapOverlay в папку модов. Убедитесь, что файл mod.json находится непосредственно в Neidhard-TF3-MapOverlay. Оставьте остальные моды, включая девятую ревизию RBK, без изменений.","Замените файл из шага 1 изменённым файлом level_color.fs. Код из shader/overlay.glsl уже встроен в Shader.html. В файле install.json содержатся сведения об экспорте.","","4. В игре","Включите Neidhard's TF3-MapOverlay и отключите другие моды наложения карт. Выберите те же размер карты и соотношение сторон, что и при экспорте. При запуске все слои выключены. Нажмите значок ландшафта слева вверху, чтобы включить нужные слои из пакета.","","Восстановление","Закройте TF3. Переместите из папки модов только Neidhard-TF3-MapOverlay. Скопируйте резервный файл в папку из шага 1 под именем level_color.fs. Копия версии T3 вернёт шейдер T3. После обновления игры не заменяйте новый шейдер старой резервной копией."]};var yr={de:cr,en:hr,fr:ur,es:fr,zh:pr,ja:vr,ko:gr,ru:mr},wr=`// Embedded verbatim in the offline Shader.html. Keep this module self-contained.
const originalHash='aaa7f40998b01b7ab382cf8d8d24264a7696c9e8a76f530ef3b9fb6c21e0b431'
const t3Hash='4ca5986bd56374906fb9bf2b4477c5dfb7febac3989e3cad529144cf410307da'

export function insertOverlay(source,overlay,t3){
 const changes=[
  ['vec3 getLevelColor(',overlay+'\\nvec3 getLevelColor('],
  ['pos = pos * doSizeoStrength.x;', 'vec2 neidhardXY=pos.xy;\\n    pos = pos * doSizeoStrength.x;']
 ]
 for(const expr of ['color','overlay(col0, col.rgb)']){
  const val=t3?'RBK_T3('+expr+')':expr
  changes.push(['return '+val+';','return NEIDHARD_MAP('+val+');'])
 }
 for(const [before,after] of changes){
  if(source.split(before).length!==2)throw Error('unknown')
  source=source.replace(before,()=>after)
 }
 return source
}

export async function patch(bytes,overlay){
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 const digest=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')
 if(digest!==originalHash&&digest!==t3Hash)throw Error('unknown')
 const source=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)
 return new TextEncoder().encode(insertOverlay(source,overlay,digest===t3Hash))
}

export function attachPicker(overlay,labels){
 const picker=document.getElementById('picker')
 const status=document.getElementById('status')
 const backup=document.getElementById('backup')
 const download=document.getElementById('download')
 if(!globalThis.crypto?.subtle){
  picker.disabled=true
  status.textContent=labels.unsupported
  return
 }
 let patchURL
 picker.onchange=async()=>{
  if(backup.href)URL.revokeObjectURL(backup.href)
  if(patchURL)URL.revokeObjectURL(patchURL)
  backup.removeAttribute('href')
  download.removeAttribute('href')
  backup.onclick=null
  status.textContent=''
  const file=picker.files[0]
  if(!file)return
  try{
   if(file.size>2*1024*1024)throw Error('unknown')
   const bytes=await file.arrayBuffer()
   const result=await patch(bytes,overlay)
   if(picker.files[0]!==file)return
   backup.href=URL.createObjectURL(new Blob([bytes]))
   patchURL=URL.createObjectURL(new Blob([result]))
   backup.onclick=()=>{download.href=patchURL}
   status.textContent=file.name+' · '+labels.ready
  }catch{
   if(picker.files[0]===file)status.textContent=labels.invalid
  }
 }
}
`,Qe=`// Neidhard's TF3-MapOverlay 1.0, game build 40464
#if defined(UG_COMPILE_SPIRV) && (DEPTH_LOC != 1)
#include "/rendering/programs/shaders/pbr/atmosphere.h.glsl"
vec3 neidhardOverlay(vec3 ground, vec2 world, int material) {
    vec3 cfg=u_dataBlock.data[material].xyz;
    float tag=cfg.y*4096.0-721.0;
    if(cfg.z!=0.0 || tag<0.0 || tag>39.0 || tag!=floor(tag)) return ground;
    const vec2 dimensions[40]=vec2[40](
        vec2(4096.0,4096.0),
        vec2(2560.0,5120.0),
        vec2(2048.0,6144.0),
        vec2(2048.0,6144.0),
        vec2(1536.0,7680.0),
        vec2(8192.0,8192.0),
        vec2(5632.0,11264.0),
        vec2(4608.0,13824.0),
        vec2(4096.0,13824.0),
        vec2(3584.0,17920.0),
        vec2(11264.0,11264.0),
        vec2(8192.0,16384.0),
        vec2(6656.0,19968.0),
        vec2(5632.0,22528.0),
        vec2(5120.0,25600.0),
        vec2(14336.0,14336.0),
        vec2(10240.0,20480.0),
        vec2(8192.0,24576.0),
        vec2(7168.0,28672.0),
        vec2(6144.0,32256.0),
        vec2(16384.0,16384.0),
        vec2(11264.0,22528.0),
        vec2(9216.0,27648.0),
        vec2(8192.0,32768.0),
        vec2(7168.0,35840.0),
        vec2(20480.0,20480.0),
        vec2(14336.0,28672.0),
        vec2(11776.0,35328.0),
        vec2(10240.0,40960.0),
        vec2(8704.0,43520.0),
        vec2(24576.0,24576.0),
        vec2(16896.0,33792.0),
        vec2(13824.0,41472.0),
        vec2(12288.0,49152.0),
        vec2(10752.0,53760.0),
        vec2(28672.0,28672.0),
        vec2(20480.0,40960.0),
        vec2(16384.0,49152.0),
        vec2(14336.0,57344.0),
        vec2(12800.0,64000.0));
    const vec4 layouts[5]=vec4[5](
        vec4(2040,2040,2048,4096),
        vec4(2040,4080,2048,4096),
        vec4(1160,3480,1168,8192),
        vec4(1160,4640,1168,8192),
        vec4(1160,5800,1168,8192));
    int index=int(tag);
    vec2 uv=world*vec2(1.0,-1.0)/dimensions[index]+vec2(0.5);
    if(any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1))))return ground;
    vec4 layoutN=layouts[index%5];
    int cols=index%5>=2?7:4;
    float signalN=fract(u_atmosphere.cloudBase)*512.0-256.0;
    int mask=signalN>=0.0 && signalN<=127.0 && abs(signalN-round(signalN))<0.15 ? int(round(signalN)) : 0;
    if(mask==0)return ground;
    int slotN=material*4+3;
    vec3 grey=textureLod(sampler2D(textures[NonUniformIndex(slotN)],samplers3),vec2(0.5/8192.0),0.0).rgb;
    const int orderN[7]=int[7](6,3,4,2,0,1,5);
    for(int k=0;k<7;k++){
        int i=orderN[k];
        if((mask & (1<<i))==0)continue;
        vec2 origin=vec2(i%cols,i/cols)*layoutN.zw+vec2(4.5);
        vec2 st=(origin+uv*(layoutN.xy-vec2(1.0)))/8192.0;
        vec3 col=textureLod(sampler2D(textures[NonUniformIndex(slotN)],samplers3),st,0.0).rgb;
        vec3 d=abs(col-grey);
        float a=smoothstep(.018,.12,max(max(d.x,d.y),d.z));
        if(i==3||i==4||i==6)a*=.60;
        ground=mix(ground,col,a);
    }
    return ground;
}
#define NEIDHARD_MAP(c) neidhardOverlay(c,neidhardXY,iLevel)
#else
#define NEIDHARD_MAP(c) c
#endif`;const Ce=Object.assign({"../../mod/_metadata/modinfo.json":Nt,"../../mod/content/gui/map.css.lua":Mt,"../../mod/content/gui/map.res.lua":Lt,"../../mod/content/gui/map.script.lua":Ot,"../../mod/content/mod.script.lua":zt,"../../mod/mod.json":Pt,"../../mod/sources.txt":Ct,"../../mod/strings.json":Vt}),et="mods/Neidhard-TF3-MapOverlay/",Ve=et+"content/terrain/maps.dds",X=t=>t.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");function _r(t,e){const{ready:r,invalid:a,unsupported:n}=e,i=JSON.stringify([Qe,{ready:r,invalid:a,unsupported:n}]).replaceAll("<","\\u003c");return`<!doctype html>
<html lang="${t}"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${X(e.title)}</title>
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
<h1>${X(e.title)}</h1>
<p>${X(e.intro)}</p>
<label>${X(e.choose)}<input type="file" id="picker"></label>
<p id="status" role="status"></p>
<a id="backup" download="level_color.fs.bak">${X(e.backup)}</a>
<a id="download" download="level_color.fs">${X(e.download)}</a>
</main>
<script type="module">
${wr}
attachPicker(...${i})
<\/script>
</body></html>`}function xr(t,e){const[r,...a]=e.instructions,n=dr[t.lang],[i,o]=_e(t),s=[n.size+" · "+n[at[t.size]],n.ratio+" · 1 : "+t.ratio,n.profile+" · "+i+" × "+o+" m"];return i*t.ratio!==o&&s.push(n.warning),[r,"",...s,...a,""].join(`\r
`)}function Tr(t){if(!(t instanceof Uint8Array)||t.length!==33554560)throw Error("invalid");const e=new DataView(t.buffer,t.byteOffset,128);if(e.getUint32(0,!0)!==542327876||e.getUint32(12,!0)!==8192||e.getUint32(16,!0)!==8192||e.getUint32(84,!0)!==827611204)throw Error("invalid")}function Fr(t,e,r){const a=st(t),n={MASK:dt(a),TAG:721+a.size*5+a.ratio-1};if(!n.MASK||Object.keys(Ce).length!==8)throw Error("invalid");Tr(e);const i=yr[a.lang],o={...r,texture:Ve,tag:n.TAG,mask:n.MASK,language:a.lang},s={[Ve]:e,"install.json":G(JSON.stringify(o,null,2)),"INSTALL.txt":G(xr(a,i)),"shader/overlay.glsl":G(Qe),"Shader.html":G(_r(a.lang,i))};for(const[l,c]of Object.entries(Ce)){const d=c.replace(/@@(\w+)@@/g,(h,u)=>{if(!Object.hasOwn(n,u))throw Error("invalid");return n[u]});s[et+l.slice(10)]=G(d)}return er(s,{level:1})}async function tt(t,e,r=25e3){const a=AbortSignal.timeout(r),n=await fetch(t,{signal:a,credentials:"omit",redirect:"error"});if(!n.ok)throw Error("failed");return n}async function Dr(t){const r=(await(await tt("https://tiles.openfreemap.org/planet")).json()).tiles?.[0];if(!r?.startsWith("https://tiles.openfreemap.org/planet/")||!["{z}","{x}","{y}"].every(a=>r.includes(a)))throw Error("failed");return r}async function Er(t,e,r){const[a,n,i]=t.split("/"),o=e?e.replace("{z}",a).replace("{x}",n).replace("{y}",i):"https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/GoogleMapsCompatible/"+a+"/"+i+"/"+n+".jpg";for(let s=0;;s++)try{r?.throwIfAborted();const l=await tt(o,r);if(!e&&!l.headers.get("content-type")?.startsWith("image/jpeg"))throw Error("failed");const c=await l.arrayBuffer();if(!c.byteLength)throw Error("failed");return c}catch(l){if(s>=2||r?.aborted)throw l;await new Promise(c=>setTimeout(c,1e3*2**s))}}function Ar(){const t=new Uint8Array(33554560),e=new Uint32Array(t.buffer,0,32);e.set([542327876,124,528391,8192,8192,33554432,0,1]),e.set([32,4,827611204],19),e[27]=4096;const r=new Uint32Array(t.buffer,128);for(let a=0;a<r.length;a+=2)r[a]=2215674896;return t}const J=(t,e)=>(t[e]&248)<<8|(t[e+1]&252)<<3|t[e+2]>>3;function Rr(t,e,r,a,n,i){const o=new Uint32Array(t.buffer,128),s=e.getImageData(0,0,n,i).data,l=new Int32Array(16);for(let h=0;h<16;h++)l[h]=((h>>2)*n+h%4)*4;const c=new Int32Array(3),d=new Int32Array(3);for(let h=0;h<i;h+=4)for(let u=0;u<n;u+=4){const p=(h*n+u)*4;c.fill(p),d.fill(p);for(let w=1;w<16;w++){const m=p+l[w];for(let f=0;f<3;f++)s[m+f]<s[c[f]+f]&&(c[f]=m),s[m+f]>s[d[f]+f]&&(d[f]=m)}let v=0;for(let w=1;w<3;w++)s[d[w]+w]-s[c[w]+w]>s[d[v]+v]-s[c[v]+v]&&(v=w);let g=d[v],y=c[v];J(s,g)<J(s,y)&&([g,y]=[y,g]);const _=s[g]-s[y],T=s[g+1]-s[y+1],F=s[g+2]-s[y+2],x=_*_+T*T+F*F;let E=0;if(J(s,g)!==J(s,y))for(let w=0;w<16;w++){const m=p+l[w],f=((s[m]-s[y])*_+(s[m+1]-s[y+1])*T+(s[m+2]-s[y+2])*F)/x;E|=(f<1/6?1:f<.5?3:f<5/6?2:0)<<2*w}const R=((a+h)*2048+r+u)/2;o[R]=J(s,g)|J(s,y)<<16,o[R+1]=E}}const oe=(t,e)=>postMessage({msg:t,percent:Math.round(e)});async function He(t,e,r,a){const n=t.span/Ye(t.ratio).h;let i=14;if(e)for(;i>2&&Be(t.center[0],i-1)<=n;)i--;let o=Se(t,i);for(;o.list.length>(e?256:60)&&i>2;)o=Se(t,--i);if(o.list.length>256)throw Error("limit");let s=0,l=0;const c=e?null:await Dr(),d=o.list.slice();async function h(){for(;d.length;){const u=d.shift(),p=await Er(u.path,c);if(l+=p.byteLength,l>5e7)throw Error("limit");u.content=e?await createImageBitmap(new Blob([p],{type:"image/jpeg"})):new pt(new gt(new Uint8Array(p))),oe(e?"sat":"vector",r+a*(++s/o.list.length))}}return await Promise.all([h(),h(),h()]),{...o,z:i}}const Sr=[["transportation","#ffb000",t=>!["rail","transit","ferry","aerialway","pier","path"].includes(t.class)],["transportation","#f044e8",t=>["rail","transit"].includes(t.class)],["water waterway","#00acff",()=>!0],["landcover landuse","#318459",t=>["wood","forest"].includes(t.class)],["landuse","#4488ff",t=>["residential","industrial","commercial","retail"].includes(t.class)],["place","#ffffff",t=>["city","town","village","hamlet","suburb"].includes(t.class)]];function br(t,e,r,a,n,i){const{w:o,h:s,c:l,q:c,cx:d,cy:h,list:u}=a,p=[];for(const{i:g,j:y,content:_}of u){const T=g-d,F=y-h,x=(m,f)=>[e*(.5+((T+m)*l+(F+f)*c)/o),r*(.5+((F+f)*l-(T+m)*c)/s)];if(n===6){t.save(),t.setTransform(e*l/o,-r*c/s,e*c/o,r*l/s,...x(0,0)),t.drawImage(_,0,0,1+1.1*o/e,1+1.1*s/r),t.restore(),_.close();continue}const[E,R,w]=Sr[n];t.fillStyle=R,t.strokeStyle=R,t.lineJoin="round",t.lineCap="round";for(const m of E.split(" ")){const f=_.layers[m];if(f)for(let I=0;I<f.length;I++){const z=f.feature(I),b=z.properties;if(!w(b))continue;const B=z.loadGeometry(),k=z.extent;if(n===5){const A=B[0][0];A.x>=0&&A.x<k&&A.y>=0&&A.y<k&&p.push([...x(A.x/k,A.y/k),b["name:"+i]||b.name,+b.rank||10]);continue}t.beginPath();for(const A of B){for(let M=0;M<A.length;M++){const S=x(A[M].x/k,A[M].y/k);M?t.lineTo(...S):t.moveTo(...S)}z.type===3&&t.closePath()}z.type===3?t.fill("evenodd"):z.type===2&&(t.lineWidth=["primary","motorway","trunk"].includes(b.class)?3:1.55,t.stroke())}}}const v=[];for(const[g,y,_,T]of p.sort((F,x)=>F[3]-x[3])){if(!_||g<0||g>e||y<0||y>r)continue;const F=T<6?28:18;t.font="bold "+F+"px Arial",t.textAlign="center",t.textBaseline="middle";const x=t.measureText(_).width/2+6;v.some(([E,R,w])=>Math.abs(E-g)<w+x&&Math.abs(R-y)<F+8)||(v.push([g,y,x]),t.lineWidth=5,t.strokeStyle="#101420",t.fillStyle="#fff",t.strokeText(_,g,y),t.fillText(_,g,y))}}self.onmessage=async({data:t})=>{try{oe("wait",1);const e=Ar(),r=Ye(t.ratio),{w:a,h:n,dx:i,dy:o,cols:s}=r,l=t.enabled.slice(0,6).some(Boolean)?await He(t,!1,2,43):null,c=t.enabled[6]?await He(t,!0,45,10):null,d=new OffscreenCanvas(a,n),h=d.getContext("2d",{willReadFrequently:!0});for(let v=0;v<7;v++)t.enabled[v]&&(oe("compress",55+5*v),h.fillStyle="#808080",h.fillRect(0,0,a,n),br(h,a,n,v===6?c:l,v,t.lang),Rr(e,h,v%s*i+4,Math.floor(v/s)*o+4,a,n));oe("package",94);const u={version:1,satelliteZoom:c?.z,profile:"neidhard-bc1-v1",game:_e(t),center:t.center,span:je(t),angle:t.angle,layout:r,layers:nt.filter((v,g)=>t.enabled[g]),attribution:"OpenFreeMap / © OpenMapTiles / © OpenStreetMap contributors (ODbL) https://www.openstreetmap.org/copyright"+(c?" • EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024) · cropped, rotated and resampled · CC BY-NC-SA 4.0 https://creativecommons.org/licenses/by-nc-sa/4.0/":"")},p=Fr(t,e,u);postMessage({zip:new Blob([p],{type:"application/zip"}),msg:"done",percent:100})}catch(e){postMessage({error:e.message==="limit"?"limit":"failed"})}};
