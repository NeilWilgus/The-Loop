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
 const pair=new T.Group(),shoes=[],socks=[],boots=[]
 pair.name='Carried skates';body.add(pair)
 const colors=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 for(const [i,indices] of feet.entries()){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',geometry.attributes.position)
  geo.setAttribute('color',geometry.attributes.cloth)
  geo.setIndex(indices)
  const boot=new T.Mesh(geo,colors)
  pair.add(boot);boots.push(boot)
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
 function dress(carry){
  geometry.setIndex(barefoot)
  for(const [i,shoe] of shoes.entries()){
   const index=data.feet[i][0],matrix=bones[index]
   shoe.visible=true
   shoe.position.set(data.rest[index][0],0,0).applyMatrix4(matrix)
   shoe.quaternion.setFromRotationMatrix(matrix)
   socks[i].visible=false
   socks[i].position.copy(shoe.position)
   socks[i].quaternion.copy(shoe.quaternion)
   boots[i].position.set(0,0,0)
  }
  pair.visible=carry
  pair.position.set(.277,0,.664).applyMatrix4(bones[data.hand])
  pair.position.x+=.095
  pair.position.z-=.42
  for(const strap of pair.children)strap.visible=true
 }
 function changeFeet(actor,t,ground){
  dress(true)
  const ease=(a,b)=>T.MathUtils.smoothstep(t,a,b)
  const down=ease(.4,1.25)
  pair.position.multiplyScalar(1-down)
  for(const strap of pair.children)if(!boots.includes(strap))strap.visible=down<.55
  for(const [i,shoe] of shoes.entries()){
   const center=data.rest[data.feet[i][0]][0],side=Math.sign(center)
   const remove=1.45+i*1.25,fit=4+i*2
   const off=ease(remove,remove+.8),on=ease(fit,fit+.85)
   const foot=socks[i].position
   socks[i].visible=off>.08&&on<.89
   shoe.position.lerp(new T.Vector3(side*.37,-.18,ground),off)
   shoe.position.y-=.14*sin(pi*off)
   shoe.position.z+=.095*sin(pi*off)
   shoe.quaternion.slerp(new T.Quaternion(),off)
   const boot=boots[i].position
   boot.set(side*.35-center,-.58,ground).multiplyScalar(down)
   boot.lerp(foot,on);boot.x-=center*on
   boot.z+=.13*sin(pi*on)
   // Follow the heel out, guide the boot on, then cinch the laces twice.
   const pull=ease(remove-.32,remove)-ease(remove+.74,remove+1)
   const reach=ease(fit-.38,fit)-ease(fit+1.59,fit+1.91)
   if(!pull&&!reach)continue
   const tension=sin(pi*2*ease(fit+.85,fit+1.64))**2
   for(const hand of [-1,1]){
    const palm=new T.Vector3(hand*.277,0,.665).applyMatrix4(bones[hand<0?6:9])
    const goal=pull?shoe.position.clone():boot.clone()
    if(!pull)goal.x+=center
    goal.x+=hand*(.045+.09*tension)
    goal.y-=.04
    goal.z+=pull?.105:.17+.105*tension
    actor.linkHand(hand,body.localToWorld(palm.lerp(goal,pull||reach)))
   }
  }
 }
 wearSkates()
 return {dress,wearSkates,changeFeet}
}

