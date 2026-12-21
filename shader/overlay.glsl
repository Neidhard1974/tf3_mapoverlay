// Neidhard's TF3-MapOverlay 1.0, game build 40464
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
#endif