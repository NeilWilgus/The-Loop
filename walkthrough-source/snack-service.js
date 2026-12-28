// Use the same Blender skeleton, face shader and walk cycle as the rink skaters.
// The uniform and hair use a private vertex buffer so the original skater is untouched.
function makeAttendant(source,makeSkater,bytes){
 const vertices=bytes(source.vertices).slice(0),v=new Uint8Array(vertices),p=new Float32Array(vertices)
 const palette=new Map([[0x4a1e09,0x36130b],[0xb86a29,0x923405],[0xe31e52,0xffac20],[0x0e214d,0x091431]])
 for(let i=0;i<v.length;i+=36){
  const color=v[i+15]*65536+v[i+16]*256+v[i+17]
  let next=palette.get(color)
  if(color===0xfff0be||v[i+24]===4){
   const j=i/4,x=Math.abs(p[j]),z=p[j+2]
   const bib=p[j+1]<0&&x<.115&&z<1.09
   next=bib||z<.91||z>1.15?0xbc0910:0xffeac1
   v[i+24]=0
  }
  if(next!==undefined)v.set([next>>16,next>>8,next],i+15)
 }
 const actor=makeSkater({name:'April',color:'ffbf58'},{...source,vertices,scale:1.015,tee:null})
 actor.bubble.visible=false
 const badge=new T.Mesh(new T.PlaneGeometry(.105,.043),new T.MeshBasicMaterial({map:texture(256,104,g=>{
  g.fillStyle='#ffcd58';g.beginPath();g.roundRect(0,0,256,104,24);g.fill()
  g.fillStyle='#721a17';g.font='italic bold 82px Georgia';g.textAlign='center';g.fillText('April',128,73,240)
 })}))
 badge.position.set(.048,1.06,.125);actor.group.add(badge);actor.badge=badge
 return actor
}