function rentalOwner(){
 const mesh=staffMesh(0,0,0)
 const {oval,cord,finish,skin,polo,denim}=mesh
 const grey='#424047'
 oval(denim,0,.87,0,.22,.19,.15)
 staffPolo(mesh,.12)
 oval(skin,0,1.48,0,.09,.14,.09)
 oval(grey,0,1.655,-.024,.128,.188,.145)
 oval(skin,0,1.625,.03,.118,.175,.149)
 oval('#56535a',0,1.499,.073,.079,.053,.092)
 oval(skin,0,1.626,.179,.022,.032,.021)
 for(const s of [-1,1]){
  oval(denim,s*.105,.43,0,.096,.46,.12)
  oval(skin,s*.116,1.62,.016,.021,.04,.026)
  oval('#716e72',s*.107,1.693,.04,.019,.073,.054)
  oval('#fff6e7',s*.044,1.659,.162,.019,.014,.01)
  oval('#302526',s*.044,1.659,.17,.009,.011,.006)
  cord(grey,.006,[s*.023,1.69,.166],[s*.045,1.696,.155],[s*.072,1.685,.135])
  cord('#625e60',.008,[-s*.004,1.583,.175],[s*.025,1.58,.17],[s*.048,1.562,.156])
  cord('#56535a',.01,[s*.106,1.62,.09],[s*.087,1.554,.113],[s*.057,1.51,.132],[0,1.49,.15])
 }
 cord('#662f28',.004,[-.035,1.556,.163],[0,1.55,.17],[.035,1.556,.163])
 const jim=finish('Jim C • Owner')
 jim.position.set(longTop[0]-.68,0,longTop[2]-1.04);jim.rotation.y=pi/2
 poloLogos.push(embroiderPolo(jim,'Jim C',0,1.31,0,0))
 const pair=new T.Group()
 pair.name='Jim C • rentals';jim.add(pair)
 const arms=[]
 for(const s of [-1,1]){
  for(const rack of rentalStock){
   const boot=new T.Mesh(rack.geometry,rack.material)
   boot.rotation.order='YXZ';boot.rotation.set(-pi/2,-pi/2,0)
   boot.position.x=s*.083;pair.add(boot)
  }
  oval(polo,0,-.104,0,.09,.179,.094)
  oval(skin,0,-.265,.067,.064,.078,.118)
  oval(skin,0,-.266,.21,.051,.061,.166)
  oval(skin,0,-.265,.356,.058,.05,.077)
  const arm=finish('Jim C • arm')
  arm.position.set(s*.201,1.352,0);jim.add(arm);arms.push(arm)
 }
 let reach=0,delivery=0
 function update(dt,waiting){
  delivery=Math.max(0,delivery-dt)
  reach+=((waiting||delivery?1:0)-reach)*(1-Math.exp(-dt*6))
  for(const arm of arms)arm.rotation.x=-reach*.4+.5*(1-reach)
  pair.position.set(0,1.02+.07*reach,.39+.21*reach)
  pair.visible=waiting||delivery>0
 }
 update(0,false)
 return {update,handOver(){delivery=.65},get delivering(){return delivery>0}}
}
const lockers=(()=>{
 const jim=rentalOwner()
 const label=document.querySelector('#gear')
 const coin=new T.Mesh(new T.CylinderGeometry(.038,.038,.007,32),new T.MeshBasicMaterial({color:0xe4e9f1}))
 coin.rotation.x=pi/2;coin.name='Locker quarter'
 const key=new T.Group()
 key.name='Locker key'
 gearPart(key,new T.TorusGeometry(.029,.008,8,24),0xffcd56,0,0,0)
 gearPart(key,new T.BoxGeometry(.015,.085,.012),0xffcd56,0,-.064,0)
 gearPart(key,new T.BoxGeometry(.03,.015,.012),0xffcd56,.011,-.1,0)
 let slot=null,time=0,actor=null,phase=0,lastX,lastZ
 let follow,bodyYaw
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
 function chooseBench(){
  let choice,shortest=Infinity
  for(const s of lockerSlots){
   if(s.taken)continue
   const b=benchFor(s)
   if(!b)continue
   const distance=Math.hypot(x-b.x,z-b.z)+b.distance
   if(distance<shortest){choice={slot:s,bench:b};shortest=distance}
  }
  return choice
 }
 function use(choice){
  if(!needsLocker()||needsPass()||seat||slot)return false
  if(needsRental()){
   if(!nearRental())return false
   jim.handOver()
   wallet.carrying=true;welcomeUntil=0
   return true
  }
  const s=choice?.slot??nearby()
  if(!s||s.taken||wallet.cents<25)return false
  bench=choice?.bench??benchFor(s)
  if(!bench){alert('No clear path to a bench. Try another locker.');return true}
  bench.seat.reserved=true
  const walkTime=Math.max(.55,bench.distance/1.9)
  arrive=choice?0:walkTime;depart=arrive+10;back=depart+walkTime
  slot=s;time=0
  keys.clear();dragging=false;glideX=glideZ=0;detailZoom(1)
  document.body.classList.add('changing')
  slot.root.add(coin,key)
  if(!choice){x=slot.x;z=slot.z;yaw=-slot.a}
  pitch=-.15
  return true
 }
 function hint(){
  if(slot)return time<arrive?'Walking to the bench':time<arrive+1.2?'Sitting down':
   time<arrive+3.7?'Taking off shoes':time<arrive+8?'Putting on skates':time<depart?'Picking up shoes':
   time<back?'Returning to locker '+slot.number:time<back+.85?'Inserting a quarter':
   time<back+2.5?'Storing shoes in locker '+slot.number:'Pocketing locker key #'+slot.number
  if(!needsLocker()||needsPass()||seat)return ''
  if(needsRental())return nearRental()?'E · Get rental skates from Jim C':'Pick up your skates from Jim C at Skate Rental, across from the lobby doors'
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
  bodyYaw=undefined
 }
 function update(dt){
  jim.update(dt,needsRental()&&!needsPass()&&nearRental())
  cameraButton.hidden=demo.active||friends.jamming||friends.slow.joined
  const action=following()?'First person · V':'Follow cam · V'
  if(cameraButton.textContent!==action)cameraButton.textContent=action
  const status=!wallet||slot?'':wallet.key?'Key #'+wallet.key:needsRental()?'Street shoes':needsLocker()?'Shoes · Carrying skates':''
  if(label.textContent!==status)label.textContent=status
  // The mirror needs the same dressed, animated player even in first person.
  const inRoom=restrooms.inside(x,z)
  const manualFollow=wallet&&(following()||inRoom)&&!demo.active&&!friends.jamming&&!friends.slow.joined&&!limbo.joined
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
   const motion=!slot&&!onFoot&&!tricks.active&&level(x,z)===-D?skating.state:null
   actor.skatePose(motion?.phase??phase,travel>.0001?1:0,dt,onFoot,glideX*dt,glideZ*dt,0,motion)
   if(inRoom&&!following()){
    // Let the head lead the shoulders. Use the shortest angle across the yaw wrap.
    const delta=yaw-(bodyYaw??yaw)
    const glance=T.MathUtils.clamp(Math.atan2(sin(delta),cos(delta)),-.78,.78)*Math.exp(-dt*(travel>.0001?9:2.8))
    bodyYaw=yaw-glance
    group.rotation.y=bodyYaw+pi
    actor.glance(glance,T.MathUtils.clamp(pitch,-.48,.42))
   }else bodyYaw=undefined
  }
  const gear=actor.streetGear()
  if(!slot){
   if(needsLocker())gear.dress(wallet.carrying&&!jim.delivering)
   else gear.wearSkates()
   return
  }
  const previous=time
  time+=dt
  const ease=(a,b)=>T.MathUtils.smoothstep(time,a,b)
  if(previous<back+.85&&time>=back+.85){
   ambience.play('unlock',slot.x,slot.z)
   wallet.cents-=25
   document.querySelector('#balance').textContent=priceText(wallet.cents)
  }
  const t=time-arrive
  const sitting=ease(arrive+.32,arrive+1.15)-ease(depart-.92,depart)
  const pulse=(a,b,c,d)=>ease(arrive+a,arrive+b)-ease(arrive+c,arrive+d)
  const lean=pulse(1.15,1.43,2.16,2.49)+pulse(2.49,2.7,3.43,3.77)
   +pulse(3.77,4.04,5.62,5.92)+pulse(5.92,6.06,7.62,7.99)+pulse(7.99,8.34,8.85,9.08)
  const progress=(arrive?clamp01(time/arrive):1)-clamp01((time-depart)/(back-depart))
  x=T.MathUtils.lerp(slot.x,bench.x,progress);z=T.MathUtils.lerp(slot.z,bench.z,progress)
  changingLight.value.set(x,z,1-house.value)
  const walking=time<arrive,returning=time>depart&&time<back
  const heading=Math.atan2(slot.x-bench.x,slot.z-bench.z)
  const face=walking?heading:returning?heading+pi:time<depart?bench.facing:-slot.a
  yaw+=Math.atan2(sin(face-yaw),cos(face-yaw))*(1-Math.exp(-dt*10))
  const scale=actor.body.scale.x
  const at=(a,b)=>ease(back+a,back+b)
  const offset=.49*sitting-.42*(at(0,.45)-at(3.05,3.7))
  group.position.set(x+offset*sin(yaw),(.4655-.351*scale)*sitting,z+offset*cos(yaw))
  group.rotation.y=yaw+pi
  if(sitting){
   const lifts=[0,1].map(i=>.46*pulse(1.2+i*1.25,1.6+i*1.25,1.91+i*1.25,2.37+i*1.25)
    +.42*pulse(3.8+i*2,4.34+i*2,5.52+i*2,5.94+i*2))
   actor.lace((sitting+lean)*.5,lifts)
  }else if(walking||returning)pose(phase,1,0,dt,0,{walking})
  else pose(0,0,ease(back,back+.6)-ease(back+2.8,back+3.6),dt,0)
  const ground=-group.position.y/scale
  if(t<8)gear.changeFeet(actor,t,ground)
  else gear.wearSkates()
  const lockX=slot.width*.3
  slot.hinge.rotation.y=-1.65*(at(.88,1.45)-at(2.16,2.65))
  if(previous<back+2.61&&time>=back+2.61)ambience.play('latch',slot.x,slot.z)
  coin.visible=time>=back&&time<back+.85
  coin.position.set(lockX+.14*(1-at(.15,.8)),-.035,.04+.62*(1-at(.15,.85)))
  key.visible=time>=back+2.65
  const draw=at(2.82,3.34),pocket=at(3.27,3.97)
  key.position.set(lockX+.17*draw-.085*pocket,-.07+.06*draw-.48*pocket,.05+.29*draw+.46*pocket)
  key.rotation.y=.85*draw
  key.rotation.z=.32*sin(pi*draw)-.24*sin(pi*pocket)
  if(time>=back){
   const target=coin.visible?coin.position:key.position
   const handle=new T.Vector3(lockX+slot.width/2,0,.055)
   const door=slot.hinge.localToWorld(handle)
   const prop=slot.root.localToWorld(target.clone())
   if(key.visible)prop.y+=.045
   actor.linkHand(-1,door.lerp(prop,1-at(.85,.98)+at(2.55,2.65)))
   const push=at(.88,1.49)-at(2.04,2.48)
   const palm=new T.Vector3(.277,0,.664).applyMatrix4(actor.hand)
   actor.linkHand(1,actor.body.localToWorld(palm).lerp(slot.root.localToWorld(new T.Vector3(0,.01,.04)),push))
  }
  if(t>=8&&!slot.shoes){
   slot.shoes=[sneaker(),sneaker()]
   slot.root.add(...slot.shoes)
  }
  slot.shoes?.forEach((shoe,i)=>{
   const side=i?1:-1
   const gather=ease(arrive+8.35,arrive+9.07),store=at(1.45,2.1)
   const grip=new T.Vector3(side*.37,-.18,ground)
   const hand=new T.Vector3(.277,0,.664).applyMatrix4(actor.hand)
   hand.x+=side*.068;hand.z-=.145
   grip.lerp(hand,gather);grip.z+=.1*sin(pi*gather)
   if(t<9.07){
    const palm=new T.Vector3(side*.277,0,.664).applyMatrix4(actor.hand)
    const target=grip.clone();target.z+=.13
    actor.linkHand(side,actor.body.localToWorld(palm.lerp(target,pulse(8,8.35,8.8,9.07))))
   }
   shoe.position.copy(slot.root.worldToLocal(actor.body.localToWorld(grip)))
   shoe.position.lerp(new T.Vector3(side*.067,-slot.pitch/2+.01,-.23),store)
   shoe.scale.setScalar(scale)
   shoe.quaternion.copy(slot.root.getWorldQuaternion(new T.Quaternion()).invert())
    .multiply(actor.body.getWorldQuaternion(new T.Quaternion()))
    .slerp(new T.Quaternion().setFromEuler(new T.Euler(-pi/2,pi,0,'YXZ')),store)
  })
  if(time>=back+4){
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
   if(time<back){
    const f=bench.facing
    const close=T.MathUtils.smoothstep(time-arrive,.25,1.5)-T.MathUtils.smoothstep(time-depart,-1.45,-.2)
    const d=1.85-.77*close
    const side=.76-1.62*T.MathUtils.smoothstep(time-depart,-1.4,0)
    cam.position.set(x-d*sin(f)+side*cos(f),1.45-.74*close,z-d*cos(f)-side*sin(f))
    cam.lookAt(x+.22*sin(f),.86-.37*close,z+.22*cos(f))
   }else{
    cam.position.copy(slot.root.localToWorld(new T.Vector3(.88,.28,.92)))
    cam.lookAt(slot.root.localToWorld(new T.Vector3(0,-.03,.24)))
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
    // Look over the skater's shoulder at Kim while crossing the lobby threshold.
    const entry=(1-T.MathUtils.smoothstep(Math.hypot(x-ticketEntry[0],z-ticketEntry[1]),.25,1.3))*
     T.MathUtils.smoothstep(cos(yaw-ticketEntry[2]),.65,.98)
    cam.position.set(x+sin(yaw)*d,level(x,z)+1.83+.49*entry,z+cos(yaw)*d)
    cam.rotation.set(pitch-.41+.09*entry,yaw,0,'YXZ')
   }
  }
 }
 msg.addEventListener('click',()=>{if(!demo.active)use()})
 return {use,update,hint,camera,toggleCamera,nearest,chooseBench,get active(){return !!slot}}
})()
