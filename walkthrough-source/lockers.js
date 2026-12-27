function addLockerSlot(X,Z,a,mid,width,pitch,color){
 const number=lockerSlots.length+1
 const face=texture(256,352,g=>{
  g.fillStyle=color;g.fillRect(0,0,256,352)
  g.fillStyle='#151e28'
  for(let j=0;j<3;j++)g.fillRect(62,78+j*17,132,7)
  g.fillStyle='#ffe4ad';g.fillRect(87,14,82,40)
  g.fillStyle='#171415';g.textAlign='center';g.font='bold 34px Arial';g.fillText(number,128,46)
  g.fillStyle='#e7d4ad';g.fillRect(175,157,62,104)
  g.fillStyle='#211b15';g.font='bold 27px Arial';g.fillText('25¢',206,191)
  g.fillRect(186,203,40,6);g.fillRect(201,226,10,22)
 })
 const root=new T.Group(),hinge=new T.Group()
 root.name='Locker '+number
 root.position.set(X,mid,Z);root.rotation.y=-a
 const door=new T.Mesh(new T.BoxGeometry(width*.967,pitch-.014,.035),new T.MeshBasicMaterial({map:face}))
 hinge.position.x=-width/2;door.position.x=width/2
 root.add(hinge);hinge.add(door);scene.add(root)
 lockerSlots.push({number,root,hinge,a,width,pitch,x:X-.82*sin(a),z:Z+.82*cos(a)})
}

function gearPart(parent,geometry,color,X,Y,Z){
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color}))
 mesh.position.set(X,Y,Z);parent.add(mesh)
 return mesh
}
function sneaker(){
 const shoe=new T.Group()
 shoe.name='Street shoe'
 const oval=(y,z,w,d,h,color)=>{
  const part=gearPart(shoe,new T.SphereGeometry(1,18,12),color,0,y,z)
  part.scale.set(w,d,h)
 }
 oval(-.043,.027,.067,.143,.027,0xfff4d9)
 oval(-.043,.073,.065,.139,.055,0x284677)
 oval(.008,.132,.061,.077,.102,0x284677)
 for(let i=0;i<4;i++)gearPart(shoe,new T.BoxGeometry(.078,.012,.009),0xfff4d9,0,-.125+i*.018,.117+i*.005)
 return shoe
}
function makeStreetGear(body,data,bones){
 // Split by the exported foot joints, retaining the skater's real wheels, plates and boot colors.
 const geometry=body.geometry,original=geometry.index,joints=geometry.attributes.joints
 const street=[],feet=[[],[]]
 for(let i=0;i<original.count;i+=3){
  const index=original.getX(i),side=data.feet.findIndex(ids=>ids.includes(joints.getX(index)))
  const target=side<0?street:feet[side]
  target.push(index,original.getX(i+1),original.getX(i+2))
 }
 const barefoot=new T.Uint16BufferAttribute(street,1)
 const pair=new T.Group(),shoes=[],socks=[]
 pair.name='Carried skates';body.add(pair)
 const colors=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 for(const [i,indices] of feet.entries()){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',geometry.attributes.position)
  geo.setAttribute('color',geometry.attributes.cloth)
  geo.setIndex(indices)
  const boot=new T.Mesh(geo,colors)
  pair.add(boot)
  const top=new T.Vector3(-.095,0,.42),base=new T.Vector3(data.rest[data.feet[i][0]][0],0,.19)
  const strap=gearPart(pair,new T.CylinderGeometry(.005,.005,top.distanceTo(base),6),0xe4d9bf,0,0,0)
  strap.position.lerpVectors(base,top,.5)
  strap.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),top.sub(base).normalize())
  const shoe=sneaker()
  body.add(shoe);shoes.push(shoe)
  const sock=new T.Group()
  gearPart(sock,new T.CylinderGeometry(.042,.048,.18,16),0xece5d3,0,0,.15).rotation.x=pi/2
  gearPart(sock,new T.SphereGeometry(1,16,10),0xece5d3,0,-.047,.058).scale.set(.052,.119,.055)
  body.add(sock);socks.push(sock)
 }
 function wearSkates(){
  geometry.setIndex(original)
  pair.visible=false
  for(const shoe of shoes)shoe.visible=false
  for(const sock of socks)sock.visible=false
 }
 function dress(carry,stow=0,lace=0){
  geometry.setIndex(barefoot)
  for(const [i,shoe] of shoes.entries()){
   const index=data.feet[i][0],matrix=bones[index]
   shoe.visible=stow<1
   shoe.position.set(data.rest[index][0],0,0).applyMatrix4(matrix)
   shoe.quaternion.setFromRotationMatrix(matrix)
   shoe.scale.setScalar(1-stow)
   socks[i].visible=stow>0
   socks[i].position.copy(shoe.position)
   socks[i].quaternion.copy(shoe.quaternion)
  }
  pair.visible=carry
  pair.position.set(.277,0,.664).applyMatrix4(bones[data.hand])
  pair.position.x+=.095
  pair.position.z-=.42
  pair.position.lerp(new T.Vector3(.36,-.34,0),T.MathUtils.smoothstep(lace,0,.55))
  pair.position.lerp(new T.Vector3(0,-.33,0),T.MathUtils.smoothstep(lace,.55,1))
  for(const strap of pair.children)if(strap.geometry.type==='CylinderGeometry')strap.visible=lace<.4
 }
 wearSkates()
 return {dress,wearSkates}
}

