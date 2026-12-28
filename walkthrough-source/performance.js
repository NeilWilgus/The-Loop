// In WebGL 1, Three cannot infer derivative usage in custom fragment shader code.
if(!renderer.capabilities.isWebGL2){
 if(!renderer.extensions.get('OES_standard_derivatives'))throw Error('This browser lacks WebGL standard derivatives.')
 function enableDerivatives(material){
  if(!material)return
  if(Array.isArray(material))return material.forEach(enableDerivatives)
  if(material.onBeforeCompile===T.Material.prototype.onBeforeCompile&&!material.isShaderMaterial)return
  if(!material.extensions)material.extensions={}
  material.extensions.derivatives=true
 }
 const prepareMaterials=()=>scene.traverse(o=>enableDerivatives(o.material))
 prepareMaterials()
 logoArt.addEventListener('load',prepareMaterials,{once:true})
}

// Cluster nearby vertices once. Retain the original attributes, including the
// skater's joint weights, so the low-detail mesh follows the same animation.
function tourGeometry(source,cell){
 const p=source.attributes.position,index=source.index
 const count=index?index.count:p.count
 const cells=new Map(),remap=new Uint32Array(p.count)
 for(let i=0;i<p.count;i++){
  const u=Math.round(p.getX(i)/cell),v=Math.round(p.getY(i)/cell),w=Math.round(p.getZ(i)/cell)
  const key=(u*65536+v)*65536+w
  if(!cells.has(key))cells.set(key,i)
  remap[i]=cells.get(key)
 }
 const triangles=[]
 for(let i=0;i<count;i+=3){
  const a=remap[index?index.getX(i):i],b=remap[index?index.getX(i+1):i+1],c=remap[index?index.getX(i+2):i+2]
  if(a!==b&&b!==c&&a!==c)triangles.push(a,b,c)
 }
 if(!triangles.length||triangles.length>=count)return source
 const reduced=new T.BufferGeometry()
 reduced.attributes={...source.attributes}
 reduced.setIndex(triangles)
 reduced.boundingSphere=source.boundingSphere
 return reduced
}

function headsetTour(){
 const simplified=new Map(),materials=new Map(),changes=[],props=[]
 const world=new Set(mats.values())
 // Gear retains the full geometry for switching between shoes and skates.
 for(const profile of desk.roster)friends.actorFor(profile).streetGear()
 const playerBody=friends.actorFor(desk.skater()).body
 scene.updateMatrixWorld()
 scene.traverse(mesh=>{
  if(!mesh.isMesh||mesh===playerBody||Array.isArray(mesh.material))return
  const geometry=mesh.geometry,material=mesh.material
  const prop=mesh.parent===interiorProps
  const skater=!!material.uniforms?.bones
  // Preserve moving people and their accessories even if they started far away.
  let parent=mesh.parent
  while(parent!==scene&&!parent.children.some(child=>child.material?.uniforms?.bones))parent=parent.parent
  if(!skater&&parent===scene){
   const bounds=mesh.isInstancedMesh?mesh:geometry
   if(!bounds.boundingSphere)bounds.computeBoundingSphere()
   const {center,radius}=bounds.boundingSphere.clone().applyMatrix4(mesh.matrixWorld)
   if(radius<5)props.push({mesh,center,range:Math.min(18,5+radius*10)+radius,mask:mesh.layers.mask})
  }
  const dense=(geometry.index||geometry.attributes.position).count>3000
  if(mesh===bulbs3D){
   mesh.geometry=new T.OctahedronGeometry(.082)
  }else if(dense&&(skater||prop||geometry.attributes.finish)){
   if(!simplified.has(geometry)){
    const cell=skater?.057:mesh.isInstancedMesh?.064:.03
    simplified.set(geometry,tourGeometry(geometry,cell))
   }
   mesh.geometry=simplified.get(geometry)
  }
  // Use unlit textured materials instead of the per-pixel spotlight, shadow
  // and reflection programs on the headset's mobile GPU.
  if(material.isMeshBasicMaterial&&(world.has(material)||prop)&&material.onBeforeCompile!==T.Material.prototype.onBeforeCompile){
   if(!materials.has(material))materials.set(material,material.clone())
   mesh.material=materials.get(material)
  }
  if(mesh.geometry!==geometry||mesh.material!==material)changes.push({mesh,geometry,material})
 })
 const hidden=[halos,ceilingGlow,floorGlow].filter(o=>o.visible)
 for(const o of hidden)o.visible=false
 return {
  update(){
   for(const {mesh,center,range,mask} of props){
    mesh.layers.mask=(center.x-x)**2+(center.z-z)**2>range*range?0:mask
   }
   for(const [source,light] of materials){
    light.color.copy(source.color)
    if(world.has(source))light.color.multiplyScalar(.21+.6*house.value)
   }
  },
  restore(){
   for(const {mesh,mask} of props)mesh.layers.mask=mask
   for(const o of hidden)o.visible=true
   bulbs3D.geometry.dispose()
   for(const {mesh,geometry,material} of changes){mesh.geometry=geometry;mesh.material=material}
   for(const light of materials.values())light.dispose()
   for(const [source,low] of simplified)if(source!==low)low.dispose()
  }
 }
}

// Exercise the same shader variants and vertex buffers that the first playable frame uses.
function prepareLobby(){
 if(desk.skater()||!desk.visible())return
 const actors=friends.prepare()
 const camera=cam.clone()
 camera.clearViewOffset();camera.zoom=1;camera.updateProjectionMatrix()
 const [X,Z,A]=places[0]
 camera.position.set(X+2.4*sin(A),1.83,Z+2.4*cos(A));camera.rotation.set(-.49,A,0,'YXZ')
 const buffer=new T.WebGLRenderTarget(96,54,{type:film?.texture.type||T.UnsignedByteType})
 const previous=renderer.getRenderTarget()
 try{
  for(const a of actors){
   a.group.position.set(X,0,Z)
   a.pose(0,1,0,0,0)
  }
  const gear=actors[0].streetGear()
  gear.dress(true)
  renderer.setRenderTarget(buffer)
  renderer.render(scene,camera)
  gear.wearSkates()
 }finally{
  renderer.setRenderTarget(previous)
  buffer.dispose()
  for(const {group} of actors){group.position.set(0,0,0);group.visible=false}
 }
}

const frameMeter=(()=>{
 const panel=document.createElement('output')
 panel.style.cssText='position:fixed;top:8px;right:8px;z-index:99999;background:#090818dc;color:white;padding:6px 10px;font:13px monospace;pointer-events:none'
 panel.hidden=true
 document.body.append(panel)
 let start=0,count=0,previousReset
 addEventListener('keydown',e=>{
  if(e.code!=='F3')return
  e.preventDefault()
  if(e.repeat)return
  panel.hidden=!panel.hidden
  if(panel.hidden){renderer.info.autoReset=previousReset;return}
  previousReset=renderer.info.autoReset
  renderer.info.autoReset=false
  renderer.info.reset()
  panel.textContent='Measuring…'
  start=performance.now();count=0
 })
 return ()=>{
  if(panel.hidden)return
  const now=performance.now(),elapsed=now-start
  count++
  if(elapsed>=500){
   const {calls,triangles}=renderer.info.render
   panel.textContent=Math.round(count*1000/elapsed)+' fps  '+(elapsed/count).toFixed(1)+' ms  '+calls+' draws  '+Math.round(triangles/1000)+'k triangles  ·  Skates '+skateAudio.status
   start=now;count=0
  }
  renderer.info.reset()
 }
})()
