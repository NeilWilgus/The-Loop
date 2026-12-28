const jamOrbit=(()=>{
 let angle,height,distance
 function reset(){
  angle=Math.atan2(-1.9,4.9);height=2.35;distance=Math.hypot(4.9,1.9)
 }
 reset()
 function active(){return friends.jamming||friends.slow.joined||demo.jamView}
 function rotate(e){
  angle-=e.movementX*sensitivity*2
  height=T.MathUtils.clamp(height+e.movementY*sensitivity*3,-D+.35,H-.45)
 }
 view.addEventListener('wheel',e=>{
  if(!active())return
  e.preventDefault()
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  distance=T.MathUtils.clamp(distance*Math.exp(delta*.0015),1.6,10)
 },{passive:false})
 view.addEventListener('dblclick',()=>{if(active())reset()})
 function camera(X=x-sin(yaw)*1.8,Z=z-cos(yaw)*1.8){
  const dx=sin(yaw+angle),dz=cos(yaw+angle)
  // Keep the viewpoint inside the rink as the line rounds the ends.
  let radius=0
  for(let d=.12;d<distance+.12;d+=.12){
   const r=Math.min(distance,d),u=X+dx*r,v=Z+dz*r
   if(level(u,v)!==-D||!clearFloor(u,v))break
   radius=r
  }
  const u=X+dx*radius,v=Z+dz*radius
  // Lift over heads rather than passing through a skater when zoomed in.
  let clearance=Math.hypot(x-u,z-v)
  for(const skater of friends.skaters()){
   clearance=Math.min(clearance,Math.hypot(skater.position.x-u,skater.position.z-v))
  }
  let y=Math.max(height,1.95*(1-T.MathUtils.smoothstep(clearance,.45,1.15)))
  for(const center of centers){
   const near=1-T.MathUtils.smoothstep(Math.hypot(center.x-u,center.z-v),.8,2.6)
   y-=near*Math.max(0,y-(center.y-.95))
  }
  cam.position.set(u,y,v)
  cam.lookAt(X,.68,Z)
 }
 return {active,rotate,camera,reset}
})()

