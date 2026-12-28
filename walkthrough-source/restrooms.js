const restrooms=(()=>{
 const {meshes,hinges,palette,bytes}=/*FIXTURES*/
 const suite=new T.Group(),doors=[],glass=new T.WebGLRenderTarget(384,416)
 suite.name='Restroom interiors'
 scene.add(suite)
 const reflected=new T.PerspectiveCamera()
 const silver=new T.MeshBasicMaterial({map:glass.texture,color:0xdce8e8,side:T.DoubleSide})
 // The rest of the walkthrough is shader-lit. Keep the fluorescents local to these rooms.
 const materials={}
 for(const [key,m] of Object.entries(palette)){
  if(key==='M_WC_Mirror'){materials[key]=silver;continue}
  materials[key]=new T.ShaderMaterial({
   side:T.DoubleSide,
   defines:key==='M_WC_Grout'?{CERAMIC:1}:{},
   uniforms:{tint:{value:new T.Color().fromArray(m.color)},metal:{value:m.metal},rough:{value:m.rough},glow:{value:m.glow}},
   vertexShader:`varying vec3 P,N;
    void main(){
     P=(modelMatrix*vec4(position,1.)).xyz;
     N=mat3(modelMatrix)*normal;
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
   fragmentShader:`varying vec3 P,N;
    uniform vec3 tint;
    uniform float metal,rough,glow;
    void main(){
     vec3 n=normalize(N),v=normalize(cameraPosition-P);
     if(dot(v,n)<0.)n=-n;
     float room=step(10.,P.z);
     vec3 l=vec3(2.78,3.55,mix(7.5,12.375,room))-P;
     vec3 a=vec3(3.415,2.21,5.32+5.*room)-P;
     float base=.19+.07*smoothstep(.0,.6,P.y);
     float light=base+.92*max(0.,dot(n,normalize(l)))/(1.+.095*dot(l,l))
       +.56*max(0.,dot(n,normalize(a)))/(1.+1.8*dot(a,a));
     vec3 ray=reflect(-v,n);
     float spec=pow(max(dot(ray,normalize(l)),0.),mix(100.,9.,rough))
       +pow(max(dot(ray,normalize(a)),0.),24.);
     float band=smoothstep(.16,.22,ray.y)-smoothstep(.4,.48,ray.y);
     vec3 finish=tint;
     #ifdef CERAMIC
     vec2 uv=vec2(abs(n.x)>.5?P.z-.11:P.x-.09,P.y)/.16;
     vec2 pixel=max(fwidth(uv),vec2(.001));
     vec2 gap=abs(fract(uv+.5)-.5);
     vec2 lines=clamp((.012-gap)/pixel+.5,0.,1.)*min(vec2(1.),.038/pixel);
     float row=floor(uv.y);
     vec3 glaze=(row==0.||row==11.)?vec3(.062,.18,.177):vec3(.85,.84,.774);
     finish=mix(glaze,tint,max(lines.x,lines.y));
     light*=.7+.3*smoothstep(0.,.42,P.y);
     #endif
     vec3 c=finish*(light*(1.-.64*metal)+glow)+vec3(.93,.98,1.)*
       (spec*(.16+metal)*(1.-rough)+metal*(band*.45+.3*max(0.,ray.y)));
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  })
 }
 function barrier(x,z,w,d){
  const hit={x,z,w:w/2,d:d/2,c:1,s:0}
  solid.push(hit)
  return hit
 }
 for(const z of [5.11,10.11]){
  barrier(3.415,z+.28,.71,.56)
  barrier(4.197,z+.18,.43,.36)
  barrier(.98,z+.025,1.76,.04)
 }
 for(const u of [.94,2.09])barrier(u,9.68,.42,.44)
 barrier(1.515,9.596,.04,.59)
 function position(d,angle){
  d.angle=angle
  d.group.rotation.y=-angle
  const c=cos(angle),s=sin(angle)
  Object.assign(d.hit,{c,s,x:d.x+.418*c,z:d.y+.418*s})
 }
 for(const h of hinges){
  const mid=h.y-.425
  barrier(.98,mid+.675,1.76,.04)
  barrier(.48,mid,.76,.42)
  for(const sign of [-1,1])barrier(1.85,mid+sign*.55,.06,.26)
  const group=new T.Group()
  group.position.set(h.x,0,h.y);group.name=h.name;suite.add(group)
  const d={...h,group,hit:barrier(h.x,h.y,.836,.04),open:h.yaw< -150,time:0}
  position(d,h.yaw*pi/180)
  doors.push(d)
 }
 async function load(){
  const stream=new Blob([Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))
  const buffer=await new Response(stream).arrayBuffer()
  let at=0
  function take(size){
   at+=size
   return buffer.slice(at-size,at)
  }
  for(const {label,count,parts} of meshes){
   const xyz=Float32Array.from(new Uint16Array(take(count*6)),n=>(n-4096)/4000)
   const normals=new Int8Array(take(count*3))
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.BufferAttribute(xyz,3))
   geometry.setAttribute('normal',new T.BufferAttribute(normals,3,true))
   const indices=new Uint16Array(parts.reduce((sum,p)=>sum+p[1],0))
   let offset=0
   const mats=parts.map(([key,size],i)=>{
    indices.set(new Uint16Array(take(size*2)),offset)
    geometry.addGroup(offset,size,i);offset+=size
    return materials[key]
   })
   geometry.setIndex(new T.BufferAttribute(indices,1))
   if(mats.includes(silver)){
    const uv=new Float32Array(count*2)
    for(let i=0;i<count;i++){
     uv[2*i]=.5-(xyz[i*3]-3.415)/.952
     uv[2*i+1]=.5+(xyz[i*3+1]-1.571)/1.03
    }
    geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
   }
   function place(name,dx=0,dz=0,parent=suite){
    const item=new T.Mesh(geometry,mats)
    item.name=name;item.position.set(dx,0,dz);parent.add(item)
   }
   if(label==='Men stall 1')for(const d of doors)place(d.name+' panel',0,0,d.group)
   else if(label==='Men toilet 1')for(const d of doors)place(d.name.replace('stall','toilet'),0,d.y-6.235)
   else{
    place(label)
    if(label==='Men vanity')place('Women vanity',0,5)
    if(label==='Urinal 1')place('Urinal 2',1.15)
   }
  }
  if(at!==buffer.byteLength)throw Error('Incomplete restroom mesh')
  suite.userData.ready=true
 }
 load().catch(e=>console.error('Restroom loading failed',e))
 function targetDoor(){
  if(x>3.9||z<5||z>14.75||demo.active||seat)return null
  const dx=-sin(yaw),dz=-cos(yaw)
  let best=null,range=2.05
  for(const d of doors){
   if(Math.abs(z-d.y+.425)>.69&&x<d.x)continue
   if((d.y<10)!==(z<10))continue
   // Aim through the opening or directly at the rotating panel from either side.
   for(const a of [d.angle,-pi/2]){
    const c=cos(a),s=sin(a),det=dx*s-dz*c
    if(Math.abs(det)<.001)continue
    const t=((d.x-x)*s-(d.y-z)*c)/det,u=((d.x-x)*dz-(d.y-z)*dx)/det
    if(t>0&&t<range&&u>=-.05&&u<=.89&&eye+t*Math.tan(pitch)>.2&&eye+t*Math.tan(pitch)<2.08){
     best=d;range=t
    }
   }
  }
  return best
 }
 function use(){
  const d=targetDoor()
  if(!d)return false
  d.blocked=false;d.open=!d.open;d.from=d.angle;d.to=(d.open?-177:-90)*pi/180
  d.time=d.duration=Math.max(.12,Math.abs(d.to-d.from)*.42)
  return true
 }
 function tick(dt){
  suite.visible=x<12&&z>0&&z<22
  for(const d of doors)if(d.time>0){
   const previous=d.angle
   d.time=Math.max(0,d.time-dt)
   position(d,T.MathUtils.lerp(d.from,d.to,T.MathUtils.smoothstep(1-d.time/d.duration,0,1)))
   const {c,s}=d.hit,u=x-d.x,v=z-d.y
   d.blocked=Math.abs(v*c-u*s)<.21&&u*c+v*s>0&&u*c+v*s<1
   if(d.blocked){
    position(d,previous);d.time+=dt
   }
  }
 }
 const frustum=new T.Frustum(),clip=new T.Matrix4(),pane=new T.Box3()
 const inside=(u,v)=>u>0&&u<5.2&&v>5&&v<14.75
 function reflect(){
  const p=cam.position
  if(!suite.visible||!inside(p.x,p.z)||!suite.userData.ready)return
  const plane=p.z<10?5.166:10.166,depth=p.z-plane
  if(depth<.08)return
  cam.updateMatrixWorld()
  pane.min.set(2.939,1.056,plane-.006)
  pane.max.set(3.891,2.086,plane)
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  if(!frustum.intersectsBox(pane))return
  reflected.position.set(p.x,p.y,plane-depth)
  reflected.rotation.y=pi
  const left=p.x-3.415,top=1.571-p.y
  reflected.projectionMatrix.makePerspective(left-.476,left+.476,top+.515,top-.515,depth+.001,18)
  reflected.projectionMatrixInverse.copy(reflected.projectionMatrix).invert()
  const previous=renderer.getRenderTarget()
  const player=wallet&&inside(x,z)&&!desk.visible()?friends.actorFor(desk.skater()).group:null
  const visible=player?.visible
  try{
   silver.visible=false
   if(player)player.visible=true
   renderer.setRenderTarget(glass);renderer.render(scene,reflected)
  }finally{
   if(player)player.visible=visible
   renderer.setRenderTarget(previous);silver.visible=true
  }
 }
 return {use,tick,reflect,inside,hint(){
  const d=targetDoor()
  if(d?.blocked)return 'Step clear of the stall door'
  return d?'E  ·  '+(d.open?'Close':'Open')+' stall door':''
 }}
})()
