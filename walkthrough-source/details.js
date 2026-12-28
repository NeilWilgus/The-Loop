// Blender Z-up to the tour's Y-up system. Draw linked rentals as instances.
const printFaces=[]
function hangShopShirts(logo){
 const print=texture(736,456,g=>{
  g.fillStyle='white';g.fillRect(0,0,736,456)
  g.drawImage(logo,130,476,3680,2280,0,0,736,456)
  const mask=g.getImageData(0,0,736,456)
  for(let i=0;i<mask.data.length;i+=4){
   mask.data[i+3]=255-mask.data[i]
   mask.data[i]=mask.data[i+1]=mask.data[i+2]=255
  }
  g.putImageData(mask,0,0)
 })
 const shape=new Path2D('M333 91 Q400 165 467 91 L594 136 742 297 616 401 548 325 Q539 521 559 731 Q408 751 241 731 Q256 493 252 325 L184 401 58 297 206 136Z')
 const designs=[['#fffdf4','#1542a0'],['#9edcff','#133e99'],['#ffa5c4','#bf1230']]
 designs.forEach(([cotton,ink],i)=>{
  const map=texture(800,800,g=>{
   g.lineCap='round';g.lineJoin='round'
   const hanger=new Path2D('M371 47 C371 9 427 8 427 43 Q427 57 400 73 L400 99 594 166 206 166 400 99')
   g.strokeStyle='#574739';g.lineWidth=12;g.stroke(hanger)
   g.strokeStyle='#e4c38e';g.lineWidth=6;g.stroke(hanger)
   g.fillStyle=cotton;g.fill(shape)
   g.save();g.clip(shape)
   const s=print.image.getContext('2d')
   s.globalCompositeOperation='source-in'
   s.fillStyle=ink;s.fillRect(0,0,736,456)
   g.drawImage(print.image,264,214,272,169)
   const folds=g.createLinearGradient(222,0,577,0)
   for(const [at,alpha] of [[0,.31],[.13,.05],[.19,.17],[.3,0],[.55,.045],[.73,0],[.82,.16],[.91,.04],[1,.32]])folds.addColorStop(at,`rgba(31,17,38,${alpha})`)
   g.fillStyle=folds;g.fillRect(0,0,800,800)
   g.strokeStyle='#321d3640';g.lineWidth=5
   g.stroke(new Path2D('M202 139 Q257 225 252 325 M598 139 Q543 225 548 325 M66 288 L191 391 M734 288 L609 391 M236 715 Q408 735 564 715'))
   g.lineWidth=26;g.stroke(new Path2D('M324 90 Q400 185 476 90'))
   g.restore()
  })
  const shirt=new T.Mesh(new T.PlaneGeometry(1.04,1.04,40,20),new T.MeshBasicMaterial({map,alphaTest:.45,color:0xcacaca}))
  const vertices=shirt.geometry.attributes.position
  for(let j=0;j<vertices.count;j++){
   const x=vertices.getX(j),y=vertices.getY(j)
   vertices.setZ(j,.015*cos(21*x+y)+.008*sin(39*x+2*y+i))
  }
  shirt.scale.setScalar(.7)
  shirt.position.set(7.2+(i-1)*.85,2.87,5.15)
  shirt.rotation.z=[.018,-.012,.015][i]
  scene.add(shirt)
  const peg=new T.Mesh(new T.CylinderGeometry(.016,.016,.13,12),new T.MeshBasicMaterial({color:0xb99970}))
  peg.rotation.x=pi/2;peg.position.set(shirt.position.x,shirt.position.y+.48*shirt.scale.y,5.135);scene.add(peg)
 })
 print.dispose()
}
const liveMeters=[],propMaterials=[],cabinetModels=['Excitebike',"Dragon's Lair",'Galaga','Sinistar','Gauntlet II','Star Wars']
function decodeProp(encoded){
 if(encoded.points){
  const points=decodeProp(encoded.points),indices=new Uint32Array(decodeProp(encoded.indices).buffer)
  const bytes=new Uint8Array(indices.length*24)
  for(let j=0;j<indices.length;j++)bytes.set(points.subarray(indices[j]*24,indices[j]*24+24),j*24)
  return bytes
 }
 const raw=atob(encoded),buf=new Uint8Array(raw.length)
 for(let j=0;j<buf.length;j++)buf[j]=raw.charCodeAt(j)
 return buf
}
// All children are on the interior side of the lobby partition.
const interiorProps=new T.Group()
scene.add(interiorProps)
const screenFrames=new Map()
function installProps(data){
 concessionAssets=data.concession
 const axes=new T.Matrix4().makeRotationX(-pi/2),cache={},tex=new T.TextureLoader()
 const layouts=plan.filter(s=>s.kind==='Arcade'&&!s.model)
 const offset=new Map()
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
  if(!i)hockey.table=solid.at(-1)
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
 const snackPose=name=>new T.Matrix4().set(...data.objects.find(o=>o[1]===name)[2]).premultiply(axes)
 const fountainPose=snackPose('Slush Puppie dispenser').premultiply(backMove).multiply(new T.Matrix4().makeTranslation(1,0,0))
 const fountainMove=fountainPose.clone().multiply(snackPose('Coke fountain').invert())
 const fountainParts=new Set(['Coke fountain','Coke marquee','Coke','Diet Coke','Orange','Lime','Grape','Coke.001'])
 // The fountain is a countertop model, unlike the freestanding slush dispenser.
 for(const [width,depth,height,z,color] of [[.92,.66,.94,.47,'#42312a'],[.96,.72,.04,.96,pine]]){
  const base=new T.Mesh(new T.BoxGeometry(width,depth,height),material(color,'furniture'))
  base.matrixAutoUpdate=false
  base.matrix.copy(fountainPose).multiply(new T.Matrix4().makeTranslation(0,0,z))
  scene.add(base)
 }
 const fountainCenter=new T.Vector3().setFromMatrixPosition(fountainPose)
 const fountainAngle=Math.atan2(4.75,5.75)-turn
 solid.push({x:fountainCenter.x,z:fountainCenter.z,w:.48,d:.36,c:cos(fountainAngle),s:sin(fountainAngle)})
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
 const displaySkates=new Map([
  ['Tricolor 395 R',[-.66,.089,-.27]],['Tricolor 395 L',[-.43,-.105,-.27]],
  ['Ice blue strap L',[.66,.089,pi+.27]],['Ice blue strap R',[.43,-.105,pi+.27]]
 ])
 const showcase=new T.Matrix4().set(...data.objects.find(o=>o[1]==='Counter showcase frame')[2]).premultiply(axes)
 const register=data.objects.find(o=>o[1]==='Cash register')
 const registerOrigin=new T.Matrix4().set(...register[2]).premultiply(axes).invert()
 for(const [group,key,values,band,channel,parent] of data.objects){
  const area=key==='Counter showcase wheels, trucks and stops'?'Display stock':key==='Backlit Coke menu'?'Menu':key==='Coke marquee'?'Marquee':parent==='USA vs USSR Hockey'?'Hockey':group
  if(parent&&(cabinetModels.includes(parent)||special.includes(parent))&&!offset.has(parent))continue
  let matrix=new T.Matrix4().set(...values).premultiply(axes)
  if(parent==='GTE coin telephone'||(group==='Lobby'&&/^(Pinned |Cork and oak|Pushpins )/.test(key)))matrix.elements[14]+=lobbyShift
  if(group==='Snack bar'){
   if(fountainParts.has(key))matrix.premultiply(fountainMove)
   else if(key==='Pizza ovens and microwave'){
    matrix.premultiply(ovenMove).premultiply(backMove)
    installPizzaOvens(matrix)
   }
   else if(/^(Menu lightbox|Backlit Coke menu|Slush Puppie)/.test(key))matrix.premultiply(backMove)
   else {
    matrix.premultiply(adjustCounter)
    if(key==='Paper cups')matrix.premultiply(new T.Matrix4().makeTranslation(-1.19*cos(counterAngle),0,-1.19*sin(counterAngle)))
   }
  }
  if(offset.has(parent))matrix.premultiply(offset.get(parent))
  const racing=area==='Rentals'&&/^(Tricolor 395|Ice blue strap|Steel blue racing) /.test(key)
  if(racing)raceShadows.push(matrix)
  const display=displaySkates.get(key)
  let displayPose
  if(display){
   const [dx,dy,angle]=display
   displayPose=showcase.clone().multiply(new T.Matrix4().makeTranslation(dx,dy,.762)).multiply(new T.Matrix4().makeRotationZ(angle))
   raceShadows.push(displayPose)
  }
  if(key==='Rental high top'){instances.push(matrix);if(instances.length>1)continue}
  for(const [mode,encoded] of Object.entries(data.geometry[key])){
   const buf=encoded instanceof Uint8Array?encoded:decodeProp(encoded)
   const count=buf.byteLength/24
   const G=new T.BufferGeometry(),U=new Uint16Array(buf.buffer,buf.byteOffset,count*12),F=new Float32Array(buf.buffer,buf.byteOffset,count*6)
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
    interiorProps.add(item);rentalMeshes.push(item);continue
   }
   const item=new T.Mesh(G,mat);item.matrixAutoUpdate=false;item.matrix.copy(matrix)
   if(area==='Hockey'&&mode==='flat')hockey.attach(item)
   if(area==='Lobby'&&data.images[mode]&&parent!=='GTE coin telephone'){
    item.userData.print={src:data.images[mode],name:mode}
    printFaces.push(item)
   }
   if(area==="Exit doors")registerDoor(item,matrix,key)
   if(band!=null||channel!=null)liveMeters.push({item,matrix,band,channel})
   if(area==='Exit doors'||area==='Door frame'||area==='Hockey')scene.add(item)
   else interiorProps.add(item)
   if(displayPose){
    const copy=item.clone()
    copy.matrix.copy(displayPose)
    copy.material=mat.clone()
    copy.material.color.setScalar(.95)
    if(mat.map)racingFinish(copy.material)
    else lightProps(copy.material)
    interiorProps.add(copy)
   }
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
 return rentalMeshes
}
const rentalStock=installProps(/*ASSET_DATA*/)
bakeLights()
const meterTransform=new T.Matrix4()
function driveProps(t){
 for(const [m,area,photo] of propMaterials){
  if(area==='Hockey'&&hockey.open){m.color.setScalar(photo?1:.95);continue}
  if(area==='Display stock'){m.color.setScalar(.78+.12*house.value);continue}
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
