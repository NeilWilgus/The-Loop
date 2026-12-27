const hockey=(()=>{
 const panel=document.querySelector('#hockey'),score=panel.querySelector('#hockeyScore'),status=panel.querySelector('strong')
 const number=panel.querySelector('#rodNumber'),held=new Set()
 const camera=new T.PerspectiveCamera(60,1,.025,110),cabinet=new T.Group()
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 const rods=[],puck={}
 let selected,home,away,pause,elapsed,slow,marker,grip

 // The Blender export combines the cabinet, grips, skaters and puck in one triangle list.
 // Share its vertex buffers; only the fixed parts stay in the original draw call.
 function attach(item){
  const geometry=item.geometry,count=geometry.attributes.position.count
  if(count!==14436*3)throw Error('Hockey mesh changed: check the moving parts against hockey.py')
  const fixed=new Uint8Array(count).fill(1)
  cabinet.matrixAutoUpdate=false;cabinet.matrix.copy(item.matrix);scene.add(cabinet)
  function part(name,first,triangles,x,y,z){
   const g=new T.BufferGeometry()
   for(const [key,a] of Object.entries(geometry.attributes))g.setAttribute(key,a)
   g.setDrawRange(first*3,triangles*3)
   fixed.fill(0,first*3,(first+triangles)*3)
   const pivot=new T.Group(),mesh=new T.Mesh(g,item.material)
   pivot.name=name
   pivot.position.set(x,y,z).multiplyScalar(.001)
   mesh.position.copy(pivot.position).negate()
   pivot.add(mesh);cabinet.add(pivot)
   return pivot
  }
  puck.mesh=part('Hockey puck',8512,68,-52,154,922)
  // Millimetres, looking down the length of the ice from the white team's handles.
  const tracks=[[0,475,475,475],[190,235,140,461],[-128,330,130,460],[-288,-140,-460,120],[99,-117,-310,130],[264,-387,-480,100]]
  for(const side of [-1,1]){
   const team=tracks.map(([x,y,min,max],j)=>{
    const index=(side===1?6:0)+j
    // Each skater follows its 12-triangle slot. Leave the slot on the ice.
    const mesh=part('Hockey skater '+index,8580+488*index+12,476,-side*x,side*y,919)
    return {side,mesh,startX:x*side,startY:y*side,goalie:!j,min:side===1?min:-max,max:side===1?max:-min}
   })
   const players=team.slice(1).sort((a,b)=>a.startX-b.startX)
   players.forEach((r,i)=>{
    const first=(side===1?4244:1480)+(4-i)*300
    r.shaft=part('Hockey shaft '+side+':'+i,first,60,(2-i)*151,side*706,840)
    r.handle=part('Hockey grip '+side+':'+i,first+60,180,(2-i)*151,side*840,840)
   })
   rods.push(...players,team[0])
  }
  geometry.setIndex(Array.from(fixed.keys()).filter(i=>fixed[i]))
  const gold=new T.MeshBasicMaterial({color:0xffbf16,side:T.DoubleSide})
  marker=new T.Mesh(new T.RingGeometry(.043,.052,48),gold)
  grip=new T.Mesh(new T.TorusGeometry(.024,.005,8,32),gold)
  grip.rotation.x=pi/2
  cabinet.add(marker,grip)
  rest()
 }
 function rest(){
  marker.visible=grip.visible=false
  puck.mesh.position.set(-.052,.154,.922)
  for(const r of rods){
   r.mesh.position.set(-r.startX*.001,r.startY*.001,.919)
   r.mesh.rotation.z=0
   if(r.handle){r.handle.position.y=r.side*.84;r.handle.rotation.y=0;r.shaft.scale.y=1}
  }
 }
 function near(){
  const t=hockey.table
  if(!t||!puck.mesh||seat||needsPass())return false
  const dx=x-t.x,dz=z-t.z
  return Math.hypot(Math.max(0,Math.abs(dx*t.c+dz*t.s)-t.w),Math.max(0,Math.abs(dz*t.c-dx*t.s)-t.d))<1.2
 }
 function select(i){
  selected=rods[6+i]
  number.textContent='Rod '+(i+1)
 }
 function serve(){
  for(const r of rods)Object.assign(r,{x:r.startX,y:r.startY,swing:0,hit:false})
  select(2)
  selected.y=88
  elapsed=slow=pause=0
  Object.assign(puck,{x:0,y:-50,vx:home+away?Math.random()*110-55:65,vy:212})
  status.textContent='USA in white · First to 3'
 }
 function reset(){
  home=away=0;score.textContent='0 : 0';serve()
 }
 function start(){
  if(!near())return false
  keys.clear();dragging=false
  if(document.pointerLockElement)document.exitPointerLock()
  reset();panel.showModal()
  camera.position.copy(cabinet.localToWorld(new T.Vector3(0,1.35,1.66)))
  camera.lookAt(cabinet.localToWorld(new T.Vector3(0,.41,.92)))
  marker.visible=grip.visible=true
  return true
 }
 panel.querySelector('button').onclick=()=>panel.close()
 panel.onclose=()=>{held.clear();keys.clear();rest()}
 window.addEventListener('blur',()=>held.clear())
 panel.onkeyup=e=>held.delete(e.code)
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='Home'){e.preventDefault();document.querySelector('#hockeyMenu').click();return}
  const code=e.code
  if(!/^(Arrow\w+|Digit[1-5]|Key[WASD]|Space)$/.test(code))return
  e.preventDefault()
  if(e.repeat)return
  held.add(code)
  if(home===3||away===3){if(code==='Space')reset();return}
  const index=rods.indexOf(selected)-6
  if(code==='ArrowLeft'||code==='KeyA')select((index+4)%5)
  if(code==='ArrowRight'||code==='KeyD')select((index+1)%5)
  if(code.startsWith('Digit'))select(Number(code.slice(-1))-1)
  if(code==='Space'&&!selected.swing)selected.swing=.32
 }
 function goal(){
  const usa=puck.y<0
  if(usa)home++;else away++
  score.textContent=home+' : '+away
  status.textContent=(usa?'USA':'USSR')+(home===3||away===3?' wins! Space to play again':' scores!')
  pause=1.35
 }
 function step(dt){
  if(home===3||away===3)return
  if(pause>0){pause-=dt;if(pause<=0)serve();return}
  elapsed+=dt
  const p=puck
  p.x+=p.vx*dt;p.y+=p.vy*dt
  const slide=Number(held.has('ArrowDown')||held.has('KeyS'))-Number(held.has('ArrowUp')||held.has('KeyW'))
  for(const r of rods){
   const old=r.y
   if(r.goalie){
    const target=clamp(p.x+52*sin(elapsed*3+r.side),-65,65)
    r.x+=clamp(target-r.x,-170*dt,170*dt)
   }else if(r===selected&&!demo.active)r.y=clamp(r.y+slide*540*dt,r.min,r.max)
   else if(r.side<0||demo.active){
    r.y=clamp(r.y+clamp(p.y+r.side*55-r.y,-175*dt,175*dt),r.min,r.max)
    if(!r.swing&&Math.hypot(p.x-r.x,p.y-r.y)<74)r.swing=.32
   }
   r.swing=Math.max(0,r.swing-dt)
   const dx=p.x-r.x,dy=p.y-r.y,d=Math.hypot(dx,dy)
   if(r.swing>.14&&!r.hit&&d<108){
    r.hit=true
    p.vy=-r.side*(r.side>0?1040:695)
    const distance=490+r.side*r.y
    p.vx=clamp(-p.x*Math.abs(p.vy)/Math.max(180,distance)+dx,-680,680)
    p.y=r.y-r.side*50
   }else if(d<44){
    const nx=d?dx/d:0,ny=d?dy/d:-r.side
    p.x=r.x+nx*44;p.y=r.y+ny*44
    const speed=nx*p.vx+ny*(p.vy-(r.y-old)/dt)
    if(speed<0){p.vx-=1.85*speed*nx;p.vy-=1.85*speed*ny}
    if(r.goalie){p.vy=-r.side*440;p.vx=dx*10+130}
   }
   if(!r.swing)r.hit=false
  }
  if(Math.abs(p.x)>343){p.x=clamp(p.x,-343,343);p.vx*=-.94}
  if(Math.abs(p.y)>490){
   if(Math.abs(p.x)<76){goal();return}
   p.y=clamp(p.y,-490,490);p.vy*=-.94
  }
  const speed=Math.hypot(p.vx,p.vy)
  const drag=Math.min(1-.17*dt,1120/Math.max(1,speed))
  p.vx*=drag;p.vy*=drag
  slow=speed<115?slow+dt:0
  if(slow>1.2||elapsed>35)serve()
 }
 function update(dt){
  const steps=Math.ceil(dt*180)
  for(let i=0;i<steps;i++)step(dt/steps)
  for(const r of rods){
   r.mesh.position.set(-r.x*.001,r.y*.001,.919)
   r.mesh.rotation.z=r.side*r.swing/.32*2*pi
   if(r.handle){
    const travel=(r.y-r.startY)*.0002
    r.handle.position.y=r.side*.84+travel
    r.shaft.scale.y=1+r.side*travel/.125
    r.handle.rotation.y=r.mesh.rotation.z
   }
  }
  marker.position.set(-selected.x*.001,selected.y*.001,.921)
  grip.position.copy(selected.handle.position);grip.position.y+=.09
  puck.mesh.position.set(-puck.x*.001,puck.y*.001,.922+.045*sin(pi*Math.min(1,elapsed/.24)))
  if(camera.aspect!==cam.aspect){
   camera.aspect=cam.aspect;camera.zoom=Math.min(1,cam.aspect/.92);camera.updateProjectionMatrix()
  }
  renderer.render(scene,camera)
 }
 return {near,start,attach,update,get open(){return panel.open},get finished(){return home===3||away===3}}
})()