const friends=(()=>{
 const models=/*SKATERS*/
 const knit=new T.TextureLoader().load(models.Neil.knit)
 knit.colorSpace=T.SRGBColorSpace
 const print=new T.Texture(logoArt)
 if(logoArt.complete)print.needsUpdate=true
 else logoArt.addEventListener('load',()=>print.needsUpdate=true)
 const shade=texture(64,64,g=>{
  const gradient=g.createRadialGradient(32,32,0,32,32,32)
  gradient.addColorStop(0,'#10091dba');gradient.addColorStop(1,'#10091d00')
  g.fillStyle=gradient;g.fillRect(0,0,64,64)
 })
 const shadowMaterial=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
 const shadowGeometry=new T.PlaneGeometry(.95,.68).rotateX(-pi/2)
 // Keep the labels out of the floor reflection and the hockey camera.
 cam.layers.enable(1)
 function nameBubble(profile){
  const map=texture(256,112,g=>{
   g.fillStyle='#17102ef2';g.strokeStyle='#'+profile.color;g.lineWidth=5
   g.beginPath();g.roundRect(6,5,244,84,42);g.fill();g.stroke()
   g.beginPath();g.moveTo(112,87);g.lineTo(128,108);g.lineTo(144,87);g.fillStyle=g.strokeStyle;g.fill()
   g.font='bold 54px "Segoe UI",sans-serif';g.textAlign='center';g.textBaseline='middle'
   g.fillStyle='white';g.fillText(skaterName(profile.name),128,45,204)
  })
  const bubble=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
  bubble.layers.set(1);bubble.center.set(.5,0)
  return bubble
 }
 const one=new T.Vector3(1,1,1),pos=new T.Vector3(),pivot=new T.Vector3(),q=new T.Quaternion(),end=new T.Quaternion()
 const racePos=new T.Vector3(),raceQ=new T.Quaternion()
 function bytes(data){
  if(data instanceof ArrayBuffer)return data
  const raw=atob(data),buffer=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)buffer[i]=raw.charCodeAt(i)
  return buffer.buffer
 }
 function guardStitching(){
  const map=texture(1024,512,g=>{
   g.translate(138,128)
   staffName(g,'Dick')
  })
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping
  function addLogo(){
   const logo=texture(512,320,g=>staffLogo(g,logoArt))
   const g=map.image.getContext('2d')
   g.resetTransform()
   g.drawImage(logo.image,624,108,245,153)
   map.needsUpdate=true
  }
  if(logoArt.complete)addLogo()
  else logoArt.addEventListener('load',addLogo,{once:true})
  return map
 }
 function denimJacket(){
  // The torso unwrap puts the front at u=.25 and the back at u=.75.
  const map=texture(2048,768,g=>{
   g.fillStyle='#4774a1';g.fillRect(0,0,2048,768)
   g.strokeStyle='#b7dcff45';g.lineWidth=2
   g.beginPath()
   for(let i=-768;i<2048;i+=6){g.moveTo(i,0);g.lineTo(i+768,768)}
   g.stroke()
   function seam(points){
    g.beginPath()
    for(const [x,y] of points)g.lineTo(x,y)
    g.strokeStyle='#294868';g.lineWidth=14;g.stroke()
    g.strokeStyle='#ebc28a';g.lineWidth=3;g.setLineDash([9,5]);g.stroke();g.setLineDash([])
   }
   for(const y of [98,696,742])seam([[0,y],[2048,y]])
   for(const x of [1110,1962])seam([[x,98],[x,696]])
   g.clearRect(420,0,184,768)
   for(const x of [420,604]){
    const d=x<512?-1:1
    seam([[x,0],[x,768]])
    seam([[x+d*44,190],[x+d*234,190],[x+d*234,324],[x+d*140,360],[x+d*44,324],[x+d*44,190]])
    seam([[x+d*44,222],[x+d*140,254],[x+d*234,222]])
    g.fillStyle='#e4b778';g.beginPath();g.arc(x+d*140,234,10,0,2*pi);g.fill()
   }
   g.translate(1536,330);g.scale(1,.74)
   g.beginPath();g.moveTo(-368,0);g.lineTo(368,0);g.lineTo(0,514);g.closePath()
   g.fillStyle='#fffaf0';g.fill();g.strokeStyle='#d3132c';g.lineWidth=24;g.stroke()
   g.textAlign='center';g.fillStyle='#151522';g.font='bold 132px Georgia'
   g.fillText('GUESS',0,129,500)
   g.font='bold 45px Arial';g.fillText('U.S.A.',0,190)
   g.fillStyle='#d3132c';g.font='bold 268px Georgia';g.fillText('?',0,405)
  })
  map.wrapT=T.ClampToEdgeWrapping
  return map
 }
 function makeSkater(profile,data=models[profile.name]){
  const geometry=new T.BufferGeometry()
  const buffer=bytes(data.vertices),floats=new T.InterleavedBuffer(new Float32Array(buffer),9)
  const packed=new T.InterleavedBuffer(new Uint8Array(buffer),36)
  geometry.setAttribute('position',new T.InterleavedBufferAttribute(floats,3,0))
  geometry.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(buffer),36),3,12,true))
  geometry.setAttribute('cloth',new T.InterleavedBufferAttribute(packed,3,15,true))
  geometry.setAttribute('joints',new T.InterleavedBufferAttribute(packed,3,18))
  geometry.setAttribute('weights',new T.InterleavedBufferAttribute(packed,3,21,true))
  geometry.setAttribute('pattern',new T.InterleavedBufferAttribute(packed,1,24))
  geometry.setAttribute('uv',new T.InterleavedBufferAttribute(floats,2,7))
  geometry.setIndex(new T.BufferAttribute(new Uint16Array(bytes(data.indices)),1))
  geometry.boundingSphere=new T.Sphere(new T.Vector3(0,0,.8),1.12)
  const bones=data.rest.map(()=>new T.Matrix4())
  const jacket=profile.name==='Rhonda'
  if(jacket){
   const {joints,pattern,cloth,position,uv}=geometry.attributes
   for(let i=0;i<position.count;i++){
    if(pattern.getX(i)===4){
     uv.setY(i,(position.getZ(i)-.76)/.41)
     continue
    }
    const joint=joints.getX(i)
    if(![4,5,7,8].includes(joint)||position.getZ(i)<.735)continue
    pattern.setX(i,0)
    cloth.setXYZ(i,.07,.17,.36)
   }
  }
  const art=data.customPrint??(jacket?denimJacket():profile.name==='Dick'?guardStitching():data.tee?new T.TextureLoader().load(data.tee.art):print)
  if(data.tee)art.colorSpace=T.SRGBColorSpace
  const warmth={value:0},focus={value:0}
  const material=new T.ShaderMaterial({
   side:T.DoubleSide,
   uniforms:{bones:{value:bones},knit:{value:knit},printMap:{value:art},uHouse:house,
    warmth,focus,warmColor:{value:new T.Color().fromArray(data.tee?.warm||[0,0,0])}},
   vertexShader:`
    uniform mat4 bones[${bones.length}];
    uniform float focus;
    attribute vec3 joints,weights,cloth;
    attribute float pattern;
    varying vec3 colorV,worldN,worldP,design;
    void main(){
     vec3 w=weights/dot(weights,vec3(1.));
     mat4 skin=w.x*bones[int(joints.x)]+w.y*bones[int(joints.y)]+w.z*bones[int(joints.z)];
     vec3 local=position;
     if(pattern==6.)local.yz=mix(local.yz,uv,focus);
     if(pattern==7.)local.y+=.04*focus;
     if(pattern==8.)local.z+=focus*(.22*abs(local.x)-.019);
     vec4 p=modelMatrix*skin*vec4(local,1.);
     worldP=p.xyz;
     worldN=mat3(modelMatrix)*mat3(skin)*normal;
     colorV=cloth;
     design=vec3(pattern==3.?position.xy:uv,pattern>=6.?0.:pattern);
     if(pattern==9.)design.z=9.+position.y;
     gl_Position=projectionMatrix*viewMatrix*p;
    }`,
   fragmentShader:arcadeUVShader+`
    varying vec3 colorV,worldN,worldP,design;
    uniform sampler2D knit,printMap;
    uniform float uHouse,warmth;
    uniform vec3 warmColor;
    void main(){
     vec3 base=colorV;
     if(design.z>8.){
      // Project each side separately; the shirt shares vertices at the seams.
      float u=design.z<9.?.25+design.x:.75-design.x;
      base=texture2D(printMap,vec2(u,design.y)).rgb;
     }else if(design.z>3.5){
      base=mix(base,warmColor,warmth);
      if(design.z<4.5){
       vec4 ink=texture2D(printMap,design.xy);
       base=mix(base,ink.rgb,ink.a);
      }
     }
     else if(design.z>2.5)base=mix(base,vec3(.37,.55,.52),smoothstep(.74,1.,cos(design.x*320.)));
     else if(design.z>1.5&&design.y>.332)base=mix(vec3(.006,.034,.28),base,texture2D(printMap,design.xy).r);
     else if(design.z>.5&&design.z<1.5)base=texture2D(knit,design.xy).rgb;
     vec3 n=normalize(worldN),eye=normalize(cameraPosition-worldP);
     if(dot(n,eye)<0.)n=-n;
     float rim=pow(1.-max(0.,dot(n,eye)),3.);
     float fill=.56+.4*uHouse+.12*cos(worldP.z*1.04);
     vec3 light=vec3(.78,.8,1.)*fill+vec3(.52,.42,.34)*max(0.,dot(n,normalize(vec3(.45,1.,.54))));
     light+=arcadeUV(worldP.xz)*vec3(.08,.05,.65);
     gl_FragColor=vec4(base*light+rim*vec3(.055,.04,.105),1.);
     #include <colorspace_fragment>
    }`
  })
  const group=new T.Group(),body=new T.Mesh(geometry,material),shadow=new T.Mesh(shadowGeometry,shadowMaterial)
  const bubble=nameBubble(profile)
  group.name=profile.name;body.rotation.x=-pi/2;body.scale.setScalar(data.scale)
  if(data.proportions)body.scale.fromArray(data.proportions)
  shadow.position.y=.012;group.add(body,shadow,bubble);scene.add(group)
  // Player turns follow the direction of travel, independent of where the camera looks.
  let heading=null,bank=0,race=0
  function skatePose(phase,stride,dt,walking,dx,dz,sitting=0,motion=null){
   const speed=dt>0?Math.hypot(dx,dz)/dt:0
   const moving=!walking&&!sitting&&speed>1&&speed<12
   const angle=moving?Math.atan2(dx,dz):null
   const delta=angle===null||heading===null?0:angle-heading
   heading=angle
   const normal=(1.85+.62*profile.speed)*skateSpeedScale
   const fast=moving?T.MathUtils.smoothstep(speed,normal*1.02,normal*1.24):0
   const blend=1-Math.exp(-dt*7)
   race+=((moving?fast:0)-race)*blend
   const rotation=Math.atan2(sin(delta),cos(delta))
   const lean=T.MathUtils.smoothstep(Math.abs(rotation)/Math.max(dt,.001),.12,1.1)
   const edge=motion?T.MathUtils.smoothstep(speed,1.6,4.8):race
   bank+=(Math.sign(rotation)*lean*edge-bank)*blend
   if(!moving)bank=race=0
   if(!motion)return pose(phase,stride,0,dt,race,{walking,sitting,banking:bank})
   if(motion.fall)return pose(0,0,0,dt,0,{fall:motion.fall})
   const {drive,back,brake,toe}=motion
   stride=drive*(1-T.MathUtils.smoothstep(brake,0,.35))
   pose(phase,stride*(1-.72*back),0,dt,race*(1-back),{banking:bank})
   const crossing=Math.abs(bank)*stride*(1-back)
   const crouch=.065*brake+.044*back+.032*(1-drive)*T.MathUtils.smoothstep(speed,.2,2)
   if(crouch>.001||crossing>.01)adjustSkates(phase,bank,crossing,back*stride,brake,toe,crouch)
  }
  function adjustSkates(phase,lean,crossing,reverse,brake,toe,crouch){
   const shift=new T.Vector3(0,.026*brake,-crouch)
   const drop=new T.Matrix4().makeTranslation(shift)
   for(let j=0;j<10;j++)bones[j].premultiply(drop)
   for(const hip of [10,15]){
    const side=hip===10?-1:1
    const foot=joint(hip+2),target=foot.clone()
    let swivel=0,tilt=0
    if(reverse>.001){
     // Backward swizzles draw an hourglass, with both sets of wheels planted.
     const beat=phase*2*pi
     target.lerp(new T.Vector3(side*(.153-.074*cos(beat)),.035*sin(beat),.134),reverse)
     swivel=-side*.31*sin(beat)*reverse
    }
    if(crossing>.01){
     const outside=side*lean<0
     const beat=phase*2*pi+(side>0?pi:0)
     // Step across the planted foot, then let that foot recover underneath.
     const lift=Math.max(0,cos(beat-.38))
     const across=outside?.09-.225*sin(beat):.14+.09*sin(beat)
     target.lerp(new T.Vector3(side*across,(outside?-.105:.105)-.062*cos(beat),.134+.09*lift),crossing)
    }
    if(brake>.001){
     const drag=side<0
     // Only the toe stop trails a foot. Line both ankles up before pivoting.
     target.lerp(new T.Vector3(side*.125,(drag?.205:-.078)*toe,.134+(drag?.062*toe:0)),brake)
     swivel=0
     if(drag)tilt=.58*brake*toe
    }
    const ankle=new T.Matrix4().makeRotationZ(swivel).multiply(new T.Matrix4().makeRotationX(tilt))
    ankle.setPosition(target.clone().sub(foot.clone().applyMatrix4(ankle)))
    for(let j=hip+2;j<=hip+4;j++)bones[j].premultiply(ankle)
    solveLeg(hip,shift,target,foot)
   }
   // Turn the stance as a unit so hips, knees and wheel axles stay parallel.
   const turn=1.49*T.MathUtils.smoothstep(brake,.35,1)*(1-toe)
   if(turn>0){
    const pivotTurn=new T.Matrix4().makeRotationZ(turn)
    for(const bone of bones)bone.premultiply(pivotTurn)
    glance(-.45*turn,0)
   }
  }
  function pose(phase,stride,reach,dt,boost,{walking=false,bite=0,sitting=0,sequence=null,jam=false,rearCross=backCross,fall=0,banking=0}={}){
   if(fall){
    phase=fall;stride=1;boost=reach=0;sequence=data.fall
   }
   focus.value=boost
   if(data.tee?.warm)warmth.value+=((walking?0:stride)-warmth.value)*(1-Math.exp(-dt*.25))
   const frames=sequence||(walking?data.walking:jam?(rearCross?data.jamBack:data.jam):boost===1?data.racing:data.frames)
   const f=phase*(sequence?frames.length-1:frames.length),i=Math.floor(f)
   const next=(i+1)%frames.length
   const a=frames[i],b=frames[next]
   for(let j=0;j<bones.length;j++){
    const rest=data.rest[j],touch=data.reach[j]
    pos.fromArray(a[j]).lerp(pivot.fromArray(b[j]),f-i)
    q.fromArray(a[j],3).slerp(end.fromArray(b[j],3),f-i)
    if(boost>0&&boost<1){
     pos.lerp(racePos.fromArray(data.racing[i][j]).lerp(pivot.fromArray(data.racing[next][j]),f-i),boost)
     q.slerp(raceQ.fromArray(data.racing[i][j],3).slerp(end.fromArray(data.racing[next][j],3),f-i),boost)
    }
    if(stride<1){
     pos.lerp(pivot.fromArray(rest),1-stride)
     q.slerp(end.fromArray(rest,3),1-stride)
    }
    if(reach){
     pos.lerp(pivot.fromArray(touch),reach)
     q.slerp(end.fromArray(touch,3),reach)
    }
    if(bite){
     pos.lerp(pivot.fromArray(data.eating[j]),bite)
     q.slerp(end.fromArray(data.eating[j],3),bite)
    }
    if(sitting){
     // The midpoint of the shoe-changing animation is seated upright. Keep the arms free to eat.
     const seated=data.lacing[(data.lacing.length-1)/2]
     if(j>=10){
      pos.lerp(pivot.fromArray(seated[j]),sitting)
      q.slerp(end.fromArray(seated[j],3),sitting)
     }else pos.z+=(seated[1][2]-data.rest[1][2])*sitting
    }
    // Rotate around the rest joint, then translate it to the sampled Blender pose.
    pos.sub(pivot.fromArray(rest).applyQuaternion(q))
    bones[j].compose(pos,q,one)
   }
   // Keep both skates on the racing stride clock through the entire bend.
   const lean=banking*stride
   if(Math.abs(lean)>.005&&!fall)cornerTuck(lean)
  }
  // Blender +X is the skater's left. Sink the hips and bank the chest
  // around the waist, leaving the animated skate and wheel transforms intact.
  const joint=i=>new T.Vector3().fromArray(data.rest[i]).applyMatrix4(bones[i])
  function cornerTuck(lean){
   const depth=Math.abs(lean),waist=joint(1)
   const shift=new T.Vector3(.105*lean,.035*depth,-.095*depth)
   const trunk=new T.Matrix4().makeRotationY(.34*lean)
   trunk.multiply(new T.Matrix4().makeRotationX(.18*depth))
   trunk.setPosition(waist.clone().add(shift).sub(waist.clone().applyMatrix4(trunk)))
   for(let j=0;j<10;j++)bones[j].premultiply(trunk)
   // Solve each knee in its original bend plane, preserving both segment lengths.
   for(const hip of [10,15])solveLeg(hip,shift,joint(hip+2))
  }
  function solveLeg(hip,shift,target,c=target){
    const a=joint(hip),b=joint(hip+1)
    const upper=a.distanceTo(b),lower=b.distanceTo(c)
    const start=a.clone().add(shift),axis=target.clone().sub(start)
    const span=Math.max(.001,axis.length())
    axis.normalize()
    const along=(upper*upper-lower*lower+span*span)/(2*span)
    const bend=b.clone().addScaledVector(a,-.5).addScaledVector(c,-.5)
    if(bend.lengthSq()<1e-6)bend.set(0,-1,0)
    bend.addScaledVector(axis,-bend.dot(axis)).normalize()
    const knee=start.clone().addScaledVector(axis,along)
     .addScaledVector(bend,Math.sqrt(Math.max(0,upper*upper-along*along)))
    align(hip,a,b,start,knee)
    align(hip+1,b,c,knee,target)
  }
  function align(index,a,b,start,finish){
   q.setFromUnitVectors(pos.subVectors(b,a).normalize(),pivot.subVectors(finish,start).normalize())
   const m=new T.Matrix4().makeRotationFromQuaternion(q)
   m.setPosition(pos.copy(start).sub(pivot.copy(a).applyQuaternion(q)))
   bones[index].premultiply(m)
  }
  const neck=new T.Matrix4(),headTilt=new T.Matrix4()
  function glance(angle,elevation=0){
   const head=bones[data.head]
   pivot.fromArray(data.rest[data.head]).applyMatrix4(head)
   neck.makeRotationZ(angle)
   if(elevation)neck.multiply(headTilt.makeRotationX(-elevation))
   pos.copy(pivot).applyMatrix4(neck)
   neck.setPosition(pivot.sub(pos))
   head.premultiply(neck)
  }
  function bend(depth){pose(depth,1,0,0,0,{sequence:data.limbo})}
  function lace(depth,lifts=[0,0]){
   pose(depth,1,0,0,0,{sequence:data.lacing})
   for(const [i,ids] of data.feet.entries()){
    if(!lifts[i])continue
    const shin=ids[0]-1
    const joint=id=>new T.Vector3().fromArray(data.rest[id]).applyMatrix4(bones[id])
    const knee=joint(shin),foot=joint(ids[0])
    const raised=foot.clone().sub(knee).applyAxisAngle(new T.Vector3(1,0,0),-lifts[i]).add(knee)
    align(shin,knee,foot,knee,raised)
    const offset=new T.Matrix4().makeTranslation(raised.sub(foot))
    for(const id of ids)bones[id].premultiply(offset)
   }
  }
  function hold(height){
   const angle=Math.acos(T.MathUtils.clamp((1.12-height/data.scale)/.456,-1,1))
   pose(angle/pi,1,0,0,0,{sequence:data.holds})
   return new T.Vector3(.275,0,.664).applyMatrix4(bones[data.hand]).multiplyScalar(data.scale)
  }
  function linkHand(side,target){
   const first=side<0?4:7
   const shoulder=new T.Vector3().fromArray(data.rest[first]).applyMatrix4(bones[first])
   const palm=body.worldToLocal(target.clone())
   const axis=palm.clone().sub(shoulder),length=axis.length()
   axis.normalize()
   // Bend the elbow down and slightly out, keeping the two palms on the same world point.
   const bend=new T.Vector3(.4*side,.55,-1)
   bend.addScaledVector(axis,-bend.dot(axis)).normalize()
   const along=(length*length+.214**2-.26**2)/(2*Math.max(.001,length))
   const elbow=shoulder.clone().addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,.214**2-along**2)))
   const restElbow=new T.Vector3().fromArray(data.rest[first+1])
   const restPalm=new T.Vector3(side*.277,0,.665)
   const upper=new T.Vector3().fromArray(data.rest[first])
   q.setFromUnitVectors(pivot.subVectors(restElbow,upper).normalize(),pos.subVectors(elbow,shoulder).normalize())
   bones[first].compose(shoulder.sub(upper.applyQuaternion(q)),q,one)
   q.setFromUnitVectors(pivot.subVectors(restPalm,restElbow).normalize(),pos.subVectors(palm,elbow).normalize())
   bones[first+1].compose(elbow.sub(restElbow.applyQuaternion(q)),q,one)
   bones[first+2].compose(palm.sub(restPalm.applyQuaternion(q)),q,one)
  }
  // Match the shader's three bone weights, including hair, glasses and clothing.
  function clearance(){
   const v=packed.array,p=floats.array
   let top=-Infinity,back=0
   for(let i=0;i<v.length;i+=36){
    const j=i/4,X=p[j],Y=p[j+1],Z=p[j+2]
    let h=0,y=0,total=0
    for(let k=0;k<3;k++){
     const w=v[i+21+k]
     if(!w)continue
     const m=bones[v[i+18+k]].elements
     h+=w*(m[2]*X+m[6]*Y+m[10]*Z+m[14])
     y+=w*(m[1]*X+m[5]*Y+m[9]*Z+m[13])
     total+=w
    }
    if(h/total>top){top=h/total;back=y/total}
   }
   return {height:top*body.scale.z,back:back*body.scale.y}
  }
  function eye(){
   return body.localToWorld(new T.Vector3(0,-.15,1.37).applyMatrix4(bones[data.head]))
  }
  let gear
  function streetGear(){
   if(!gear)gear=makeStreetGear(body,data,bones)
   return gear
  }
  // Blender bind space is Z-up. Flex the hips and knees in opposite directions
  // and lower the pelvis by the lost leg length to keep the wheels on the floor.
  function rotate(parent,index,angle,axis='x'){
    const [u,v,h]=data.rest[index]
    const rotation=axis==='x'?new T.Matrix4().makeRotationX(angle):new T.Matrix4().makeRotationY(angle)
    return parent.clone().multiply(new T.Matrix4().makeTranslation(u,v,h)).multiply(rotation)
     .multiply(new T.Matrix4().makeTranslation(-u,-v,-h))
   }
  function jumpPose(crouch,tuck,settle,spread){
   const flex=.52*crouch+.82*tuck+.64*settle
   const drop=.66*(1-cos(flex))*(1-.68*tuck)
   const shift=new T.Matrix4().makeTranslation(0,0,-drop)
   const trunk=rotate(shift,1,.48*flex)
   for(let k=0;k<4;k++)bones[k].premultiply(trunk)
   for(const side of [-1,1]){
    const arm=side<0?4:7,hip=side<0?10:15
    const open=rotate(trunk,arm,-side*(.94*spread+.26*crouch),'y')
    const forearm=rotate(open,arm+1,-.4*spread)
    bones[arm].premultiply(open)
    for(let k=arm+1;k<=arm+2;k++)bones[k].premultiply(forearm)
    const thigh=rotate(shift,hip,-flex+side*.16*tuck)
    const shin=rotate(thigh,hip+1,2*flex)
    const ankle=rotate(shin,hip+2,-flex+.18*tuck)
    bones[hip].premultiply(thigh);bones[hip+1].premultiply(shin)
    for(let k=hip+2;k<=hip+4;k++)bones[k].premultiply(ankle)
   }
  }

  function duckPose(depth,lean){
   pose(0,0,0,0,0)
   const flex=1.22*depth
   const hips=new T.Matrix4().makeTranslation(0,0,-.66*(1-cos(flex)))
   const chest=rotate(rotate(hips,1,.55*depth),1,.35*lean,'y')
   for(let j=0;j<4;j++)bones[j].copy(chest)
   for(const arm of [4,7]){
    const reach=rotate(rotate(chest,arm,-1.65*depth),arm,(arm===4?1:-1)*.32*depth,'y')
    for(let j=arm;j<arm+3;j++)bones[j].copy(reach)
   }
   // Fold the supporting leg symmetrically so the rolling skate stays planted.
   bones[10].copy(rotate(hips,10,-flex))
   bones[11].copy(rotate(bones[10],11,2*flex))
   const straight=rotate(hips,15,-1.5*depth)
   for(let j=15;j<20;j++)bones[j].copy(straight)
  }
  return {profile,group,body,pose,skatePose,jumpPose,duckPose,shadow,bend,lace,hold,linkHand,clearance,glance,eye,bubble,streetGear,height:data.scale*1.74,hand:bones[data.hand]}
 }

 const center=(L+R)/2,north=N+(R-L)/2,south=S-(R-L)/2,straight=south-north
 const coneOffset=(R-L)/2-coneInset
 // +Z is south: head north on the east straight, then turn west around the DJ end.
 function lap(lane,d){
  const {cx:center,top:north,bottom:south,run:straight}=lane.track||standardTrack
  const {radius}=lane,half=lane.length/2
  d%=lane.length
  const side=d<half?1:-1,yaw=side===1?pi:0
  d%=half
  if(d<straight)return [center+side*radius,(side===1?south:north)-side*d,yaw]
  const endZ=side===1?north:south,a=(d-straight)/radius
  return [center+side*radius*cos(a),endZ-side*radius*sin(a),yaw+a]
 }
 const standardTrack={cx:center,top:north,bottom:south,run:straight}
 const studio=[2.9,24.03,'DJ booth',3.36,25.18,16]
 const hall=[21,23.5],crossing=[7,23.5],door=[3.2,23.5],aisle=[7,18.12],corner=[7,9.5]
 const route=[[21,rampZ],hall,crossing,door,studio,door,crossing,hall,[21,rampZ]]
 function clearPath(from,to){
  const dx=to[0]-from[0],dz=to[1]-from[1],steps=Math.ceil(Math.hypot(dx,dz)/.08)
  for(let i=0;i<=steps;i++){
   const X=from[0]+dx*i/steps,Z=from[1]+dz*i/steps
   if(!clearFloor(X,Z)||onDeck(X,Z,.19))return false
  }
  return true
 }
 // A custom floor plan may have closed an aisle. Stay on the rink in that case.
 const visits=route.every((to,i)=>!i||clearPath(route[i-1],to))
 function makeLane(i){
  const radius=(R-L)/2-1.65-i*.9,length=2*straight+2*pi*radius
  const lane={radius,length,distance:(straight-6+i*length*.38)%length,phase:i/(desk.roster.length-1),stride:1,reach:0,stop:0,point:-1}
  lane.normalRadius=radius
  lane.homeRadius=radius
  lane.raceRadius=T.MathUtils.lerp(2.95,1.2,i/(desk.roster.length-2))
  lane.lines=[]
  lane.effort=0
  lane.targetEffort=Math.random()*.94-.47
  lane.offset=0
  lane.boost=0
  lane.exit=length-.58*radius
  lane.stamina=100+Math.random()*200
  lane.path=[...route,lap(lane,2).slice(0,2)]
  lane.canVisit=visits&&clearPath(lap(lane,lane.exit),route[0])&&clearPath(route.at(-1),lane.path.at(-1))
  ;[lane.x,lane.z,lane.yaw]=lap(lane,lane.distance)
  return lane
 }
 const lanes=desk.roster.slice(1).map((_,i)=>makeLane(i))
 const jamLimit=5
 const canJoinJam=p=>p.name!=='Styan'&&!p.soloJam
 let jamLines=[],jamRoster=null
 function arrangeJam(){
  const available=racers.filter(l=>l!==jodie&&!l.actor.group.userData.online)
   .map(l=>l.actor.profile).filter(p=>canJoinJam(p)&&p.skates==='Speed')
  if(jamRoster&&available.length===jamRoster.length&&available.every((p,i)=>p===jamRoster[i]))return
  if(rider)leaveJam()
  jamRoster=available
  // Leave one place at each tail for a player. Spread guests across the lines.
  const count=Math.ceil(available.length/(jamLimit-1))
  jamLines=Array.from({length:count},()=>[])
  const leaders=available.filter(p=>p.jamLeader)
  let slot=0
  for(const leader of leaders)jamLines[slot++].push(leader)
  for(const pool of [available.filter(p=>desk.roster.includes(p)),available.filter(p=>!desk.roster.includes(p)&&!p.jamLeader)]){
   while(pool.length)jamLines[slot++%count].push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
  }
 }
 const jamRadius=6.85,jamLength=2*(straight+pi*jamRadius),jamGap=1.75
 const jamPace=()=>4.4*skateSpeedScale
 let rider=null,joinDelay=0
 let jamDistance=0,backCross=false,frontsLeft=2
 const strideLength=5
 const balance=new Map()
 function loseBalance(profile){
  if(!balance.get(profile)?.elapsed)balance.set(profile,{remaining:0,elapsed:.001})
 }
 function stumble(profile,dt,moving){
  let state=balance.get(profile)
  if(!state){
   state={remaining:0,elapsed:0}
   balance.set(profile,state)
  }
  if(!state.elapsed){
   if(!moving)return 0
   if(!state.remaining)state.remaining=(profile.fallInterval??(profile.skates==='Rental'?38:155))*(1+Math.random())
   state.remaining-=dt
   if(state.remaining>0)return 0
   state.remaining=0
  }
  state.elapsed+=dt
  if(state.elapsed>=2.4)state.elapsed=0
  return T.MathUtils.smoothstep(state.elapsed,0,.48)*(1-T.MathUtils.smoothstep(state.elapsed,1.35,2.4))
 }
 const guard=makeLane(lanes.length)
 const guests=Object.values(models).filter(model=>model.guest).map(model=>{
  const [first,last]=model.guest.name.split(' ')
  const name=first+' '+last[0]
  models[name]=model
  return {...model.guest,name}
 })
 const michelleJ={name:'Michelle J.',age:13,gender:'female',skates:'Rental',speed:3,style:3,smoothness:3,color:'64e4cf'}
 // Share the rig and animation clips, but never recolor Crissy's vertex buffer.
 const base=models['Crissy R']
 const blonde=new Uint8Array(bytes(base.vertices).slice(0))
 const palette=new Map([
  [0x3d0b04,0xcf8c32],[0xa8320f,0xffdc85],
  [0xbe0f4e,0x088775],[0x2ed7c9,0xffcd59],
  [0xfffdfb,0x874016],[0xd90307,0xd92a03]
 ])
 for(let i=15;i<blonde.length;i+=36){
  const color=palette.get(blonde[i]<<16|blonde[i+1]<<8|blonde[i+2])
  if(color!==undefined)blonde.set([color>>16,color>>8,color],i)
 }
 models[michelleJ.name]={...base,guest:michelleJ,vertices:blonde.buffer,scale:.88}
 guests.push(michelleJ)
 addBackgroundSkaters(models,guests,bytes)
 // Stagger guests between the Regulars' routes, starting near the middle.
 const guestLanes=guests.map((profile,i)=>{
  const slot=((i+Math.floor(guests.length/2))%guests.length+.5)*(lanes.length-1)/guests.length
  const lane=makeLane(slot)
  lane.profile=profile
  return lane
 })
 const racers=[...lanes,...guestLanes],crowd=[...racers,guard]
 const [jamie,jodie]=guestLanes.filter(l=>l.profile.bachTwin)
 jamie.canVisit=jodie.canVisit=false
 const twinGap=.82
 const dining=seats.filter(s=>!s.bench)
 const games=[[1.3,19.38,'Arcade',.5,19.5,18],[1.34,17.25,'Arcade',.5,17.25,18],
  [2,16.07,'Arcade',2,15.25,18],[23.45,21.25,'Arcade',24.25,21.25,18]]
 function socialRoute(chair,side,game){
  const order=[side?10.12:10.92,9.58,'Concessions',...counterPoint(2.56,-.52),4]
  const edge=[chair.x+1.05*cos(chair.yaw),chair.z-1.05*sin(chair.yaw)]
  const meal=[...edge,'Eating',edge[0]-sin(chair.yaw),edge[1]-cos(chair.yaw),19]
  const approach=side?[corner,[7,12.2]]:[]
  const back=side?[[7,12.2]]:[order.slice(0,2),corner]
  const arcade=game[0]>20?[crossing,hall,game,hall]:[[2,18.12],game,[2,18.12],aisle,crossing,hall]
  return [route[0],hall,crossing,aisle,corner,order,...approach,meal,...back,aisle,...arcade,route[0]]
 }
 const tables=[]
 for(let i=0;i<4&&i+1<dining.length;i+=2){
  const chairs=[dining[i+1],dining[i]]
  const paths=chairs.map((chair,side)=>socialRoute(chair,side,games[i+side]))
  if(paths.every(path=>path.every((p,j)=>!j||clearPath(path[j-1],p))))tables.push({chairs,paths,members:[]})
 }
 let outingNumber=0
 function invite(table){
  if(table.members.length||table.chairs.includes(seat))return
  // Skipping a tired skater for one outing shouldn't send them to the back of the queue.
  const available=list=>list.filter(l=>l.canVisit&&!l.chair&&l.point<0&&l!==lanes[turn])
   .sort((a,b)=>(a.lastOuting||0)-(b.lastOuting||0))[0]
  const regular=available(lanes),guest=available(guestLanes)
  if(!regular||!guest)return
  outingNumber++
  table.members=[regular,guest]
  table.members.forEach((lane,i)=>{
   lane.lastOuting=outingNumber
   lane.table=table
   lane.chair=table.chairs[i]
   lane.chair.reserved=true
   lane.path=[...table.paths[i],lane.path.at(-1)]
   lane.snack=lane.snack===undefined?Math.floor(Math.random()*3):(lane.snack+1+Math.floor(Math.random()*2))%3
  })
 }
 const rests=[]
 for(const chair of seats){
  if(!chair.bench)continue
  const offset=chair.depth/2+.36
  const edge=[chair.x-offset*sin(chair.yaw),chair.z-offset*cos(chair.yaw)]
  const approach=[route[0][0],edge[1]]
  if(clearPath(route[0],approach)&&clearPath(approach,edge))rests.push({chair,approach,edge})
 }
 function rest(lane){
  if(racers.filter(l=>l.chair?.bench).length>=4)return
  const free=rests.filter(({chair})=>!chair.reserved&&chair!==seat&&
   !seats.some(s=>(s===seat||s.reserved)&&Math.hypot(s.x-chair.x,s.z-chair.z)<1.2))
  if(!free.length)return
  const {chair,approach,edge}=free[Math.floor(Math.random()*free.length)]
  lane.chair=chair;chair.reserved=true
  lane.path=[route[0],approach,[...edge,'Resting',2*edge[0]-chair.x,2*edge[1]-chair.z,12+Math.random()*8],
   approach,route[0],lane.path.at(-1)]
  lane.point=0
 }
 function restroomRoute(profile){
  const girls=profile.gender==='female'||['Michelle','Rhonda','Stephanie','Crissy R'].includes(profile.name)
  const path=girls?[hall,[14.25,23.5],[5.5,12.75]]:[hall,[10,23.5],[6,10.5],[5.5,8]]
  const doorZ=girls?12.5:7.75
  return [...path,[3.12,doorZ,'Restroom',2,doorZ,5],...path.reverse()]
 }
 const hockeyStop=[22.67,18.12,'Arcade',23.5,18.6,22]
 const floorTarget=14
 function crowdBreak(lane){
  if(racers.filter(l=>l.point<0).length<=floorTarget)return
  const options=[]
  function offer(path){
   const stop=path.find(p=>p[2])
   if(racers.some(l=>(l.point>=0||l.table)&&l.path.some(p=>p[2]&&p[0]===stop[0]&&p[1]===stop[1])))return
   const trip=[route[0],...path,route[0]]
   if(trip.every((p,i)=>!i||clearPath(trip[i-1],p)))options.push(trip)
  }
  offer(restroomRoute(lane.actor?.profile??lane.profile))
  offer([hall,hockeyStop,hall])
  for(const game of games){
   const way=game[0]>20?[hall]:[hall,crossing,aisle,[2,18.12]]
   offer([...way,game,...way.reverse()])
  }
  if(!options.length||Math.random()<.4)rest(lane)
  if(lane.chair)return
  const spot=32+racers.indexOf(lane)*24/racers.length
  if(!options.length)offer([[20.25,spot,'Watching',R,spot,16]])
  if(!options.length)return
  lane.path=[...options[Math.floor(Math.random()*options.length)],lane.path.at(-1)]
  lane.point=0
 }
 function endVisit(lane){
  if(lane.chair?.bench)lane.stamina=180+Math.random()*140
  if(lane.chair)lane.chair.reserved=false
  if(lane.table)lane.table.members=lane.table.members.filter(m=>m!==lane)
  if(lane===visitor)visitor=null
  lane.table=lane.chair=null
  lane.path=[...route,lane.path.at(-1)]
  lane.carrying=lane.returning=lane.watching=false
 }
 function recall(lane,dt){
  if(lane.point<0){
   if(lane.table)endVisit(lane)
   return
  }
  lane.carrying=false
  if(lane.sitting){
   lane.activity='Standing up'
   lane.stop=lane.sitting+dt
   return
  }
  // Keep the ramp and rink re-entry point, skipping any remaining stops with a clear shortcut.
  const path=lane.path.slice(lane.point,-1).map(p=>p.slice(0,2))
  let from=[lane.x,lane.z]
  const back=[]
  while(path.length){
   const i=path.findLastIndex(p=>clearPath(from,p))
   from=path.splice(0,Math.max(0,i)+1).at(-1)
   back.push(from)
  }
  lane.path=[...back,lane.path.at(-1)]
  lane.returning=true;lane.stop=0;lane.point=0
  if(lane.chair)lane.chair.reserved=false
 }
 function gatherForLimbo(){
  slow.end()
  for(const lane of racers){
   if(lane.point<0&&!lane.table)continue
   endVisit(lane)
   lane.point=-1;lane.stop=lane.sitting=0
   lane.activity='Skating'
   ;[lane.x,lane.z,lane.yaw]=lap(lane,lane.distance)
   lane.bodyX=lane.routeX=lane.x;lane.bodyZ=lane.routeZ=lane.z
   lane.food?.removeFromParent();lane.food=null
   if(lane.actor)lane.actor.group.userData.activity=lane.activity
  }
 }
 const booth=[2,23.75,'DJ booth',3.36,25.18,19]
 const staffDoor=[[7,9.5],[8,8],[9.02,7.6],[9.15,7.25],[9.15,6.2],[10.15,6],[10.15,5.6],[10.5,5],[9,3]]
 guard.path=[route[0],hall,crossing,door,booth,door,crossing,aisle,...staffDoor,
  [7,2.5,'Back room',9,3,22],...staffDoor.slice().reverse(),aisle,crossing,hall,route[0],lap(guard,2).slice(0,2)]
 guard.canVisit=[lap(guard,guard.exit),...guard.path].every((p,i,path)=>!i||clearPath(path[i-1],p))
 guard.laps=0
 const calls=/*GUARD_CALLS*/{}
 const call=new Audio()
 const warning=new T.Sprite(new T.SpriteMaterial({depthWrite:false}))
 warning.layers.set(1);warning.scale.set(3,.58,1);warning.visible=false
 warning.name='Guard warning'
 let cooldown=0,shouting=0,incidents=[],chase=null,guardClock=0
 function shout(id,line,volume=1,angry=false){
  cooldown=15;shouting=2.7
  warning.userData.line=line
  warning.material.map?.dispose()
  warning.material.map=texture(640,124,g=>{
   g.fillStyle=angry?'#ff774f':'#ffdf86';g.beginPath();g.roundRect(0,0,640,103,22);g.fill()
   g.beginPath();g.moveTo(299,102);g.lineTo(320,124);g.lineTo(341,102);g.fill()
   g.fillStyle='#301910';g.font='bold 51px Segoe UI';g.textAlign='center';g.fillText(line.toUpperCase(),320,70,605)
  })
  warning.material.needsUpdate=true
  if(!volume)return
  call.src=calls[id]||calls.default
  call.volume=Number(volumeKnob.value)/100*volume
  call.play().catch(()=>{})
 }
 function stageWarning(){shout('default','Slow down!')}
 function knockdown(){
  if(speedCourse.visible||slowSong()||playingCategory()==='GAME'||limbo.active||demo.active)return
  incidents=incidents.filter(t=>guardClock-t<30)
  incidents.push(guardClock)
  if(chase){
   chase.time=0;chase.caught=0;chase.threat=true
   shout('kickout',"I'm gonna kick you out!",1,true)
  }else if(incidents.length===1)shout('dammit','Dammit! Watch it!',1,true)
  else if(incidents.length===2)shout('lastwarning','Goddamn it, slow down!',1,true)
  else{
   chase={time:0,pace:Math.max(2.35,guard.pace||0),caught:0}
   shout('chase','You little shits! Get back here!',1,true)
  }
 }
 function returnToPatrol(){
  if(!chase)return
  if(guard.point<0){
   let best=Infinity
   for(let d=0;d<guard.length;d+=.25){
    const [a,b]=lap(guard,d),dist=Math.hypot(a-guard.x,b-guard.z)
    if(dist<best){best=dist;guard.distance=d}
   }
   // Let follow() ease the physical skater back onto the nearest patrol line.
   ;[guard.routeX,guard.routeZ]=lap(guard,guard.distance)
   guard.laps=0
  }
  chase=null;incidents=[]
 }
 function pursue(dt){
  if(!chase)return false
  if(level(x,z)!==-D||demo.active||seat||rider||playingCategory()==='GAME'||chase.time>=14||chase.caught>=1.7&&chase.time>3.5){
   returnToPatrol();return false
  }
  if(guard.point>=0){
   // Finish a scheduled break by retracing the clear path to the rink.
   const path=guard.path
   // Turn at the previous waypoint, including the dogleg through the DJ door.
   const reverse=path.lastIndexOf(path[guard.point-1])
   if(guard.point===0)guard.point=path.length-1
   else if(reverse>guard.point)guard.point=reverse
   else if(guard.point===path.indexOf(booth))guard.point=path.lastIndexOf(door)
   guard.stop=0
   return false
  }
  if(guard.fall)return false
  chase.time+=dt
  const dx=x-guard.x,dz=z-guard.z,d=Math.hypot(dx,dz)
  if(d<1.48)chase.caught+=dt
  if(!chase.threat&&chase.time>2.65){
   shout('kickout',"I'm gonna kick you out!",1,true);chase.threat=true
  }
  const turn=Math.atan2(dx,dz)-guard.yaw
  guard.yaw+=Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*8))
  chase.pace=Math.min(7.9*skateSpeedScale,chase.pace+dt*4*skateSpeedScale)
  const step=Math.min(chase.pace*dt,Math.max(0,d-1.04))
  if(d){guard.x+=dx*step/d;guard.z+=dz*step/d}
  guard.pace=dt?step/dt:0
  guard.phase=(guard.phase+step/4.9)%1
  guard.stride=Math.min(1,guard.pace/3)
  guard.boost=Math.min(1,guard.pace/7)
  guard.actor.group.rotation.y=guard.yaw
  guard.actor.group.userData.duty='Chasing'
  return true
 }
 function patrol(dt){
  guardClock+=dt
  cooldown=Math.max(0,cooldown-dt);shouting=Math.max(0,shouting-dt)
  const {group,bubble}=guard.actor
  const quiet=guard.point>=0||guard.fall||speedCourse.visible||playingCategory()==='GAME'||limbo.active
  if(quiet){
   warning.visible=false
   if(!call.paused)call.pause()
   return
  }
  const pos=group.position,distance=Math.hypot(x-pos.x,z-pos.z)
  if(!cooldown){
   const speeding=level(x,z)===-D&&distance<9&&Math.hypot(glideX,glideZ)>4.8*skateSpeedScale
   const fast=racers.find(l=>l.point<0&&!l.jam&&l.pace>4.8*skateSpeedScale&&pos.distanceTo(l.actor.group.position)<9)
   if(speeding||fast){
    const name=(speeding?chosen:fast.actor.profile).name
    shout(name.split(' ')[0].toLowerCase(),'Hey '+skaterName(name)+', slow down!',level(x,z)===-D?T.MathUtils.clamp((16-distance)/7,0,1):0)
   }
  }
  warning.visible=shouting>0
  warning.position.y=guard.actor.height+(bubble.visible?.5:.03)
 }
 let visitor=null,turn=0,chosen=null
 function arrive(lane){
  const [X,Z,activity,tx,tz,duration]=lane.path[lane.point]
  lane.x=X;lane.z=Z
  if(activity){
   lane.stop=duration;lane.activity=activity;lane.facing=Math.atan2(tx-X,tz-Z)
  }else if(++lane.point===lane.path.length){
   lane.point=-1;lane.distance=2
   if(lane===guard)lane.laps=0
   else endVisit(lane)
  }
 }
 if(lanes[2].canVisit){
  visitor=lanes[2];visitor.point=route.indexOf(studio);arrive(visitor)
  visitor.yaw=visitor.facing;visitor.stride=0
 }
 tables.forEach((table,i)=>{
  invite(table)
  for(const lane of table.members){
   lane.point=lane.path.findIndex(p=>p[2]===(i?'Arcade':'Concessions'))
   if(i)lane.chair.reserved=false
   arrive(lane)
   lane.yaw=lane.facing;lane.stride=0
  }
 })
 for(const lane of guestLanes){
  if(!lane.canVisit||lane.point>=0||lane.table)continue
  crowdBreak(lane)
  if(lane.point<0)continue
  lane.point=lane.path.findIndex(p=>p[2])
  arrive(lane)
  lane.yaw=lane.facing;lane.stride=0
 }
 function changeLane(lane,offset){
  // Preserve the turn angle while blending out to a lane beyond the cones.
  const half=lane.length/2,second=lane.distance>=half,d=lane.distance%half
  const oldRun=lane.track?.run??straight,blend=offset/coneOffset
  const p=lane.actor.profile
  const route=racePlan?.[p.speed+p.style+p.smoothness>=racePlan.cutoff?'advanced':'developing']
  if(route&&offset){
   const top=T.MathUtils.lerp(north,route.n,blend),bottom=T.MathUtils.lerp(south,route.s,blend)
   lane.track={cx:T.MathUtils.lerp(center,route.x,blend),top,bottom,run:bottom-top}
  }else lane.track=null
  const track=lane.track||standardTrack
  lane.offset=offset
  lane.radius=T.MathUtils.lerp(lane.normalRadius,route?.r??coneOffset+lane.raceRadius,blend)
  const bend=pi*lane.radius
  lane.length=2*(track.run+bend)
  lane.distance=(second?lane.length/2:0)+(d<=oldRun?d*track.run/oldRun:track.run+(d-oldRun)*bend/(half-oldRun))
  lane.path.at(-1)[0]=track.cx+lane.radius
 }
 function planApproach(lane){
  // Use each line once in random order, so nobody stays on the same rail.
  if(!lane.lines.length)lane.lines.push(0,1,2)
  const line=lane.lines.splice(Math.floor(Math.random()*lane.lines.length),1)[0]
  lane.startRadius=lane.raceRadius
  lane.targetRadius=1+line*.86+Math.random()*.48
  lane.targetEffort=Math.random()*.94-.47
 }
 function move(lane,dt){
  const racing=speedCourse.visible&&lane!==guard
  const profile=lane.actor.profile
  const session=playingCategory()==='JAM SKATE'
  const team=session&&(lane===rider?rider.team:lane.demo&&canJoinJam(profile)&&profile.skates==='Speed'
   ?jamLines.at(-1):jamLines.find(line=>line.includes(profile)))
  const solo=session&&profile.soloJam
  const wantsJam=solo||!!team
  const called=session||rinkEvent()
  if(lane!==guard&&!lane.returning&&(called||lane.activity==='Standing up'))recall(lane,dt)
  lane.jam=wantsJam&&lane.point<0
  let targetRadius=lane.homeRadius
  if(lane.jam&&!solo)targetRadius=jamRadius
  else if(session&&Math.abs(targetRadius-jamRadius)<.7)targetRadius=jamRadius+1.7
  const shifting=lane.normalRadius!==targetRadius
  lane.normalRadius+=T.MathUtils.clamp(targetRadius-lane.normalRadius,-dt*1.3,dt*1.3)
  const offset=T.MathUtils.clamp(lane.offset+(racing?1:-1)*dt*coneOffset/3,0,coneOffset)
  // Ease across the long straight, then hold a steady line through both corners.
  const previousRadius=lane.raceRadius
  if(racing&&lane.targetRadius!==undefined){
   const t=T.MathUtils.smoothstep(lane.distance%(lane.length/2),0,straight)
   lane.raceRadius=T.MathUtils.lerp(lane.startRadius,lane.targetRadius,t)
  }else if(!racing)lane.targetRadius=undefined
  const merging=shifting||offset!==lane.offset||previousRadius!==lane.raceRadius
  if(merging)changeLane(lane,offset)
  lane.boost=Math.max(0,Math.min(1,lane.boost+(racing&&lane.point<0?dt:-dt)*.6))
  const rating=lane.actor.profile.speed
  let direction,pace=0,banking=0
  if(lane.point<0){
   lane.effort+=(lane.targetEffort-lane.effort)*(1-Math.exp(-dt*1.6))
   pace=lane===guard?2.35:T.MathUtils.lerp(2.8+rating*.46,3+rating*1.1+lane.effort,lane.boost)
   if(solo)pace=4.65
   else if(lane.jam){
    const slot=lane.demo?team.length:team.indexOf(profile)
    const lead=jamDistance+jamLength*jamLines.indexOf(team)/jamLines.length
    const gap=lead-slot*jamGap-lane.distance*jamLength/lane.length
    const error=T.MathUtils.euclideanModulo(gap+jamLength/2,jamLength)-jamLength/2
    pace=jamPace()+T.MathUtils.clamp(error*1.6,-2.6,2.6)
   }
   if(solo||!lane.jam)pace*=skateSpeedScale
   const run=lane.track?.run??straight
   const onStraight=lane.distance%(lane.length/2)<run-5
   lane.fall=stumble(profile,dt,lane!==guard&&!team&&(!racing||onStraight))
   if(lane.fall)pace*=1-lane.fall
   let travel=pace*dt
   if(merging){
    // Count the moving racing line toward this frame's travel, not as extra speed.
    const [u,v,yaw]=lap(lane,lane.distance),dx=u-lane.x,dz=v-lane.z
    const along=dx*sin(yaw)+dz*cos(yaw),across=dx*cos(yaw)-dz*sin(yaw)
    travel=Math.max(0,Math.sqrt(Math.max(0,travel*travel-across*across))-along)
   }
   const next=lane.distance+travel
   if(racing&&offset===coneOffset){
    const half=lane.length/2,d=lane.distance%half
    if(d<run&&d+travel>=run)
     wheelChatter(lane.x,lane.z,pace,lane.radius)
    if(!racePlan&&d+travel>=half)planApproach(lane)
   }
   if((lane.demo||lane===guard)&&next>=lane.length)lane.laps++
   if(lane===guard&&!lane.fall&&lane.laps>=2&&lane.canVisit&&lane.distance<lane.exit&&next>=lane.exit)lane.point=0
   if(lane!==guard&&!lane.demo)lane.stamina-=travel
   if(!called&&!shifting&&!lane.offset&&!lane.fall&&lane.distance<lane.exit&&next>=lane.exit){
    if(lane.table)lane.point=0
    else if(!visitor&&lane===lanes[turn]){
     turn=(turn+1)%lanes.length
     if(lane.canVisit){visitor=lane;lane.point=0}
    }else if(lane!==guard&&!lane.demo&&lane!==lanes[turn]&&lane.canVisit){
     if(lane.stamina<=0)rest(lane)
     if(lane.point<0)crowdBreak(lane)
    }
   }
   lane.distance=next%lane.length
   if(racing&&lane.boost){
    const d=lane.distance%(lane.length/2)
    const gap=Math.max(0,Math.min(d,run-d))
    if(gap<1.7)banking=lane.boost*(1-T.MathUtils.smoothstep(gap,0,1.7))
   }
   ;[lane.x,lane.z,direction]=lap(lane,lane.distance)
   if(lane.boost)direction=lap(lane,lane.distance+pace*.065*lane.boost)[2]
   lane.activity='Skating'
  }else if(lane.stop>0){
   direction=lane.facing
   if(!session&&lane!==guard&&lane.activity==='DJ booth'&&lane.stop>10&&lane.stop-dt<=10)guestPick(lane.actor.profile.name)
   if(lane.activity==='Concessions'&&!session&&!racing&&attendant&&!lane.carrying){
    attendant.request(lane)
    lane.stop=.65
   }
   const waiting=lane.activity==='Eating'&&lane.stop>17&&!session&&!racing&&
    lane.table.members.some(m=>m!==lane&&m.point<m.path.findIndex(p=>p[2]==='Eating'))
   if(!lane.watching&&(!waiting||lane.stop>18))lane.stop=Math.max(0,lane.stop-dt)
   if(!lane.stop){
    if(lane.activity==='Concessions')lane.carrying=!session&&!racing
    if(lane.activity==='Eating'){
     lane.carrying=false
     lane.chair.reserved=false
    }
    lane.point++
   }
  }else{
   const [u,v]=lane.path[lane.point],dx=u-lane.x,dz=v-lane.z,d=Math.hypot(dx,dz)
   direction=Math.atan2(dx,dz);lane.activity='Rolling'
   pace=lane.returning?3.6:d>3&&lane!==guard?2.65:1.65
   if(level(lane.x,lane.z)<0)pace*=skateSpeedScale
   if(d<=pace*dt)arrive(lane)
   else{lane.x+=dx*pace*dt/d;lane.z+=dz*pace*dt/d}
  }
  const delta=direction-lane.yaw
  lane.yaw+=Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*12))
  const phase=lane.phase+dt*pace/4.9
  if(solo&&phase>=1)lane.rearCross=Math.random()<.25
  lane.phase=lane.jam&&!solo?(jamDistance/strideLength)%1:phase%1
  if(lane.jam&&!solo)lane.stride=1
  else lane.stride+=(Math.min(1,pace/3.6)-lane.stride)*(1-Math.exp(-dt*9))
  let gesture=lane.stop?.8+.19*sin(lane.stop*1.8):0
  if(lane.watching||lane.activity==='Resting'||lane.activity==='Standing up')gesture=0
  if(lane.carrying)gesture=.79
  if(lane.activity==='Arcade')gesture=.82+.18*sin(lane.stop*9)
  lane.reach+=(gesture-lane.reach)*(1-Math.exp(-dt*6))
  const {pose}=lane.actor
  if(lane.demo)return pose(lane.phase,lane.stride,lane.reach,dt,lane.boost,{banking,jam:lane.jam,fall:lane.fall})
  lane.banking=banking
  lane.pace=pace
  showLane(lane,team)
 }
 function showLane(lane,team){
  const {group,bubble,height,profile}=lane.actor
  group.rotation.y=lane.yaw
  group.userData.fall=lane.fall
  group.userData.jam=lane.jam
  group.userData.jamLine=lane.jam&&team?jamLines.indexOf(team):-1
  group.userData.jamSlot=lane.jam&&team?team.indexOf(lane===jodie?jamie.profile:profile):-1
  if(lane===guard)group.userData.duty=lane.activity
  else group.userData.activity=lane.activity
  const distance=Math.hypot(x-lane.x,z-lane.z)
  group.visible=true
  bubble.visible=desk.showNames()
  if(bubble.visible){
   bubble.material.opacity=.64+.32*house.value
   const width=Math.max(.38,Math.min(2.8,distance*.16))
   bubble.position.y=Math.max(1.52,height-.08*lane.stride)-.14*lane.boost-.6*(lane.fall||0)
   bubble.scale.set(width,width*112/256,1)
  }
 }
 // Both sisters use one route and one jam slot, including the trip to the wall for Slow Skate.
 function skateBesideJamie(){
  const p=jamie.actor.group.position
  jodie.prevX=jodie.bodyX??p.x;jodie.prevZ=jodie.bodyZ??p.z
  for(const key of ['yaw','phase','stride','reach','banking','boost','jam','fall','activity','pace'])jodie[key]=jamie[key]
  jodie.x=p.x+twinGap*cos(jamie.yaw)
  jodie.z=p.z-twinGap*sin(jamie.yaw)
  jodie.actor.group.position.set(jodie.x,level(jodie.x,jodie.z),jodie.z)
  showLane(jodie,jamLines[jamie.actor.group.userData.jamLine])
 }
 const actors=new Map()
 function actorFor(profile){
  if(!actors.has(profile))actors.set(profile,makeSkater(profile))
  return actors.get(profile)
 }
 function makeSnack(kind){
  const food=new T.Group()
  food.name=['Soda','Pizza','Popcorn'][kind]
  function piece(geometry,color,u=0,v=0,h=0){
   const part=new T.Mesh(geometry,new T.MeshBasicMaterial({color}))
   part.position.set(u,v,h);food.add(part)
  }
  function cup(top,bottom,height,color,z){
   piece(new T.CylinderGeometry(top,bottom,height,12).rotateX(pi/2),color,0,0,z)
  }
  if(kind===1){
   food.add(makePanPizza())
  }else{
   cup(.065,.042,.145,0xe33e35,0)
   cup(.059,.054,.04,0xfff5d7,0)
   if(!kind){
    cup(.069,.069,.012,0xffffff,.076)
    cup(.006,.006,.085,0xfcef82,.12)
   }else{
    for(let i=0;i<10;i++)piece(new T.IcosahedronGeometry(.023),i%2?0xffdf76:0xfff7cb,.046*sin(i*2.4),.046*cos(i*2.4),.076+.017*sin(i))
    piece(new T.SphereGeometry(.043,8,6),0xffeda4,0,0,.078)
   }
  }
  return food
 }
 const snacks=[0,1,2].map(makeSnack)
 function serveSnack(lane){
  if(!lane.carrying){
   lane.food?.removeFromParent()
   lane.food=null
   return
  }
  const {body,hand}=lane.actor
  if(!lane.food)lane.food=snacks[lane.snack].clone()
  if(lane.food.parent!==body)body.add(lane.food)
  lane.food.visible=true
  lane.food.position.set(.277,0,.65).applyMatrix4(hand)
 }
 function demoLane(actor,entry){
  const lane=makeLane(0)
  Object.assign(lane,{demo:true,actor,laps:0,distance:2,yaw:pi,raceRadius:2.06})
  if(entry){
   let nearest=Infinity
   for(let d=0;d<lane.length;d+=.2){
    const [u,v]=lap(lane,d)
    const gap=Math.hypot(entry.x-u,entry.z-v)
    if(gap<nearest){nearest=gap;lane.distance=d}
   }
  }
  ;[lane.x,lane.z,lane.yaw]=lap(lane,lane.distance)
  return lane
 }
 /*SLOW_SKATE*/
 function leaveJam(){
  if(!rider)return
  rider.actor.group.visible=false
  dragging=false
  jamOrbit.reset()
  document.body.classList.remove('jamLine')
  rider=null;joinDelay=2
  glideX=glideZ=0
 }
 function rideJam(dt){
  joinDelay=Math.max(0,joinDelay-dt)
  if(tricks.active||playingCategory()!=='JAM SKATE'||demo.active||needsLocker()||seat||pulling||
     level(x,z)!==-D||document.querySelector('dialog[open]')){
   leaveJam()
   return
  }
  if(!rider){
   if(!canJoinJam(chosen)||joinDelay||balance.get(chosen)?.elapsed||!(keys.has('KeyW')||keys.has('ArrowUp')))return
   for(const team of jamLines){
    if(team.length>=jamLimit)continue
    const tail=racers.find(l=>l.actor.profile===team.at(-1))
    if(!tail?.jam||tail.fall||tail.radius!==jamRadius||tail.offset)continue
    const dx=tail.bodyX-x,dz=tail.bodyZ-z,fx=sin(tail.yaw),fz=cos(tail.yaw)
    const behind=dx*fx+dz*fz
    if(behind<.9||behind>3.5||Math.abs(dx*fz-dz*fx)>1.2||
       glideX*fx+glideZ*fz<2||Math.abs(glideX*fz-glideZ*fx)>2.2)continue
    rider=demoLane(actorFor(chosen))
    rider.team=team
    rider.distance=T.MathUtils.euclideanModulo(tail.distance-behind-jamPace()*dt,jamLength)
    rider.yaw=tail.yaw
    break
   }
   if(!rider)return
   rider.radius=rider.normalRadius=jamRadius
   rider.length=jamLength
   ;[rider.x,rider.z]=lap(rider,rider.distance)
   rider.actor.bubble.visible=false
   document.body.classList.add('jamLine')
   keys.clear();glideX=glideZ=0;dragging=false;detailZoom(1)
   if(document.pointerLockElement)document.exitPointerLock()
  }
  const offsetX=x-rider.x,offsetZ=z-rider.z
  move(rider,dt)
  const blend=Math.exp(-4*dt)
  x=rider.x+offsetX*blend;z=rider.z+offsetZ*blend
  yaw=rider.yaw+pi;pitch=-.08
 }
 function jamCamera(){
  const {group}=rider.actor
  group.visible=true
  group.position.set(x,-D,z);group.rotation.y=rider.yaw
  jamOrbit.camera()
 }
 // Keep the route independent of contact so a nudge can't skip a waypoint or lap.
 const spacing=.62
 function follow(lane,dt){
  const p=lane.actor.group.position
  const limit=(speedCourse.visible||lane.boost?8.99:lane.jam?7.1:5.39)*dt*skateSpeedScale
  lane.prevX=lane.bodyX??lane.x;lane.prevZ=lane.bodyZ??lane.z;lane.limit=limit
  const decay=Math.exp(-dt*4)
  const X=lane.x+(lane.prevX-(lane.routeX??lane.x))*decay
  const Z=lane.z+(lane.prevZ-(lane.routeZ??lane.z))*decay
  lane.routeX=lane.x;lane.routeZ=lane.z
  p.set(lane.prevX,level(lane.prevX,lane.prevZ),lane.prevZ)
  push(lane,X-p.x,Z-p.z)
 }
 function push(lane,dx,dz){
  if(lane.paired||lane.seated)return
  const p=lane.actor.group.position
  let X=p.x+dx,Z=p.z+dz
  if(lane.offset===coneOffset&&lane.point<0){
   const track=lane.track||standardTrack
   const u=track.cx,v=T.MathUtils.clamp(Z,track.top,track.bottom)
   const d=Math.hypot(X-u,Z-v)
   if(d){
    const scale=(lane.track?T.MathUtils.clamp(d,lane.radius-.42,lane.radius+.42):T.MathUtils.clamp(d,coneOffset+.91,coneOffset+3.24))/d
    X=u+(X-u)*scale;Z=v+(Z-v)*scale
   }
  }
  const travel=Math.hypot(X-lane.prevX,Z-lane.prevZ)
  if(travel>lane.limit){
   X=lane.prevX+(X-lane.prevX)*lane.limit/travel
   Z=lane.prevZ+(Z-lane.prevZ)*lane.limit/travel
  }
  if(clearFloor(X,Z)&&!onDeck(X,Z,.19))p.set(X,level(X,Z),Z)
  else if(Math.hypot(X-lane.prevX,p.z-lane.prevZ)<=lane.limit&&clearFloor(X,p.z)&&!onDeck(X,p.z,.19))p.set(X,level(X,p.z),p.z)
  else if(Math.hypot(p.x-lane.prevX,Z-lane.prevZ)<=lane.limit&&clearFloor(p.x,Z)&&!onDeck(p.x,Z,.19))p.set(p.x,level(p.x,Z),Z)
 }
 function slidePlayer(nx,nz,gap,slide){
  if(arcade.active)return
  const X=x-nx*gap+nz*slide,Z=z-nz*gap-nx*slide
  if(free(X,Z)){x=X;z=Z}
  else if(free(x-nx*gap,z-nz*gap)){x-=nx*gap;z-=nz*gap}
  const inward=Math.max(0,glideX*nx+glideZ*nz)
  glideX-=inward*nx;glideZ-=inward*nz
 }
 function staffBooth(dt){
  if(guard.fall){balance.delete(guard.actor.profile);guard.fall=guard.actor.group.userData.fall=0}
  guard.point=guard.path.indexOf(booth)
  arrive(guard)
  guard.yaw=guard.facing
  guard.bodyX=guard.routeX=guard.x;guard.bodyZ=guard.routeZ=guard.z
  const {group,bubble}=guard.actor
  group.visible=true;group.userData.duty=guard.activity
  group.position.set(guard.x,0,guard.z)
  group.rotation.y=guard.yaw
  bubble.visible=desk.showNames()
  guard.actor.pose(0,0,0,dt,0)
 }
 function passLimbo(dt){
  returnToPatrol()
  leaveJam()
  for(const lane of racers)if(lane.food)lane.food.visible=false
  if(guard.actor){staffBooth(dt);patrol(dt)}
  if(limbo.joined||seat||pulling||demo.active)return
  for(const [profile,{group}] of actors){
   if(profile===desk.skater()||!group.visible)continue
   const dx=group.position.x-x,dz=group.position.z-z,d=Math.hypot(dx,dz)
   if(d<spacing)slidePlayer(d?dx/d:1,d?dz/d:0,spacing-d,Math.min(dt*1.5,spacing-d))
  }
 }
 function impact(lane,nx,nz,dt){
  if(!dt||lane.point>=0||level(x,z)!==-D||needsLocker()||balance.get(chosen)?.elapsed||
     balance.get(lane.actor.profile)?.elapsed)return
  // Only the velocity into the contact counts, not the speed along a passing skate.
  const inward=glideX*nx+glideZ*nz
  if(inward<2.8)return
  const p=lane.actor.group.position
  const closing=inward-((p.x-lane.prevX)*nx+(p.z-lane.prevZ)*nz)/dt
  if(closing<3.5)return
  balance.set(lane.actor.profile,{remaining:0,elapsed:dt})
  if(lane!==guard&&!lane.paired)knockdown()
  if(closing>=5.5)balance.set(chosen,{remaining:0,elapsed:dt})
 }
 function nudge(lane,dx,dz){
  if(lane!==jamie)return push(lane,dx,dz)
  const a=jamie.actor.group.position,b=jodie.actor.group.position
  const u=b.x-a.x,v=b.z-a.z
  push(jamie,dx,dz)
  b.set(a.x+u,level(a.x+u,a.z+v),a.z+v)
 }
 function brush(a,b,dt){
  if(a===jodie||b===jodie)return false
  if(a.paired&&(b?.paired||!b&&slow.joined))return false
  const p=a.actor.group.position,q=b?b.actor.group.position:{x,z}
  const clearance=b&&speedCourse.visible?spacing+.04:spacing
  let dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz)
  // Treat the space between the twins as solid, so nobody wedges between them.
  let ox=0,oz=0
  if(a===jamie||b===jamie){
   const u=cos(jamie.yaw),v=-sin(jamie.yaw)
   const side=a===jamie?1:-1
   const offset=side*T.MathUtils.clamp(-side*(dx*u+dz*v),0,twinGap)
   ox=u*offset;oz=v*offset
   dx+=ox;dz+=oz;d=Math.hypot(dx,dz)
  }
  if(d>=clearance)return false
  const oldX=a.prevX-(b?b.prevX:x)+ox,oldZ=a.prevZ-(b?b.prevZ:z)+oz
  if(dx*oldX+dz*oldZ<=0){dx=oldX;dz=oldZ}
  const len=Math.hypot(dx,dz)
  const nx=len?dx/len:1,nz=len?dz/len:0
  // Give square hits a sideways component so following skaters can pass.
  const side=Math.sign(oldX*nz-oldZ*nx)||1
  const slide=side*Math.min(dt*1.5,clearance-d)
  const share=b ? b.seated?1:a.seated?0:.5 : rider||slow.joined||demo.active||seat||pulling||hockey.open||arcade.active||lockers.active ? 1 : .55
  if(!b&&share<1)impact(a,nx,nz,dt)
  const gap=clearance-(p.x-q.x+ox)*nx-(p.z-q.z+oz)*nz
  nudge(a,(nx*gap-nz*slide)*share,(nz*gap+nx*slide)*share)
  const left=clearance-(p.x-q.x+ox)*nx-(p.z-q.z+oz)*nz
  if(b)nudge(b,-nx*left+nz*slide*.5,-nz*left-nx*slide*.5)
  else if(share<1)slidePlayer(nx,nz,left,slide*.45)
  const rest=clearance-(p.x-(b?q.x:x)+ox)*nx-(p.z-(b?q.z:z)+oz)*nz
  if(rest>0)nudge(a,nx*rest,nz*rest)
  return true
 }
 const guardProfile={name:'Dick',age:20,color:'ffdf86'}
 function prepare(){
  return [...desk.roster,guardProfile,...guestLanes.map(l=>l.profile)].map(actorFor)
 }
 function update(dt){
  if(desk.visible()||!desk.skater())return
  if(!rinkEvent()&&!playingCategory())tables.forEach(invite)
  if(chosen!==desk.skater()){
   returnToPatrol();incidents=[];cooldown=shouting=0;call.pause()
   slow.end()
   chosen=desk.skater()
   const available=desk.roster.filter(r=>r!==chosen&&!lanes.some(l=>l.actor?.profile===r))
   for(const lane of lanes){
    if(lane.actor&&lane.actor.profile!==chosen)continue
    if(lane.actor){
     lane.actor.group.visible=false
     delete lane.actor.group.userData.activity
    }
    const profile=available.shift()
    lane.actor=actorFor(profile);lane.actor.group.visible=true
   }
  }
  if(!guard.actor){
   guard.actor=actorFor(guardProfile)
   guard.actor.group.add(warning)
   for(const lane of guestLanes){lane.actor=actorFor(lane.profile);lane.actor.group.visible=true}
  }
  if(playingCategory()==='JAM SKATE'){
   arrangeJam()
   const cycle=Math.floor(jamDistance/strideLength)
   jamDistance+=jamPace()*dt
   // Choose once per full stride so the entire line crosses on the same beat.
   if(Math.floor(jamDistance/strideLength)!==cycle){
    backCross=frontsLeft===0
    frontsLeft=backCross?2+Math.floor(Math.random()*3):frontsLeft-1
   }
  }else if(jamRoster){jamRoster=null;jamLines=[]}
  const offDuty=speedCourse.visible||slowSong()
  if(offDuty){returnToPatrol();staffBooth(dt)}
  slow.update(dt)
  const moving=offDuty?racers:crowd
  for(const lane of moving)if(!lane.paired){
   if(lane===jodie)continue
   if(lane!==guard||!pursue(dt))move(lane,dt)
   lane.seated=false
   follow(lane,dt)
   if(lane.activity==='Standing up')lane.sitting=Math.max(0,lane.sitting-dt)
   else lane.sitting=lane.activity==='Eating'||lane.activity==='Resting'?Math.min(1,(lane.sitting||0)+dt,lane.stop):0
   if(lane.sitting){
    // Keep the aisle position for standing up, but steer passers around the actual seat.
    const {group,body}=lane.actor,sitting=T.MathUtils.smoothstep(lane.sitting,0,1)
    lane.bodyX=group.position.x;lane.bodyZ=group.position.z
    lane.seated=true
    group.position.x+=sitting*(lane.chair.x-group.position.x)
    group.position.z+=sitting*(lane.chair.z-group.position.z)
    group.position.y=sitting*(.45-.35*body.scale.z)
   }
  }
  skateBesideJamie()
  rideJam(dt)
  const passes=16
  for(let pass=0;pass<passes;pass++){
   let contact=false
   for(const [i,a] of moving.entries()){
    for(let j=0;j<i;j++)if(brush(a,moving[j],dt))contact=true
    if(brush(a,null,dt))contact=true
   }
   if(!contact)break
  }
  if(speedCourse.visible&&!demo.active&&!seat){
   const dx=guard.x-x,dz=guard.z-z,d=Math.hypot(dx,dz)
   if(d<spacing)slidePlayer(d?dx/d:1,d?dz/d:0,spacing-d,0)
  }
  for(const lane of moving){
   if(lane.paired)continue
   if(!lane.seated){
    lane.bodyX=lane.actor.group.position.x;lane.bodyZ=lane.actor.group.position.z
   }
   // A brush can carry the body across a bend boundary before its route does.
   let banking=lane.banking
   if(lane.boost&&lane.point<0&&lane.offset===coneOffset){
    const track=lane.track||standardTrack
    if(lane.bodyZ<track.top||lane.bodyZ>track.bottom)banking=lane.boost
   }
   const rearCross=lane.actor.profile.soloJam?!!lane.rearCross:backCross
   const eating=lane.activity==='Eating'
   const sitting=T.MathUtils.smoothstep(lane.sitting,0,1)
   const bite=eating?sitting*(.81+.19*cos(lane.stop*2.5)):0
   lane.actor.pose(lane.phase,lane.stride,lane.reach,dt,lane.boost,{banking,jam:lane.jam,rearCross,fall:lane.fall,sitting,bite})
   if(lane.carrying||lane.food)serveSnack(lane)
  }
  patrol(dt)
 }
 return {stageWarning,lap,straight,makeAttendant:()=>makeAttendant(models.Michelle,makeSkater,bytes),snacks,prepare,update,actorFor,guests,demoLane,move,slow,passLimbo,gatherForLimbo,stumble,loseBalance,leaveJam,jamCamera,get jamming(){return !!rider},
  get canJoinJam(){return !!chosen&&canJoinJam(chosen)&&jamLines.some(line=>line.length<jamLimit)},
  nearbySkaters:()=>crowd,
  skaters:()=>racers.filter(l=>l.actor).map(l=>l.actor.group)}
})()
