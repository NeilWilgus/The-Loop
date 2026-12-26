// Bake three fixed overhead light views once. No per-frame shadow passes.
const areaShadows=[]
function captureLight(point,focus,width,height){
 const c=new T.OrthographicCamera(-width/2,width/2,height/2,-height/2,.1,18)
 c.position.set(...point);c.lookAt(...focus);c.updateMatrixWorld(true)
 const rt=new T.WebGLRenderTarget(1536,1024,{depthTexture:new T.DepthTexture(1536,1024,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 renderer.setRenderTarget(rt);renderer.render(scene,c)
 areaShadows.push({rt,matrix:new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)})
}
function bakeLights(){
 if(!fullQuality)return
 const hide=[]
 scene.traverse(o=>{if(o.visible&&o.material&&o.material.transparent){hide.push(o);o.visible=false}})
 const solidMaterial=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
 solidMaterial.onBeforeCompile=sh=>{
  sh.vertexShader='varying float castY;\n'+sh.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 localP=vec4(position,1.);
   #ifdef USE_INSTANCING
    localP=instanceMatrix*localP;
   #endif
   castY=(modelMatrix*localP).y;
  `)
  sh.fragmentShader='varying float castY;\n'+sh.fragmentShader.replace('#include <opaque_fragment>', 'if(castY>2.26)discard;\n#include <opaque_fragment>')
 }
 scene.overrideMaterial=solidMaterial
 captureLight([22.52,2.94,11.82],[24.91,1.36,12.45],4.45,3.4)
 captureLight([21.91,2.37,7.08],[20.34,1.04,7.5],8.2,3.8)
 captureLight([10.97,3.23,10.73],[12,1.04,9.5],8.4,4.1)
 renderer.setRenderTarget(null);scene.overrideMaterial=null
 solidMaterial.dispose();hide.forEach(o=>o.visible=true)
}
function shadowCode(shader){
 if(!fullQuality)return 'float localShade(vec3 p){return 1.;}\n'
 let declarations='',calls=''
 areaShadows.forEach(({rt,matrix},i)=>{
  shader.uniforms['wallDepth'+i]={value:rt.depthTexture}
  shader.uniforms['lightView'+i]={value:matrix}
  declarations+='uniform sampler2D wallDepth'+i+'; uniform mat4 lightView'+i+';\n'
  calls+='if(zone=='+i+')return sampleWall(wallDepth'+i+',lightView'+i+',p);\n'
 })
 return declarations+`
 float sampleWall(sampler2D mapD,mat4 m,vec3 p){
  vec3 q=(m*vec4(p,1.)).xyz*.5+.5;
  if(any(lessThan(q,vec3(.005)))||any(greaterThan(q,vec3(.995))))return 1.;
  float blocked=0.;
  float phase=6.283*fract(dot(gl_FragCoord.xy,vec2(.75488,.56984)));
  vec2 axis=vec2(cos(phase),sin(phase));
  for(int i=0;i<12;i++){
   vec2 delta=axis*sqrt(float(i)+.5)*vec2(.00063,.00095);
   float gap=q.z-texture2D(mapD,q.xy+delta).r;
   blocked+=smoothstep(.00034,.0017,gap);
   axis=mat2(-.737,.676,-.676,-.737)*axis;
  }
  return 1.-.70*blocked/12.*(1.-smoothstep(2.0,2.23,p.y));
 }
 float localShade(vec3 p){
  int zone=-1;
  if(p.x>24.4&&p.x<25.&&p.z>11.2&&p.z<14.82)zone=0;
  if(p.x>20.05&&p.x<20.66&&p.z>4.15&&p.z<10.84)zone=1;
  if(p.x>8.6&&p.x<15.9&&p.z>5.45&&p.z<12.3&&p.y<2.4)zone=2;
  ${calls}
  return 1.;
 }
 `
}

