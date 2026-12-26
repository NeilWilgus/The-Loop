// Blender Z-up to the tour's Y-up system. Draw linked rentals as instances.
const printFaces=[]
const liveMeters=[],propMaterials=[],cabinetModels=['Excitebike',"Dragon's Lair",'Galaga','Sinistar','Gauntlet II','Star Wars']
function installProps(data){
 const axes=new T.Matrix4().makeRotationX(-pi/2),cache={},tex=new T.TextureLoader()
 const layouts=plan.filter(s=>s.kind==='Arcade'&&!s.model)
 const offset=new Map(),screenFrames=new Map()
 const home=[[24.25,22.13],[24.25,21.25],[1.5,15.5],[.58,17.5],[3.5,15.5],[.75,19.5]]
 for(let [i,name] of cabinetModels.entries()){
  const t=layouts.find(t=>t.name==='Arcade '+(i+1))||layouts[i]
  if(!t)continue
  let x=(t.x+t.u)/2,z=(t.y+t.v)/2
  if(i===3)x=Math.max(.58,x)
  const angle=x>23?pi/2:x<1?-pi/2:(t.angle||0)*pi/180
  const M=new T.Matrix4().makeTranslation(x,0,z)
   .multiply(new T.Matrix4().makeRotationY((i<2?pi/2:i===3||i===5?-pi/2:0)-angle))
   .multiply(new T.Matrix4().makeTranslation(-home[i][0],0,-home[i][1]))
  offset.set(name,M)
  const vertical=i===2||i===3,multi=i===4
  const plane=new T.PlaneGeometry(vertical?.424:multi?.584:.494,vertical?.482:multi?.435:.396)
  const screen=new T.Mesh(plane,new T.MeshBasicMaterial({side:T.DoubleSide}))
  const tilt=[-.2,-.29,-.21,-.178,-.795,-.125][i]
  screen.matrixAutoUpdate=false
  screen.matrix.makeTranslation(x,1.364,z).multiply(new T.Matrix4().makeRotationY(-angle))
   .multiply(new T.Matrix4().makeTranslation(0,0,multi?.142:.241))
   .multiply(new T.Matrix4().makeRotationX(tilt))
   .multiply(new T.Matrix4().makeTranslation(0,0,.041))
  screen.visible=false;scene.add(screen);screenFrames.set(name,screen)
  const d=i===5?1.045:.475,shift=i===5?.606:0
  solid.push({x:x-sin(angle)*shift,z:z+cos(angle)*shift,w:i===4?.55:.4,d,c:cos(angle),s:sin(angle)})
 }
 const special=['USA vs USSR Hockey','Dollar changer']
 for(const [i,name] of special.entries()){
  const t=plan.find(o=>o.model===(i?'changer':'hockey'))
  if(!t&&i)continue
  const x=t?(t.x+t.u)/2:3.82,z=t?(t.y+t.v)/2:19.43
  const angle=(t?.angle||0)*pi/180
  offset.set(name,new T.Matrix4().makeTranslation(x,0,z)
   .multiply(new T.Matrix4().makeRotationY(i*pi/2-angle))
   .multiply(new T.Matrix4().makeTranslation(i?-24.42:-24.25,0,i?-23.32:-19)))
  solid.push({x:x-(i?.08:0)*sin(angle),z:z+(i?.08:0)*cos(angle),w:i?.444:.46,d:i?.42:.97,c:cos(angle),s:sin(angle)})
 }
 // Rotate the complete display with its counter, keeping the lettering on the appliances.
 const adjustCounter=new T.Matrix4().makeTranslation(snackLine[0],0,snackLine[1])
  .multiply(new T.Matrix4().makeRotationY(Math.atan2(4,5.5)-counterAngle))
  .multiply(new T.Matrix4().makeTranslation(-9.25,0,-7.5))
 const ovenMove=new T.Matrix4().makeTranslation(-.346,0,.427)
 const rear=plan.find(s=>s.name==='Full wall 13')
 const backAngle=rear?Math.atan2(rear.v-rear.y,rear.u-rear.x)+(rear.u<rear.x?pi:0):Math.atan2(6.5,8)
 const turn=Math.atan2(6.5,8)-backAngle
 const backMove=new T.Matrix4().makeTranslation(9.25,0,5).multiply(new T.Matrix4().makeRotationY(turn)).multiply(new T.Matrix4().makeTranslation(-9.25,0,-5))
 for(const [X,Z,w,d,a] of [[14.146,9.654,.443,.369,Math.atan2(4.75,5.75)],[12.471,8.375,1.61,.43,Math.atan2(4,5.5)]]){
  const p=new T.Vector3(X,0,Z).applyMatrix4(backMove)
  solid.push({x:p.x,z:p.z,w,d,c:cos(a-turn),s:sin(a-turn)})
 }
 const boundaries=[[5.32,9.715,.25,.254,0],[5.32,10.535,.25,.254,0],[7.38,6.94,1.346,.34,0],[7.2,5.344,1.74,.25,0],[24.745,11.79+lobbyShift,.165,.286,0],[24.87,13.13+lobbyShift,.06,.85,0],[2.44,22.27,2.24,.176,0],[20.32,7.5,.253,3.26,0]]
 for(const [x,z,w,d,a] of boundaries)solid.push({x,z,w,d,c:cos(a),s:sin(a)})
 const clean=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'').replace('gauntletii','gauntlet2')
 const picker=document.getElementById('cabScreens')
 picker.onchange=async()=>{
  const missed=[]
  for(const file of picker.files){
   const id=clean(file.name.replace(/\.[^.]+$/,''))
   const match=[...screenFrames.keys()].find(k=>id===clean(k))
   if(!match){missed.push(file.name);continue}
   const url=URL.createObjectURL(file)
   try{
    const bitmap=await new Promise((ok,fail)=>tex.load(url,ok,undefined,fail))
    bitmap.colorSpace=T.SRGBColorSpace
    const mesh=screenFrames.get(match)
    if(mesh.material.map)mesh.material.map.dispose()
    mesh.material.map=bitmap;mesh.material.needsUpdate=true;mesh.visible=true
   }catch{missed.push(file.name)}finally{URL.revokeObjectURL(url)}
  }
  if(missed.length)alert('Could not match '+missed.join(', ')+'. Name each screenshot after a cabinet, for example Galaga.png. Available games include '+[...screenFrames.keys()].join(', ')+'.')
  picker.value=''
 }
 const instances=[],rentalMeshes=[]
 const raceShadows=[]
 const register=data.objects.find(o=>o[1]==='Cash register')
 const registerOrigin=new T.Matrix4().set(...register[2]).premultiply(axes).invert()
 for(const [group,key,values,band,channel,parent] of data.objects){
  const area=key==='Backlit Coke menu'?'Menu':key==='Coke marquee'?'Marquee':parent==='USA vs USSR Hockey'?'Hockey':group
  if(parent&&(cabinetModels.includes(parent)||special.includes(parent))&&!offset.has(parent))continue
  let matrix=new T.Matrix4().set(...values).premultiply(axes)
  if(parent==='GTE coin telephone'||(group==='Lobby'&&/^(Pinned |Cork and oak|Pushpins )/.test(key)))matrix.elements[14]+=lobbyShift
  if(group==='Snack bar'){
   if(key==='Pizza ovens and microwave')matrix.premultiply(ovenMove).premultiply(backMove)
   else if(/^(Menu lightbox|Backlit Coke menu|Slush Puppie)/.test(key))matrix.premultiply(backMove)
   else {
    matrix.premultiply(adjustCounter)
    if(key==='Paper cups')matrix.premultiply(new T.Matrix4().makeTranslation(-1.19*cos(counterAngle),0,-1.19*sin(counterAngle)))
   }
  }
  if(offset.has(parent))matrix.premultiply(offset.get(parent))
  const racing=area==='Rentals'&&/^(Tricolor 395|Ice blue strap|Steel blue racing) /.test(key)
  if(racing)raceShadows.push(matrix)
  if(key==='Rental high top'){instances.push(matrix);if(instances.length>1)continue}
  for(const [mode,encoded] of Object.entries(data.geometry[key])){
   const raw=atob(encoded),count=raw.length/24
   const buf=new Uint8Array(raw.length)
   for(let j=0;j<buf.length;j++)buf[j]=raw.charCodeAt(j)
   const G=new T.BufferGeometry(),U=new Uint16Array(buf.buffer),F=new Float32Array(buf.buffer)
   const normals=new Float32Array(count*3),finish=new Float32Array(count),P=new Float32Array(count*3),V=new Float32Array(count*2),C=new Float32Array(count*3)
   for(let j=0;j<count;j++){
    for(let k=0;k<3;k++){P[j*3+k]=F[j*6+k];C[j*3+k]=buf[24*j+16+k]/255}
    for(let k=0;k<3;k++)normals[3*j+k]=(buf[24*j+20+k]-128)/127
    finish[j]=buf[24*j+23]/255
    V[j*2]=U[j*12+6]/65535;V[j*2+1]=U[j*12+7]/65535
   }
   G.setAttribute('normal',new T.BufferAttribute(normals,3));G.setAttribute('finish',new T.BufferAttribute(finish,1))
   G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('color',new T.BufferAttribute(C,3));G.setAttribute('uv',new T.BufferAttribute(V,2))
   let mat=cache[area+mode]
   if(!mat){
    const map=data.images[mode]?tex.load(data.images[mode]):null
    if(map){map.colorSpace=T.SRGBColorSpace;map.anisotropy=2}
    mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map,transparent:mode==='glass',depthWrite:mode!=='glass',opacity:mode==='glass'?.16:1})
   if(racing&&map)racingFinish(mat)
   if(mode==='flat')lightProps(mat,area==='Exit doors')
    if(mode==='glass'&&area==='Hockey'){
     mat.side=T.FrontSide
     mat.onBeforeCompile=sh=>{
      const vary='varying vec3 bubbleNormal,bubblePos;\n'
      sh.vertexShader=vary+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nbubbleNormal=mat3(modelMatrix)*normal;bubblePos=(modelMatrix*vec4(position,1.)).xyz;')
      sh.fragmentShader=vary+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 N=normalize(bubbleNormal),eye=normalize(bubblePos-cameraPosition);
       vec3 ref=reflect(eye,N);
       float rim=pow(1.-abs(dot(N,eye)),3.);
       float glow=(1.-smoothstep(.018,.064,abs(ref.y-.69)))*smoothstep(.38,.9,abs(ref.x));
       outgoingLight=vec3(.43,.49,.58)+glow*.48;
       diffuseColor.a=.044+.32*rim+.24*glow;
       #include <opaque_fragment>
      `)
     }
    }
    if(mode==='glass'&&area==='Skate shop'){
     mat.opacity=.08
     mat.onBeforeCompile=sh=>{
      sh.vertexShader='varying vec3 shopWorld;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nshopWorld=(modelMatrix*vec4(position,1.)).xyz;')
      sh.fragmentShader='varying vec3 shopWorld;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 eyeRay=normalize(shopWorld-cameraPosition);
       vec3 gn=normalize(cross(dFdx(shopWorld),dFdy(shopWorld)));
       vec3 reflected=reflect(eyeRay,gn);
       float strip=1.-smoothstep(.008,.034,abs(reflected.y-.23));
       float rim=pow(1.-abs(dot(gn,eyeRay)),4.);
       outgoingLight=vec3(.39,.61,.65)+vec3(.55,.44,.28)*strip;
       diffuseColor.a=.028+.13*rim+.08*strip;
       #include <opaque_fragment>
      `)
     }
    }
    cache[area+mode]=mat
    if(area==='Menu'){
     mat.color.setRGB(1.17,1.12,1.07)
     mat.toneMapped=false
     const halo=new T.Mesh(new T.PlaneGeometry(4.4,2.5),new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:'varying vec2 pos; void main(){pos=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 pos; void main(){float d=length(max(abs(pos)-vec2(1.51,.55),0.));gl_FragColor=vec4(1.,.78,.43,(.013+.09*smoothstep(.04,.09,d))*exp(-5.*d));}'
     }))
     halo.matrixAutoUpdate=false
     halo.matrix.copy(matrix).multiply(new T.Matrix4().makeTranslation(0,-.258,0)).multiply(new T.Matrix4().makeRotationX(pi/2))
     scene.add(halo)
    }else if(area==='Marquee'){mat.color.setRGB(1.4,1.45,1.6);mat.toneMapped=false}
    else if(mode!=='light')propMaterials.push([mat,area,!!map])
   }
   if(key==='Rental high top'){
    const item=new T.InstancedMesh(G,mat,64)
    scene.add(item);rentalMeshes.push(item);continue
   }
   const item=new T.Mesh(G,mat);item.matrixAutoUpdate=false;item.matrix.copy(matrix)
   if(area==='Lobby'&&data.images[mode]&&parent!=='GTE coin telephone'){
    item.userData.print={src:data.images[mode],name:mode}
    printFaces.push(item)
   }
   if(area==="Exit doors")registerDoor(item,matrix,key)
   if(band!=null||channel!=null)liveMeters.push({item,matrix,band,channel})
   scene.add(item)
   if(ticketDesk){
    const {X,Z,q}=ticketDesk
    const till=key==='Cash register'||key==='  2.75'
    const paper=/^(Private party brochures|Open schedule |Acrylic dispenser and free passes|Free pass stack)/.test(key)
    if(till||paper){
     const copy=item.clone()
     if(till){
      copy.matrix.makeTranslation(X-.431,.971,q).multiply(axes)
       .multiply(new T.Matrix4().makeRotationZ(pi/2)).multiply(registerOrigin).multiply(adjustCounter.clone().invert()).multiply(matrix)
     }else{
      copy.matrix.copy(matrix).scale(new T.Vector3(.81,.81,.81)).setPosition(X+.155,.972,Z+.892)
      if(copy.userData.print)printFaces.push(copy)
     }
     copy.matrixWorldNeedsUpdate=true
     scene.add(copy)
    }
   }
  }
 }
 if(raceShadows.length){
  const shade=texture(128,128,g=>{
   const grad=g.createRadialGradient(64,64,0,64,64,64)
   for(const [t,a] of [[0,.91],[.28,.82],[.56,.42],[1,0]])grad.addColorStop(t,'rgba(0,0,0,'+a+')')
   g.fillStyle=grad;g.fillRect(0,0,128,128)
  })
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),raceShadows.length*5)
  let i=0
  for(const pose of raceShadows){
   function shadow(x,y,w,h){
    const transform=new T.Matrix4().makeTranslation(x,y,.00015).scale(new T.Vector3(w,h,1))
    shadows.setMatrixAt(i++,transform.premultiply(pose))
   }
   shadow(0,0,.43,.247)
   for(const axle of [-.099,.094])for(const side of [-1,1])shadow(axle,.043*side,.056,.087)
  }
  scene.add(shadows)
 }
 for(const rack of rentalMeshes){
  rack.count=instances.length
  instances.forEach((M,i)=>rack.setMatrixAt(i,M))
  rack.computeBoundingSphere()
 }
}
installProps(/*ASSET_DATA*/)
bakeLights()
const meterTransform=new T.Matrix4()
function driveProps(t){
 for(const [m,area,photo] of propMaterials){
  const level=area==='Hockey' ? .72 : photo ? .59 : area==='Studio' ? .18 : area==='Arcade' ? .204 : area==='Fountains' ? .415 : area==='Lobby' ? .345 : area==='Skate shop' ? .315 : .32
  m.color.setScalar(level*(photo?.75+.25*house.value:.13+.87*house.value))
 }
 if(!liveMeters.length)return
 const playing=analyser&&!player.paused
 for(const {item,matrix,band,channel} of liveMeters){
  let strength=0
  if(playing){
   const lo=band==null?(channel%2?5:1):Math.round(1.67**band)
   const hi=Math.min(frequency.length,band==null?180:Math.max(lo+1,Math.round(1.67**(band+1))))
   for(let i=lo;i<hi;i++)strength=Math.max(strength,frequency[i]/255)
  }else if(!list.length){
   strength=.38+.28*sin(5*t+(band??channel)*.66)+.1*sin(t*13+(band??channel))
  }
  if(band==null)meterTransform.makeRotationY(.72-1.37*strength)
  else meterTransform.makeScale(1,1,.04+.96*strength)
  item.matrix.multiplyMatrices(matrix,meterTransform);item.matrixWorldNeedsUpdate=true
 }
}