function createService(friends){
 const actor=friends.makeAttendant(),root=actor.group,gear=actor.streetGear()
 const station=new T.Group()
 station.position.set(snackLine[0],0,snackLine[1]);station.rotation.y=-counterAngle
 scene.add(station);station.add(root)
 const hit={c:cos(counterAngle),s:sin(counterAngle),w:.19,d:.15,radius:.12}
 solid.push(hit)
 function part(parent,shape,color,x,y,z){
  const mesh=new T.Mesh(shape,new T.MeshBasicMaterial({color}))
  mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 function prop(i){
  const item=new T.Group()
  const kind=[1,-1,-1,0,0,0,2][i]
  if(kind>=0){
   const snack=friends.snacks[kind].clone()
   snack.rotation.x=-pi/2
   snack.position.y=kind===1?.016:.077
   item.add(snack)
   if(i===0){
    part(item,new T.BoxGeometry(.207,.005,.156),0xb6a998,0,.004,0)
    for(const s of [-1,1]){
     part(item,new T.BoxGeometry(.21,.012,.004),0xe8ded3,0,.008,s*.078)
     part(item,new T.BoxGeometry(.004,.012,.156),0xe8ded3,s*.103,.008,0)
    }
   }
   if(i===4)item.scale.setScalar(1.23)
   if(i===5){
    snack.children[0].material=new T.MeshBasicMaterial({color:0x2783cd})
    part(item,new T.SphereGeometry(.058,14,8),0x79deff,0,.154,0).scale.y=.64
   }
  }else if(i===1){
   for(const s of [-1,1])part(item,new T.SphereGeometry(1,14,8),0xffbf6a,0,.034,s*.024).scale.set(.099,.033,.027)
   part(item,new T.SphereGeometry(1,14,8),0xb84019,0,.053,0).scale.set(.108,.021,.021)
   const points=Array.from({length:14},(_,j)=>new T.Vector3(-.075+j*.0115,.073,.009*sin(j*2)))
   part(item,new T.TubeGeometry(new T.CatmullRomCurve3(points),32,.003,6),0xffdc23,0,0,0)
  }else{
   part(item,new T.BoxGeometry(.119,.158,.055),0xffad23,0,.08,0)
   for(const y of [.01,.15])part(item,new T.BoxGeometry(.134,.016,.06),0xc92b21,0,y,0)
   part(item,new T.CircleGeometry(.045,20),0xc92b21,0,.08,.029)
   const label=part(item,new T.PlaneGeometry(.1,.042),0xffffff,0,.08,.03)
   label.material.map=texture(200,84,g=>{g.fillStyle='#fff';g.font='italic bold 62px Georgia';g.fillText('Chips',10,62)})
   label.material.transparent=true
  }
  item.visible=false;station.add(item);return item
 }
 const items=snackMenu.map((_,i)=>prop(i))
 const tray=items[0],slice=tray.children[0]
 const blade=part(station,new T.BoxGeometry(.145,.004,.14),0xbdbcbc,0,0,0)
 const grip=part(blade,new T.BoxGeometry(.032,.022,.138),0x472317,0,0,.139)
 blade.visible=false
 const bakeTime=4.6
 // The baking rack pulls straight out with the oven face. All pickup points
 // use the oven's local frame so the skater counter can move in the editor.
 function ovenPoint(x,y,z){
  return station.worldToLocal(servingOven.oven.localToWorld(new T.Vector3(x,y,z)))
 }
 const stand=servingOven&&ovenPoint(0,-.907,0)
 const ovenYaw=stand?pi+Math.atan2(ovenPoint(0,-1,0).x-stand.x,ovenPoint(0,-1,0).z-stand.z):pi
 const bakeStand=stand?[stand.x,stand.z,ovenYaw,1.17]:null
 function resetOven(){
  if(servingOven)servingOven.drawer.position.y=0
  blade.visible=false
  slice.position.set(0,.016,0)
 }
 function bake(t){
  const ease=(a,b)=>T.MathUtils.smoothstep(t,a,b)
  const pull=ease(.42,1.16)-ease(3.62,4.19)
  servingOven.drawer.position.y=-.268*pull
  const carry=ease(2,2.7),lift=ease(1.58,2)-ease(2.7,3.1)
  const out=ease(1.17,1.56)-ease(3.11,3.5)
  const ready=ease(4.16,bakeTime)
  const dest=ovenPoint(.205,-.635,-.015)
  const home=station.worldToLocal(root.localToWorld(new T.Vector3(0,1.174,.285)))
  tray.visible=true
  tray.position.copy(dest).lerp(home,ready)
  tray.rotation.y=angle
  const onRack=ovenPoint(-.108,-.167-.268*pull,.016)
  const level=onRack.lerp(dest.clone().add(new T.Vector3(0,.016,0)),carry)
  level.y+=.197*lift
  slice.position.copy(tray.worldToLocal(station.localToWorld(level.clone())))
  blade.visible=t>=1.16&&t<3.52
  blade.rotation.y=angle-pi
  blade.position.copy(level)
  blade.position.y-=.011
  blade.translateZ(.22*(1-out))
  const handle=ovenPoint(-.113,-.45-.268*pull,.054)
  const hand=station.worldToLocal(grip.getWorldPosition(new T.Vector3()))
  const rest=station.worldToLocal(root.localToWorld(new T.Vector3(.165,1.11,.19)))
  handle.lerp(hand,ease(1.13,1.47)-ease(3.21,3.61))
  rest.lerp(handle,ease(0,.42)-ease(4.18,4.55))
  const left=tray.position.clone().add(new T.Vector3(.086,-.008,0))
  actor.linkHand(-1,station.localToWorld(left))
  actor.linkHand(1,station.localToWorld(rest))
 }
 const stream=part(station,new T.CylinderGeometry(.007,.009,1,8),0x572816,0,0,0)
 stream.visible=false
 const prepTray=prop(0),prepDrink=prop(5),prepCorn=prop(6)
 const rag=part(station,new T.BoxGeometry(.19,.021,.115),0x82d8da,0,0,0)
 rag.visible=false
 // Coordinates along the counter, depth into the staff aisle, facing and working height.
 const oven=[2.89,-.78,pi,1.17],popper=[.82,-.54,0,1.21],soda=[6.01,-.86,pi,1.31],slush=[5.03,-.86,pi,1.27]
 const stations=[oven,oven,[3.64,-.47,0,1.04],soda,soda,slush,popper]
 const jobs=[['wipe',3.28],['prep',oven],['wipe',5.83],['prep',slush],['wipe',2.72],['prep',popper]]
 const queue=[]
 let u=3.28,d=-.53,angle=0,time=0,phase=0,stride=0,job=0,activity='idle',timer=0,active=null,paid=null,customer=null
 const pickup=new T.Vector3()
 let register=2.55,ready=0,owner=null,held=null,watch=null,pan=0,tilt=0
 const smooth=t=>T.MathUtils.smoothstep(t,0,1)
 const delta=a=>Math.atan2(sin(a),cos(a))
 function enter(name){activity=name;timer=0}
 function clear(){
  resetOven()
  for(const item of items)item.visible=false
  held=null;active=null;customer=null;enter('idle')
 }
 function order(counts,done){
  const list=[]
  counts.forEach((n,i)=>{for(let j=0;j<n;j++)list.push(i)})
  paid={list,done,wallet};ready=0
  watch=demo.active?null:{x,z,yaw,pitch}
 }
 // Let the customer watch the pickup, yielding immediately to manual controls.
 function camera(dt){
  if(watch&&(!paid||demo.active||desk.visible()||yaw!==watch.yaw||pitch!==watch.pitch||
    Math.hypot(x-watch.x,z-watch.z)>.08||seat||lockers.active))watch=null
  if((watch||demo.active)&&paid&&active===paid&&activity==='fetch'&&paid.list[0]===0&&timer>0&&
     servingOven&&!renderer.xr.isPresenting&&!headsetMode&&!desk.visible()){
   cam.position.copy(servingOven.oven.localToWorld(new T.Vector3(.81,-1.03,.59)))
   cam.lookAt(servingOven.oven.localToWorld(new T.Vector3(-.035,-.51,.098)))
   return
  }
  if(!watch&&!pan&&!tilt)return
  const dx=hit.x-cam.position.x,dz=hit.z-cam.position.z
  const speed=1-Math.exp(-dt*5)
  pan+=((watch?delta(Math.atan2(-dx,-dz)-yaw):0)-pan)*speed
  tilt+=((watch?Math.atan2(1.265-cam.position.y,Math.hypot(dx,dz))-pitch:0)-tilt)*speed
  if(demo.active||desk.visible()||!inServiceArea()){pan=tilt=0;watch=null;return}
  if(!watch&&Math.abs(pan)+Math.abs(tilt)<.001){pan=tilt=0;return}
  cam.rotation.y+=pan;cam.rotation.x+=tilt
 }
 function request(lane){
  if(customer!==lane&&!queue.includes(lane))queue.push(lane)
 }
 function valid(lane){return lane.activity==='Concessions'&&lane.stop>0&&!lane.carrying&&(!lane.returning||lane.slowBreak==='meal')}
 function choose(){
  if(customer&&!valid(customer))clear()
  if(paid&&paid.wallet!==wallet){paid=null;clear();watch=null}
  if(active)return
  const near=shop.open||inServiceArea()
  if(paid||near){
   if(activity!=='register'&&activity!=='greet'){
    const along=(x-snackLine[0])*cos(counterAngle)+(z-snackLine[1])*sin(counterAngle)
    register=along>3.8?5.43:2.55
    enter('register')
   }
   if(paid)active=paid
   if(active||shop.open||activity!=='greet'||timer<2||!queue.length)return
  }
  while(queue.length){
   const lane=queue.shift()
   if(!valid(lane))continue
   customer=lane;register=2.55
   active={list:[[3,0,6][lane.snack]]};enter('register');return
  }
  if(activity==='idle'||activity==='greet'||activity==='register')enter(jobs[job][0])
 }
 function update(dt){
  counterSpeech.update(dt)
  if(owner!==wallet){owner=wallet;ready=0}
  time+=dt;ready=Math.max(0,ready-dt)
  choose()
  const i=active?.list[0],place=jobs[job][1]
  const wiping=activity==='wipe',prepping=activity==='prep',fetching=activity==='fetch',giving=activity==='give'
  const baking=fetching&&i===0&&bakeStand
  const target=baking?bakeStand:wiping?[place,-.425,0,1.03]:prepping?place:fetching?stations[i]:[register,giving?-.32:-.52,0,1.18]
  const [X,Z,A,H]=target,dx=X-u,dz=Z-d,dist=Math.hypot(dx,dz)
  const step=Math.min(dist,dt*Math.min(1.36,.38+dist*4))
  const walking=dist>.025
  if(walking){
   u+=dx*step/dist;d+=dz*step/dist;phase=(phase+step/1.17)%1
  }
  const heading=dist>.32?Math.atan2(dx,dz):A
  angle+=T.MathUtils.clamp(delta(heading-angle),-dt*6,dt*6)
  const arrived=!walking&&Math.abs(delta(angle-A))<.09
  stride+=((walking?1:0)-stride)*(1-Math.exp(-dt*12))
  if(arrived)timer+=dt
  root.position.set(u,0,d);root.rotation.y=angle
  const release=giving?smooth((timer-.95)/.52):0
  const lean=giving?.155*smooth(timer/.58)*(1-release):0
  actor.body.rotation.x=-pi/2+lean
  actor.pose(phase,stride,0,dt,0,{walking:true})
  gear.dress(false)
  actor.glance(activity==='greet'?.12*sin(time*2):walking?0:.07*sin(time*3))
  const [Xw,Zw]=counterPoint(u,d);hit.x=Xw;hit.z=Zw
  actor.badge.position.z=.125+lean;actor.badge.position.y=1.06-.17*lean;actor.badge.rotation.x=lean;actor.badge.visible=stride<.3
  const arm=(side,a,h,r)=>actor.linkHand(side,root.localToWorld(new T.Vector3(a,h,r)))
  const working=wiping||prepping||fetching
  const duration=baking?bakeTime:wiping?3.3:prepping?2.45:i===3||i===4||i===5?1.45:1.1
  const reach=smooth(timer/.35)*(1-smooth((timer-duration+.35)/.35))
  rag.visible=stream.visible=prepTray.visible=prepDrink.visible=prepCorn.visible=false
  if(baking&&arrived){
   bake(timer)
  }else if(held){
   held.visible=true
   const out=giving?smooth(timer/.58)*(1-release):0
   const forward=.285+.325*out,height=1.16+.045*sin(time*2)-.09*out
   for(const s of [-1,1])arm(s,s*(i===0?.092:i===1?.079:.055),height+(i===0?0:.05),forward)
   held.position.copy(root.localToWorld(new T.Vector3(0,height+.014,forward)))
   station.worldToLocal(held.position);held.rotation.y=angle
   // Hand the item across the counter into the foreground before the next trip.
   if(release&&active===paid&&!demo.active&&inServiceArea()){
    pickup.set(x,1.21,z)
    station.worldToLocal(pickup)
    pickup.x=T.MathUtils.clamp(pickup.x,register-.42,register+.42)
    pickup.z=Math.max(.32,pickup.z-.39)
    held.position.lerp(pickup,release)
    held.position.y+=.085*sin(pi*release)
   }
  }else if(working&&arrived){
   const wave=sin(timer*6),pour=fetching&&[3,4,5].includes(i)||prepping&&place===slush
   const a=wiping?.13+.18*wave:pour?.115:.12+.05*wave
   const low=pour||prepping?1.065:.75
   const h=low+(H-low)*reach+(wiping||pour?0:.046*wave*reach)
   const r=pour||prepping?.26+.18*reach:.09+.35*reach
   arm(1,a,h,r)
   if(wiping&&reach>.8){
    rag.visible=true;rag.position.set(u+a,1.008,d+r)
   }
   if(prepping&&!pour){
    const tray=place===oven?prepTray:prepCorn
    tray.visible=true
    const sign=place===oven?-1:1
    tray.position.set(u+sign*a,h-(sign<0?0:.064),d+sign*r)
    tray.rotation.y=angle
   }
   if(pour){
    const cup=prepping?prepDrink:items[i];cup.visible=true;cup.position.set(u-a,h-.09,d-r)
    stream.visible=reach>.97
    stream.material.color.set(prepping||i===5?0x4699fb:0x572816)
    stream.position.set(u-a,h+.131,d-r)
    stream.scale.y=.105
   }
  }else if(arrived){
   const tap=activity==='register'
   arm(-1,tap?-.343:-.19,tap?1.22+.034*sin(timer*18):.97+.018*sin(time*3),tap?.28:.21)
  }
  if(!arrived)return
  if((wiping||prepping)&&timer>=duration){job=(job+1)%jobs.length;enter('idle')}
  else if(activity==='register'&&timer>.62){
   if(active)ambience.play('till',snackLine[0]+register*cos(counterAngle),snackLine[1]+register*sin(counterAngle))
   enter(active?'fetch':'greet')
  }
  else if(activity==='greet'&&active)enter('register')
  else if(fetching&&timer>=duration){if(baking)resetOven();held=items[i];enter('give')}
  else if(giving&&timer>1.47){
   held.visible=false;held=null;active.list.shift()
   if(active.list.length){enter('fetch');return}
   if(customer)customer.carrying=true
   if(active===paid){paid.done?.();paid=null;ready=2}
   clear()
  }
 }
 return {camera,update,request,order,get busy(){return !!paid},get state(){return activity},
  get message(){
   if(!paid)return ready?'April · Enjoy!   ·   E to order again':''
   const name=snackMenu[paid.list[0]][0]
   return 'April · '+(paid!==active||activity==='register'?'Ringing up your order':activity==='give'&&timer>.1?'Here’s your '+name.toLowerCase():'Preparing '+name.toLowerCase())+(paid.list.length>1?'   ·   '+paid.list.length+' items':'')
  }}
}
