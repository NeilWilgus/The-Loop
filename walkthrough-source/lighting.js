// Materials exported from Blender carry their smooth surface normals and finish.
function racingFinish(mat){lightProps(mat,false,true)}
function lightProps(mat,isDoor=false,racing=false){
 mat.onBeforeCompile=sh=>{
  sh.uniforms.uHouse=house
  if(isDoor)sh.defines={...sh.defines,OAK_LEAF:1}
  if(racing)sh.defines={...sh.defines,RACING:1}
  sh.vertexShader='attribute float finish;varying vec3 worldP;varying vec3 worldN;varying float sheen;varying vec3 objectP;\n'+sh.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    mat4 toWorld=modelMatrix;
    #ifdef USE_INSTANCING
     toWorld=toWorld*instanceMatrix;
    #endif
    worldP=(toWorld*vec4(position,1.)).xyz;
    worldN=mat3(toWorld)*normal;
    sheen=finish;objectP=position;
  `)
  sh.fragmentShader=arcadeUVShader+shadowCode(sh)+'varying vec3 worldP;varying vec3 worldN;varying float sheen;varying vec3 objectP;uniform float uHouse;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 p=worldP,n=normalize(worldN),v=normalize(cameraPosition-p);
   if(dot(n,v)<0.)n=-n;
   vec3 key=vec3(2.4384,3.4,3.048)+vec3(floor(p.x/4.8768)*4.8768,0.,floor(p.z/6.096)*6.096);
   if(p.x>24.35&&p.z>11.2&&p.z<14.25)key=vec3(23.89,2.81,12.43);
   if(p.x<5.1&&p.z>22.)key=vec3(2.35,2.5,24.25);
   if(p.x<5.62&&p.x>5.065&&p.z>9.4&&p.z<10.86)key=vec3(6.27,2.67,10.21);
   bool cabinet=p.x>5.41&&p.x<9.01&&p.z>5.09&&p.z<7.305;
   if(cabinet)key=vec3(p.x-.14,p.y+.26,p.z+.21);
   bool shelf=p.x>20.04&&p.x<20.59&&p.z>4.18&&p.z<10.87;
   if(shelf)key=vec3(21.6,2.46,p.z-.62);
   vec3 L=normalize(key-p);
   vec3 V=normalize(L+v);
   float wrap=max(0.,dot(n,L)*.8+.2);
   float gloss=smoothstep(.55,.9,sheen);
   float grain=fract(52.982*fract(dot(floor(p*1540.),vec3(.06711,.00583,.39171))));
   float edge=pow(max(0.,1.-dot(n,v)),4.);
   float spec=pow(max(dot(n,V),0.),mix(22.,79.,gloss))*(.018+.54*gloss);
   vec3 refl=reflect(-v,n);
   float env=smoothstep(.16,.52,refl.y)+.44*exp(-40.*abs(refl.y+.17));
   vec3 bounce=vec3(.37,.31,.28)+vec3(.21,.23,.29)*max(0.,n.y);
   vec3 lampTint=vec3(1.,.84,.68);
   lampTint=mix(lampTint,vec3(.63,.33,1.3),arcadeUV(p.xz));
   vec3 illumination=bounce+.86*wrap*lampTint;
   float shade=1.;
   if(shelf){
    float gap=fract((p.y-.447)/.35);
    shade=(.45+.55*smoothstep(20.21,20.52,p.x))*(.46+.54*smoothstep(0.,.45,1.-gap));
   }
   if(p.x<5.&&p.z>22.)illumination*=vec3(.64,.62,.93);
   vec3 base=outgoingLight*(1.+(grain-.5)*(sheen<.2?.27:.082));
   #ifdef OAK_LEAF
    float u=objectP.y*320.+sin(objectP.z*4.+objectP.y*45.)*1.7;
    base*=mix(1.+.093*sin(u)+.068*sin(u*2.56)+.036*sin(u*5.13),1.,gloss);
   #endif
   outgoingLight=(base*illumination+uHouse*(lampTint*spec+(.018+.19*gloss)*edge+gloss*env*.105))*shade*localShade(p);
   #ifdef RACING
    float leather=step(.073,objectP.z);
    vec3 softbox=normalize(vec3(.8,1.,-.47));
    vec3 stripLight=normalize(vec3(-.28,.89,.56));
    float reflection=pow(max(0.,dot(refl,softbox)),25.)*.10+pow(max(0.,dot(refl,stripLight)),44.)*.13;
    float diffuse=.66+.48*max(0.,dot(n,softbox))+.10*max(0.,n.y);
    float crease=1.-.14*exp(-abs(objectP.z-.078)*310.);
    outgoingLight=base*diffuse*crease*(1.+(grain-.5)*.115)+uHouse*(reflection*(.54+.46*leather)+edge*.045);
   #endif
   #include <opaque_fragment>
  `)
 }
 mat.customProgramCacheKey=()=>racing?'racing':isDoor?'oak':'propLighting3'
}
// Linear scene depth gives small contacts between solids, independent of floor decals.
const fullQuality=!headsetMode&&renderer.capabilities.isWebGL2
const filmScene=new T.Scene(),filmCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
let film
const finishSamples={value:graphics.value==='high'?8:4}
function msaa(){return graphics.value==='high'?Math.min(4,renderer.capabilities.maxSamples):0}
graphics.onchange=()=>{
 try{localStorage.setItem('loop.graphics',graphics.value)}catch{}
 graphics.blur()
 finishSamples.value=graphics.value==='high'?8:4
 if(film&&film.samples!==msaa()){film.dispose();film.samples=msaa()}
 size()
}
if(fullQuality){
 film=new T.WebGLRenderTarget(res.x,res.y,{samples:msaa(),type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 film.depthTexture=new T.DepthTexture(res.x,res.y,T.UnsignedIntType)
 const finish=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,
  uniforms:{finishSamples,photo:{value:film.texture},depthTex:{value:film.depthTexture},pixels:{value:res},clip:{value:new T.Vector2(cam.near,cam.far)}},
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   varying vec2 st;
   uniform float finishSamples;uniform sampler2D photo,depthTex;uniform vec2 pixels,clip;
   float depthAt(vec2 uv){
    float d=texture2D(depthTex,uv).x;
    return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
   }
   float contactAt(float d,float dz,float radius){
    return smoothstep(.001*d,.012*d+.003,dz)*(1.-smoothstep(radius*.28,radius,dz));
   }
   void main(){
    vec3 c=texture2D(photo,st).rgb;
    float z=depthAt(st),occ=0.;
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
    float a=noise*3.14159;
    vec2 dir=vec2(cos(a),sin(a));
    vec3 glow=vec3(0.);
    for(int i=0;i<8;i++){
     if(float(i)>=finishSamples)break;
     float frac=(float(i)+.5)/finishSamples;
     float reach=.036+.42*frac*frac;
     vec2 offset=dir*clamp(reach*pixels.y*.52/z,1.6,42.)/pixels;
     float da=z-depthAt(st+offset), db=z-depthAt(st-offset);
     float pair=max(da+db,0.);
     occ+=(contactAt(z,da,reach)+contactAt(z,db,reach))*smoothstep(0.,.01*z,pair);
     vec2 blur=dir*(1.6+frac*frac*15.)/pixels;
     glow+=max(texture2D(photo,st+blur).rgb-.48,vec3(0.));
     glow+=max(texture2D(photo,st-blur).rgb-.48,vec3(0.));
     dir=mat2(-.737,.676,-.676,-.737)*dir;
    }
    c*=1.-min(.49,occ*.648/finishSamples);
    c+=glow*.096/finishSamples;
    vec2 edge=st-.5;
    c*=1.06-.36*dot(edge,edge);
    c=c/(1.+.22*c);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }
  `
 })
 filmScene.add(new T.Mesh(new T.PlaneGeometry(2,2),finish))
}
function renderWalk(){
 if(!film||graphics.value==='fast'){renderer.render(scene,cam);return}
 if(film.width!==res.x||film.height!==res.y)film.setSize(res.x,res.y)
 renderer.setRenderTarget(film);renderer.render(scene,cam)
 renderer.setRenderTarget(null);renderer.render(filmScene,filmCam)
}