const lockers=(()=>{
 const label=document.querySelector('#gear')
 const coin=new T.Mesh(new T.CylinderGeometry(.038,.038,.007,32),new T.MeshBasicMaterial({color:0xe4e9f1}))
 coin.rotation.x=pi/2;coin.name='Locker quarter'
 const key=new T.Group()
 key.name='Locker key'
 gearPart(key,new T.TorusGeometry(.029,.008,8,24),0xffcd56,0,0,0)
 gearPart(key,new T.BoxGeometry(.015,.085,.012),0xffcd56,0,-.064,0)
 gearPart(key,new T.BoxGeometry(.03,.015,.012),0xffcd56,.011,-.1,0)
 let slot=null,time=0,actor=null,phase=0,lastX,lastZ
 let follow
 const cameraButton=document.createElement('button')
 cameraButton.title='Switch between first-person and follow cameras'
 document.querySelector('#bar').prepend(cameraButton)
 function following(){return follow??needsLocker()}
 function toggleCamera(){
  follow=!following()
  cameraButton.blur()
 }
 cameraButton.onclick=toggleCamera
 let bench,arrive,depart,back
 const nearRental=()=>x>longTop[0]&&x<longTop[0]+1.95&&Math.abs(z-longTop[2])<longTop[5]/2
 function nearest(){
  let best=null,distance=Infinity
  for(const s of lockerSlots){
   const d=Math.hypot(s.x-x,s.z-z)
   if(!s.taken&&d<distance){distance=d;best=s}
  }
  return best
 }
 function nearby(){
  const s=nearest()
  return s&&Math.hypot(s.x-x,s.z-z)<.93?s:null
 }
 function benchFor(s){
  let best
  for(const seat of seats){
   if(!seat.bench||seat.reserved)continue
   for(const facing of [seat.yaw,seat.yaw+pi]){
    const offset=seat.depth/2+.36
    const stand={x:seat.x-offset*sin(facing),z:seat.z-offset*cos(facing)}
    const distance=Math.hypot(s.x-stand.x,s.z-stand.z)
    if((!best||distance<best.distance)&&demo.clear(s,stand))best={...stand,facing,distance,seat}
   }
  }
  return best
 }
 function use(){
  if(!needsLocker()||needsPass()||seat||slot)return false
  if(needsRental()){
   if(!nearRental())return false
   wallet.carrying=true;welcomeUntil=0
   return true
  }
  const s=nearby()
  if(!s||wallet.cents<25)return false
  bench=benchFor(s)
  if(!bench){alert('No clear path to a bench. Try another locker.');return true}
  bench.seat.reserved=true
  const walkTime=Math.max(.55,bench.distance/1.9)
  arrive=1.5+walkTime;depart=arrive+4.7;back=depart+walkTime
  slot=s;time=0
  keys.clear();dragging=false;glideX=glideZ=0;detailZoom(1)
  document.body.classList.add('changing')
  slot.root.add(coin,key)
  x=slot.x;z=slot.z;yaw=-slot.a;pitch=-.15
  return true
 }
 function hint(){
  if(slot)return time<1.5?'Inserting a quarter':time<arrive?'Walking to the bench':
   time<arrive+2.1?'Taking off shoes':time<depart?'Putting on skates':
   time<back?'Returning to locker '+slot.number:time<back+1.5?'Storing shoes in locker '+slot.number:'Pocketing locker key #'+slot.number
  if(!needsLocker()||needsPass()||seat)return ''
  if(needsRental())return nearRental()?'E · Pick up rental skates':'Pick up your skates at Skate Rental, across from the lobby doors'
  const s=nearby()
  if(s)return wallet.cents<25?'You need a quarter for the locker':'E · Locker '+s.number+' · Store shoes and put on skates · 25¢'
  const next=nearest()
  return next?'Walk to the lockers along the east wall · '+Math.ceil(Math.hypot(x-next.x,z-next.z))+' m':'No free lockers'
 }
 function release(){
  if(!actor)return
  actor.streetGear().wearSkates()
  if(!demo.active&&!friends.jamming&&!friends.slow.joined&&!limbo.joined&&actor.profile===desk.skater())actor.group.visible=false
  actor=null
 }
 function update(dt){
  cameraButton.hidden=demo.active||friends.jamming||friends.slow.joined
  const action=following()?'First person · V':'Follow cam · V'
  if(cameraButton.textContent!==action)cameraButton.textContent=action
  const status=!wallet||slot?'':wallet.key?'Key #'+wallet.key:needsRental()?'Street shoes':needsLocker()?'Shoes · Carrying skates':''
  if(label.textContent!==status)label.textContent=status
  const manualFollow=wallet&&following()&&!demo.active&&!friends.jamming&&!friends.slow.joined&&!limbo.joined
  if(actor&&(actor.profile!==desk.skater()||!needsLocker()&&!manualFollow))release()
  if((!needsLocker()&&!manualFollow)||desk.visible())return
  if(!actor){
   actor=friends.actorFor(desk.skater())
   lastX=x;lastZ=z
  }
  const {group,bubble,pose}=actor
  const travel=Math.hypot(x-lastX,z-lastZ)
  lastX=x;lastZ=z
  // Match the other skaters' distance per cycle, including the extra pace from Shift.
  const onFoot=level(x,z)>=0
  phase=(phase+travel/(onFoot?1.46:4.9))%1
  bubble.visible=false
  if(!demo.active||slot){
   group.position.set(x,level(x,z),z);group.rotation.y=yaw+pi
   pose(phase,travel>.0001?1:0,0,dt,0,{walking:onFoot})
  }
  const gear=actor.streetGear()
  if(!slot){
   if(needsLocker())gear.dress(wallet.carrying)
   else gear.wearSkates()
   return
  }
  const previous=time
  time+=dt
  const ease=(a,b)=>T.MathUtils.smoothstep(time,a,b)
  if(previous<.85&&time>=.85){
   wallet.cents-=25
   document.querySelector('#balance').textContent=priceText(wallet.cents)
  }
  const t=time-arrive
  const sitting=ease(arrive,arrive+.8)-ease(depart-.8,depart)
  const lean=ease(arrive+.8,arrive+1.35)-ease(arrive+1.65,arrive+2.1)
   +ease(arrive+2.1,arrive+2.7)-ease(arrive+3.45,arrive+3.9)
  const progress=clamp01((time-1.5)/(arrive-1.5))-clamp01((time-depart)/(back-depart))
  x=T.MathUtils.lerp(slot.x,bench.x,progress);z=T.MathUtils.lerp(slot.z,bench.z,progress)
  changingLight.value.set(x,z,1-house.value)
  const walking=time>1.5&&time<arrive,returning=time>depart&&time<back
  const heading=Math.atan2(slot.x-bench.x,slot.z-bench.z)
  yaw=walking?heading:returning?heading+pi:time>=arrive&&time<=depart?bench.facing:-slot.a
  // The player stays on the clear aisle tile while the model sits back onto the cushion.
  group.position.set(x+.49*sitting*sin(yaw),(.4655-.351*actor.body.scale.x)*sitting,z+.49*sitting*cos(yaw))
  group.rotation.y=yaw+pi
  if(sitting)actor.lace((sitting+lean)*.5)
  else if(walking||returning)pose(phase,1,0,dt,0,{walking})
  else pose(0,0,ease(0,.7)-ease(1.2,1.5)+ease(back,back+.6)-ease(back+1.6,back+2.45),dt,0)
  if(t<3.4)gear.dress(true,ease(arrive+1.25,arrive+1.65),.55*ease(arrive+.6,arrive+1.2)+.45*ease(arrive+2.6,arrive+3.4))
  else gear.wearSkates()
  const lockX=slot.width*.3
  slot.hinge.rotation.y=-1.65*(ease(.88,1.5)-ease(back+1,back+1.5))
  coin.visible=time<.85
  coin.position.set(lockX+.14*(1-ease(0,.8)),-.035,.04+.62*(1-ease(0,.85)))
  key.visible=time>=back+1.5
  key.position.set(lockX+.09*ease(back+1.6,back+2.4),-.07-.34*ease(back+1.7,back+2.45),.05+.73*ease(back+1.6,back+2.45))
  if(t>=1.25&&!slot.shoes){
   slot.shoes=[sneaker(),sneaker()]
   slot.root.add(...slot.shoes)
  }
  slot.shoes?.forEach((shoe,i)=>{
   shoe.rotation.x=-pi/2
   shoe.scale.setScalar(ease(arrive+1.25,arrive+1.65))
   const hand=new T.Vector3(.277,0,.664).applyMatrix4(actor.hand)
   hand.x+=i?.075:-.065;hand.z-=.16
   const resting=new T.Vector3(.43+(i?.07:-.07),-.1,.35)
   resting.lerp(hand,ease(arrive+3.4,arrive+4.15))
   shoe.position.copy(slot.root.worldToLocal(actor.body.localToWorld(resting)))
   shoe.position.lerp(new T.Vector3(i?.067:-.067,-slot.pitch/2+.01,-.23),ease(back,back+.95))
  })
  if(time>=back+2.6){
   bench.seat.reserved=false
   wallet.key=slot.number;wallet.carrying=false
   changingLight.value.z=0
   slot.taken=true;slot.root.remove(coin,key);slot=null
   document.body.classList.remove('changing')
   release()
  }
 }
 function camera(){
  if(!actor)return
  if(slot){
   actor.group.visible=true
   if(time>1.5&&time<back){
    cam.position.set(x-2.15,1.35,z-1.32*cos(bench.facing))
    cam.lookAt(x,.75,z)
   }else{
    cam.position.copy(slot.root.localToWorld(new T.Vector3(1.7,.38,2.05)))
    cam.lookAt(slot.root.localToWorld(new T.Vector3(0,-.37,.49)))
   }
  }else if(!demo.active){
   let d=0
   if(following()&&!seat&&!pulling&&cam.zoom===1&&!nearKim()&&!document.querySelector('dialog[open]')){
    for(let n=.15;n<=2.56;n+=.15){
     if(!clearFloor(x+sin(yaw)*n,z+cos(yaw)*n))break
     d=n
    }
   }
   actor.group.visible=d>1
   if(actor.group.visible){
    cam.position.set(x+sin(yaw)*d,level(x,z)+1.83,z+cos(yaw)*d)
    cam.rotation.set(pitch-.41,yaw,0,'YXZ')
   }
  }
 }
 msg.addEventListener('click',()=>{if(!demo.active)use()})
 return {use,update,hint,camera,toggleCamera,nearest,get active(){return !!slot}}
})()
