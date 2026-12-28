// East is +X, south is +Z. One unit is one metre. Aerial scale ~4.7 px/m.
const outside=(()=>{
 const world=new T.Group(),obstacles=[],lamps=[]
 scene.add(world)
 world.name='601 Wall Street — night'
 let seed=67586
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function mesh(geometry,material,X,Y,Z,parent=world){
  const obj=new T.Mesh(geometry,material)
  obj.position.set(X,Y,Z);parent.add(obj);return obj
 }
 const materials=new Map()
 function basic(c){
  if(c.isMaterial)return c
  if(!materials.has(c))materials.set(c,new T.MeshBasicMaterial(c.isTexture?{map:c}:{color:c}))
  return materials.get(c)
 }
 const cube=new T.BoxGeometry()
 function box(X,Y,Z,w,h,d,color,parent){
  const m=mesh(cube,basic(color),X,Y,Z,parent)
  m.scale.set(w,h,d);return m
 }
 function panel(X,Y,Z,w,h,angle,c){
  const m=mesh(new T.PlaneGeometry(w,h),basic(c),X,Y,Z)
  m.rotation.y=angle;return m
 }
 function hit(X,Z,w,d){obstacles.push([X,Z,w/2,d/2])}
 function outdoors(X,Z){return X<0||Z<0||Z>70||X>32||X>25&&Z>16}
 const wallSt=X=>100-.69*X+.0034*X*X
 function clear(X,Z,margin){
  const pad=.2+margin
  if(X<-7||X>77||Z< -10||Z>wallSt(X)-6.4)return false
  if(X>-.13-pad&&X<25.13+pad&&Z>-.13-pad&&Z<70.13+pad)return false
  if(X>24&&X<32.13+pad&&Z>-.13-pad&&Z<16.13+pad)return false
  for(const [a,b,w,d] of obstacles)if(Math.abs(X-a)<w+pad&&Math.abs(Z-b)<d+pad)return false
  return true
 }
 const glowMap=texture(128,128,g=>{
  const halo=g.createRadialGradient(64,64,0,64,64,64)
  for(const [r,c] of [[0,'#fff'],[.05,'#fffe'],[.18,'#fff5'],[.5,'#fff1'],[1,'#fff0']])halo.addColorStop(r,c)
  g.fillStyle=halo;g.fillRect(0,0,128,128)
 })
 function glow(X,Y,Z,w,color){
  const sprite=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  sprite.position.set(X,Y,Z);sprite.scale.set(w,w,1);world.add(sprite)
 }
 // Stars and the faint sodium glow over the horizon.
 const sky=mesh(new T.SphereGeometry(99,48,24),new T.MeshBasicMaterial({side:T.BackSide,depthWrite:false,map:texture(2048,1024,g=>{
  const grad=g.createLinearGradient(0,230,0,550)
  grad.addColorStop(0,'#04091c');grad.addColorStop(.67,'#132243');grad.addColorStop(.88,'#4b4053');grad.addColorStop(1,'#141526')
  g.fillStyle=grad;g.fillRect(0,0,2048,1024)
  for(let i=0;i<1800;i++){g.fillStyle='rgba(216,233,255,'+rand()*.44+')';g.fillRect(rand()*2048,rand()*477,.92,.92)}
 })}),0,0,0)
 sky.renderOrder=-5
 const moon=mesh(new T.SphereGeometry(1.15,24,12),basic(0xfff3d9),0,0,0)
 for(const Z of [6,30,54]){
  lamps.push([49,Z])
  box(49,.41,Z,.51,.82,.51,0x54505a)
  box(49,3.91,Z,.125,6.3,.125,0x30313b);hit(49,Z,.52,.52)
  for(const side of [-1,1]){
   box(49+side*.67,7,Z,1.4,.11,.125,0x33323a)
   box(49+side*1.38,7,Z,.8,.26,.51,0x282631)
   box(49+side*1.38,6.855,Z,.71,.07,.45,0xffefbe)
   glow(49+side*1.38,6.78,Z,4.8,0xffb365)
  }
 }
 // Site plan painted in world metres. Marquette is north, Valley is east.
 const pavement=texture(3072,3072,(g,w)=>{
  g.scale(w/160,w/160);g.translate(49,42)
  function rect(color,x,z,width,height){g.fillStyle=color;g.fillRect(x,z,width,height)}
  function path(points,width,color){
   g.beginPath();for(const [x,z] of points)g.lineTo(x,z)
   g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
  function pool(x,z,r,c){
   const grad=g.createRadialGradient(x,z,0,x,z,r)
   grad.addColorStop(0,c);grad.addColorStop(1,'rgba(255,170,83,0)')
   rect(grad,x-r,z-r,2*r,2*r)
  }
  rect('#152728',-49,-42,160,160)
  const curve=Array.from({length:163},(_,i)=>[i-49,wallSt(i-49)])
  const roads=[[[-49,-14],[111,-14]],[[83,-42],[83,wallSt(83)]],curve]
  for(const p of roads)path(p,13.8,'#6f6c69')
  for(const p of roads)path(p,10.9,'#252934')
  g.setLineDash([3,5])
  for(const p of roads)path(p,.14,'#b98939')
  g.setLineDash([])
  for(let i=-1;i<2;i++)rect('#282b36',i*86+30,-2,40,62)
  rect('#292c36',68,24,12,8)
  path([[69,24],[72,27],[78,27]],6,'#292c36')
  path([[36,56],[40,78]],7,'#30313a')
  rect('#767371',25,16,5,48);rect('#767371',25,16,8,3)
  path([[28,62],[29,66],[35,73.6]],2,'#716f6b')
  for(let z=17;z<64;z+=1.6)rect('#3a393c',25,z,5,.055)
  for(const X of [34,46.5,52,64]){
   const start=X===34?6:0
   for(let i=start;i<=20;i++){
    if(X===64&&i>=8&&i<=11)continue
    const z=1.025+2.85*i
    rect('#868688',X-2.65,z,5.3,.102)
   }
  }
  rect('#89878a',49.14,1,.12,57)
  for(const [X,Z] of lamps)pool(X,Z,21,'#ffad545c')
  for(const [X,Z] of [[29,17],[27,39],[27,62],[72,-12],[81,27],[76,62],[6,-11]])pool(X,Z,11,'#ffaa5977')
  for(let i=0;i<22;i++)rect('#160e190c',24,16,1+i*.066,54)
  const im=g.getImageData(0,0,w,w),d=im.data
  for(let i=0;i<d.length;i+=4){
   const n=(rand()-.5)*23
   d[i]+=n;d[i+1]+=n;d[i+2]+=n
  }
  g.putImageData(im,0,0)
 })
 mesh(new T.PlaneGeometry(160,160).rotateX(-pi/2),basic(pavement),31,-.012,38)

 // Painted blockwork and a shallow gabled roof with a projecting fascia.
 const masonry=texture(768,384,(g,w,h)=>{
  g.fillStyle='#5d5350';g.fillRect(0,0,w,h)
  for(let i=0;i<8;i++)for(let j=-1;j<8;j++){
   const v=rand()*9
   g.fillStyle='rgb('+(143+v)+','+(130+v)+','+(114+v)+')'
   g.fillRect(j*96+i%2*48,48*i,95,47)
   g.fillStyle='#fff2';g.fillRect(j*96+i%2*48,i*48,95,1)
  }
  const im=g.getImageData(0,0,w,h),d=im.data
  for(let i=0;i<d.length;i+=4){const n=(rand()-.5)*32;d[i]+=n;d[i+1]+=n;d[i+2]+=n}
  g.putImageData(im,0,0)
 })
 const wallMat=new T.ShaderMaterial({
  uniforms:{blocks:{value:masonry}},
  vertexShader:`varying vec3 p;varying vec3 n;
   void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform sampler2D blocks;varying vec3 p;varying vec3 n;
   void main(){
    vec3 col=texture2D(blocks,vec2(abs(n.x)>.5?p.z:p.x,p.y)/vec2(3.25,1.625)).rgb;
    vec3 l=vec3(.16,.2,.32);
    for(int i=0;i<3;i++){
     vec3 bulb=i==0?vec3(29.,3.27,16.5):vec3(25.42,3.85,i==1?38.:62.);
     vec3 d=p-bulb;
     float cone=smoothstep(.0,.73,normalize(d).y*-1.);
     l+=vec3(1.,.61,.28)*cone*2.3/(1.+.146*dot(d,d));
    }
    gl_FragColor=vec4(col*l*(.5+.5*smoothstep(0.,.5,p.y)),1.);
    #include <colorspace_fragment>
   }`
 })
 function wall(X,Z,w,d,height=4.22){box(X,height/2,Z,w,height,d,wallMat)}
 wall(-.14,35,.12,70.32);wall(25.14,43,.12,54)
 wall(16,-.14,32.36,.12);wall(12.5,70.14,25.35,.12)
 wall(32.14,8,.12,16.2)
 wall(26.77,16.14,3.46,.12);wall(30.84,16.14,2.68,.12)
 box(29,3.17,16.14,1,2.12,.12,wallMat)
 for(const s of [-1,1]){
  const roof=box(12.5+s*6.5,5.05,35,13.18,.14,71,0x332d36)
  roof.rotation.z=-s*.13
 }
 for(const z of [-.14,70.14]){
   const tri=new T.Shape()
   tri.moveTo(-12.6,0);tri.lineTo(0,1.7);tri.lineTo(12.6,0);tri.closePath()
   const gable=mesh(new T.ShapeGeometry(tri),basic(0x494653),12.5,4.2,z)
   gable.rotation.y=z<0?0:pi
 }
 for(const X of [-.4,25.4])box(X,4.19,35,.23,.34,71,0x342528)
 box(28.6,4.24,8,7.8,.32,16.96,0x36262a)
 box(7.25,5.93,41,5.3,1.45,3.5,0x484d59)
 for(const [X,Y,Z,side] of [[25.47,3.83,38,true],[25.47,3.83,62,true],[29,3.3,16.52,false]]){
  box(X,Y,Z,.69,.15,.62,0x292028)
  box(X,Y-.087,Z,.52,.05,.47,0xffedba);glow(X,Y-.14,Z,1.75,0xffb150)
 }
 // The same silhouette as the rink sign, painted brown directly on the east wall.
 function mural(canvas){
  const map=texture(1536,952,(g,w,h)=>{
   g.drawImage(canvas,0,0,w,h)
   const im=g.getImageData(0,0,w,h),d=im.data
   for(let i=0;i<d.length;i+=4){
    d[i+3]=Math.min(255,(255-d[i])*1.7);d[i]=60;d[i+1]=28;d[i+2]=15
   }
   g.putImageData(im,0,0)
  })
  panel(25.208,1.88,62,5.42,3.36,pi/2,new T.MeshBasicMaterial({map,transparent:true,opacity:.94,depthWrite:false}))
 }
 for(const z of [17,31,49,69.7]){
  box(25.27,2,z,.115,4,.119,0x3a3031)
  for(const y of [.5,2.7])box(25.27,y,z,.13,.04,.14,0x64616a)
 }
 // Perimeter trees, street lights, utility poles and neighboring businesses.
 const trees=[]
 for(let i=0;i<46;i++){
  const X=i<16?-12-rand()*9:i<29?rand()*102-17:89+rand()*9
  const Z=i<16?i*5:i<29?-23-rand()*6:rand()*97-9
  trees.push([X,Z])
 }
 for(const p of [[-2,69],[-4,72],[19,-5],[4,-6],[73,7],[74,47],[65,60],[73,56],[4,85],[23,81],[38,77]])trees.push(p)
 const treeGeometry=new T.DodecahedronGeometry(1,1),tree=new T.InstancedMesh(treeGeometry,basic(0xffffff),trees.length*6)
 const pose=new T.Object3D()
 trees.forEach(([X,Z],i)=>{
  const h=3+rand()*2
  box(X,h*.5,Z,.34,h,.34,0x201e27);hit(X,Z,.4,.4)
  for(let j=0;j<6;j++){
   pose.position.set(X+1.6*cos(j*1.25),h+(j===5?2.65:rand()*1.6),Z+1.55*sin(j*1.25))
   pose.rotation.set(rand(),rand(),rand());pose.scale.set(1.9+rand(),2.1+rand(),2.2)
   pose.updateMatrix();tree.setMatrixAt(i*6+j,pose.matrix)
   tree.setColorAt(i*6+j,new T.Color(0x192f30).multiplyScalar(.43+rand()*.53))
  }
 })
 world.add(tree)
 for(const [X,Z] of [[72,-9],[77,26],[76,59],[6,-9],[31,72]]){
  box(X,4,Z,.18,8,.18,0x272333);hit(X,Z,.2,.2)
  box(X+.88,8,Z,1.92,.12,.15,0x555262)
  box(X+1.75,7.88,Z,.83,.17,.51,0xffda96);glow(X+1.75,7.75,Z,6,0xffa859)
 }
 for(const [X,Z,name,theta] of [[75,-7,'Marquette St',0],[75,60,'Wall St',.3],[74.9,-6.86,'Valley Dr',-pi/2],[75,59.8,'Valley Dr',-pi/2]]){
  box(X,1.55,Z,.063,3.1,.063,0x696779)
  const m=panel(X,theta===-pi/2?2.55:2.98,Z,1.85,.39,theta,sign(name,'#124439','#b7c5b7'))
  m.material.side=T.DoubleSide
 }
 for(const [X,Z,w,d] of [[-27,11,23,18],[25,-34,48,15],[100,16,12,39],[67,90,55,14],[-24,54,14,25]]){
  box(X,2.43,Z,w,4.9,d,0x282a37)
  box(X,4.8,Z,w+.45,.42,d+.4,0x161824)
  for(let i=-w/2+2;i<w/2;i+=3)for(const s of [-1,1])box(X+i,1.82,Z+s*(d/2+.04),2,1.77,.04,rand()<.26?0xb58957:0x151d2b)
 }
 // A recessed glazed door at the original plan opening, hinged at the east jamb.
 const leaf=new T.Group()
 leaf.position.set(29.46,0,16.13);world.add(leaf)
 const bronze=0x493630
 for(const u of [-.887,-.035])box(u,1.052,0,.068,2.1,.068,bronze,leaf)
 for(const [y,h] of [[.13,.25],[.95,.105],[2.056,.083]])box(-.46,y,0,.92,h,.07,bronze,leaf)
 box(-.46,1.125,0,.81,1.82,.018,new T.MeshBasicMaterial({transparent:true,opacity:.24,depthWrite:false,color:0x496078}),leaf)
 for(const s of [-1,1])box(-.46,1.01,s*.066,.71,.048,.044,0xbcb4a1,leaf)
 box(29,.009,16.056,1,.017,.55,0x756967)
 const blade={x:29,z:16.13,w:.46,d:.045,c:1,s:0}
 solid.push(blade)
 let travel=0,hold=0,visitor=null
 function near(){return Math.abs(x-29)<1.42&&Math.abs(z-16)<2.2&&!seat}
 function use(){
  if(!near())return false
  hold=4
  return true
 }
 function update(dt){
  if(outdoors(x,z))visitor=wallet
  else if(x<24.75)visitor=null
  world.visible=outdoors(cam.position.x,cam.position.z)||cam.position.x>24.6&&cam.position.z>0||travel>0
  if(!world.visible)return
  sky.position.copy(cam.position)
  moon.position.copy(cam.position).add(new T.Vector3(-61,27,38))
  if(Math.abs(x-29)<.78&&Math.abs(z-16)<.85&&travel>.6)hold=1.5
  hold=Math.max(0,hold-dt)
  travel=clamp01(travel+dt*(hold>0?1.5:-.95))
  leaf.rotation.y=1.58*T.MathUtils.smoothstep(travel,0,1)
  blade.c=cos(leaf.rotation.y);blade.s=-sin(leaf.rotation.y)
  blade.x=29.46-.46*blade.c;blade.z=16.13-.46*blade.s
 }
 return {mural,clear,outdoors,use,update,get returning(){return !!visitor&&visitor===wallet},get travel(){return travel},hint:()=>near()&&travel<.7?'E  ·  Open front door':outdoors(x,z)?'Wall Street  ·  Return through the lighted front door':visitor===wallet&&x>25&&z>10?'Return to the rink  ·  Pull the bottom of a wooden door':''}
})()
