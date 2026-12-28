const demo=(()=>{
 const button=document.createElement('button'),panel=document.querySelector('#hockey')
 button.textContent='Automatic Mode · T'
 button.title='Watch your skater explore and spend their in-game cash at the snack bar'
 button.setAttribute('aria-pressed','false')
 document.querySelector('#bar').prepend(button)
 const food=new T.Group()
 let actor=null,steps=[],path=[],step,elapsed,phase,time,lane,caption,following,onBreak=false
 let gaze=0,interest,lookUntil,lookAgain,entryView=false
 const counter={x:snackView[0],z:snackView[1]}
 function visibleAngle(target){
  const dx=target.x-x,dz=target.z-z,d=Math.hypot(dx,dz)
  if(d<.9||d>14)return
  const delta=Math.atan2(-dx,-dz)-yaw,angle=Math.atan2(sin(delta),cos(delta))
  if(Math.abs(angle)>1.35)return
  for(let t=.12;t<d;t+=.12)if(!clearFloor(x+dx*t/d,z+dz*t/d,-.12,true))return
  return angle
 }
 function lookAround(dt,walking){
  if(step.look){
   const [u,h,v]=step.look,dx=u-x,dz=v-z
   const delta=Math.atan2(-dx,-dz)-yaw
   const focus=T.MathUtils.clamp(Math.atan2(sin(delta),cos(delta)),-1.88,1.88)
   gaze+=(focus-gaze)*(1-Math.exp(-dt*3.7))
   pitch+=(Math.atan2(h-actor.height*.86,Math.hypot(dx,dz))-pitch)*(1-Math.exp(-dt*5))
   // Share a wide look between the shoulders and neck.
   actor.group.rotation.y+=gaze*.44
   actor.glance(gaze*.56,pitch*.7)
   interest=null;lookAgain=time+1
   return
  }
  if(step.forward){interest=null;lookAgain=time+1}
  if(!walking||time>=lookUntil)interest=null
  if(walking&&!interest&&time>=lookAgain){
   const nearby=friends.skaters().filter(g=>g.visible&&Math.hypot(g.position.x-x,g.position.z-z)<9)
   const rink={x:(L+R)/2,z:T.MathUtils.clamp(z-7*cos(yaw),N+5,S-5)}
   const targets=[...nearby.map(g=>g.position),counter,rink]
   interest=targets.find(p=>Math.abs(visibleAngle(p))>.18)
   lookUntil=time+1.6+Math.random()*.8
   lookAgain=interest?lookUntil+1+Math.random():time+.32
  }
  const angle=interest?visibleAngle(interest):undefined
  if(angle===undefined)interest=null
  gaze+=((angle??0)-gaze)*(1-Math.exp(-dt*4.5))
  if(Math.abs(gaze)>.001)actor.glance(gaze)
 }
 const walk=(x,z,label)=>({x,z,label})
 const wait=(label,duration,facing,action)=>({label,duration,facing,action})
 function watchSlowSkate(){
  steps=[]
  if(level(x,z)<0)steps.push(walk(R-.65,rampZ,'Leaving the rink'),walk(rampEnd,rampZ,'Leaving the rink'))
  const bathroom=['Michelle','Rhonda','Stephanie'].includes(actor.profile.name)?12.5:7.75
  const stops=[[20.25,32+Math.random()*24,'Watching Slow Skate',pi/2],
   [22.67,18.12,'Visiting bubble hockey',-2.079],[3.12,bathroom,'Restroom break',-pi/2],
   [7.2,8.35,'Browsing the showcase',0]]
  const [u,v,label,facing]=stops[Math.floor(Math.random()*stops.length)]
  steps.push(walk(u,v,label),wait(label,8+Math.random()*12,facing,'watch'))
 }
 function outing(){
  onBreak=false
  if(slowSong()&&!friends.slow.hasMatch(actor.profile.name))return watchSlowSkate()
  // Find an open edge first, then join the nearest part of the skating line.
  // A wall can block the closest point on the oval from the locker side.
  const approach=level(x,z)<0?null:route(null)
  lane=friends.demoLane(actor,approach?.at(-1)??{x,z})
  if(approach)steps.push({label:'Stepping onto the rink',approach})
  steps.push(walk(lane.x,lane.z,'Rolling onto the rink'),
   {label:'Skating',action:'lap'},walk(R-.5,rampZ,'Leaving the rink'),walk(rampEnd,rampZ,'Leaving the rink'),
   {...walk(21,23.5,'Leaving the rink'),action:'break'})
 }
 function takeBreak(){
  const roll=Math.random()
  const bathroom=['Michelle','Rhonda','Stephanie'].includes(actor.profile.name)?12.5:7.75
  if(roll<.1)steps.push(walk(22.67,18.12,'Heading to the arcade'),wait('Bubble hockey',25,-2.079,'hockey'))
  else if(roll<.4)steps.push(walk(10.92,9.58,'Visiting April'),wait('At the counter',3,places[10][2],'order'))
  else if(roll<.7)steps.push(walk(7,23.5,'Heading to the DJ booth'),walk(2.9,24.03,'Visiting the DJ booth'),wait('At the mixer',6,-2.76,'dj'))
  else if(roll<.85)steps.push(walk(3.12,bathroom,'Restroom break'),wait('Restroom break',4,-pi/2))
  else steps.push(walk(7.2,8.35,'Browsing the showcase'),wait('Checking out the shirts',4,0))
 }
 // A null goal finds the first reachable rink tile. Shorten the grid route to
 // unobstructed sight lines so the character doesn't turn at every tile.
 function clear(a,b){
  const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.09)
  for(let i=1;i<=n;i++)if(!free(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,.015))return false
  return true
 }
 function route(goal){
  const from={x,z}
  if(goal&&clear(from,goal))return [goal]
  const queue=[from],seen=new Set()
  for(let i=0;i<queue.length;i++){
   const p=queue[i]
   if(goal?Math.hypot(p.x-goal.x,p.z-goal.z)<.45&&clear(p,goal):level(p.x,p.z)===-D){
    const result=[goal??p]
    for(let node=p;node.prev;node=node.prev){
     if(!clear(node.prev,result.at(-1)))result.push(node)
    }
    return result.reverse()
   }
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const u=Math.round(p.x*4)+dx,v=Math.round(p.z*4)+dz,key=v*132+u
    if(seen.has(key))continue
    seen.add(key)
    const node={x:u/4,z:v/4,prev:p}
    if(free(node.x,node.z,.015)&&(i!==0||clear(p,node)))queue.push(node)
   }
  }
 }
 function start(){
  document.body.classList.remove('demoControls')
  if(actor||!desk.skater()||desk.visible()||pulling||document.querySelector('dialog[open]'))return
  friends.leaveJam()
  friends.slow.leave()
  if(seat)sit()
  if(onDeck(x,z))visitStage()
  if(document.pointerLockElement)document.exitPointerLock()
  dragging=false;keys.clear();glideX=glideZ=0;detailZoom(1)
  actor=friends.actorFor(desk.skater())
  actor.bubble.visible=false
  document.body.classList.add('demo')
  button.textContent='Free Roam · T';button.setAttribute('aria-pressed','true')
  time=phase=gaze=lookAgain=lookUntil=0;step=null;steps=[];interest=null;onBreak=entryView=false
  const arrival=needsPass()||wallet.buzz!=null
  if(wallet.pass&&ticketDesk&&(x>25||x>22&&z<2.92)){
   wallet.checkIn=true
   showAdmission()
  }
  if(needsPass())steps.push(walk(ticketDesk.X+.68,ticketDesk.Z,'Going to Kim'),
   {...wait('At the ticket window',.95,pi/2),look:[ticketDesk.X-1,1.49,ticketDesk.Z-.256]},
   wait('Handing over the free pass',1,pi/2,'pass'))
  if(needsPass()||wallet.buzz!=null){
   const {x:doorX,z:doorZ}=rentalDoor
   steps.push(wait('Waiting for Kim to buzz you in',0,pi/2,'buzz'),
    walk(doorX,doorZ-.55,'Kim buzzed you in'),walk(doorX,doorZ+1.4,'Entering Skate Rental'))
  }else if(x>25||x>22&&z<3)steps.push(walk(27,10,'Entering the rink'),wait('Opening the doors',1.7,pi/2,'doors'),walk(23.5,10,'Entering the rink'))
  const tour=needsLocker()&&(arrival||wallet.checkIn||needsRental())&&z<9&&x>22
  if(tour){
   const display=needsRental()?[21.32,1.35,7.15]:[22.08,1.09,8.5]
   steps.push(
    {...walk(23.48,6.55,'Looking at the rental shelves'),look:[20.4,1.25,6.8]},
    {...walk(23.25,8.19,'Skate rental'),look:display},
    {...wait(needsRental()?'Picking up rentals':'Checking out the speed skates',2.15,1.8,needsRental()?'rent':'display'),look:display},
    {...walk(23.26,13.92,'Passing Skate Rental'),forward:true},
    {...walk(22.55,17.35,'Looking over at concessions'),look:[10.92,1.65,9.58]},
    {...walk(22.25,21.4,'Checking out the arcade'),look:[24.25,1.34,21.9]},
    {...walk(22.55,24.2,'Heading to the benches'),forward:true})
  }else if(needsRental())steps.push(walk(23.25,8.19,'Skate rental'),wait('Picking up rentals',1.2,pi/2,'rent'))
  if(needsLocker()){
   steps.push({action:'bench',label:'Finding a bench'})
  }
  caption='Starting Automatic Mode'
 }
 function stop(){
  if(!actor)return
  friends.slow.leave()
  jamOrbit.reset()
  actor.group.visible=false;food.removeFromParent()
  document.body.classList.remove('demo','demoControls')
  actor=null;lane=null;keys.clear();pitch=-.08
  button.textContent='Automatic Mode · T';button.setAttribute('aria-pressed','false')
 }
 function fail(){
  console.error('Automatic Mode could not complete',step.label,x,z)
  stop()
  alert('Automatic Mode stopped: could not complete '+step.label+'. You have control.')
 }
 function advance(){
  food.removeFromParent()
  if(!steps.length)outing()
  step=steps.shift();elapsed=0;caption=step.label
  if(step.action==='bench'){
   const choice=lockers.chooseBench()
   if(!choice)return fail()
   steps.unshift({...wait('Changing into skates',0,choice.bench.facing,'locker'),choice})
   step={...walk(choice.bench.x,choice.bench.z,'Walking to the bench'),forward:true}
   caption=step.label
  }
  path=step.approach??(step.x===undefined?[]:route(step))
  if(!path)return fail()
  if(step.action==='hockey'){
   actor.group.visible=false
   if(!hockey.start())fail()
  }
  if(step.action==='pass'&&!givePass())fail()
  if((step.action==='rent'||step.action==='locker')&&!lockers.use(step.choice))fail()
 }
 function order(){
  if(!inServiceArea())return fail()
  const options=[0,1,2].filter(i=>snackMenu[i][1]<=wallet.cents)
  if(!options.length){caption='Out of cash · Just saying hi to April';return}
  const item=options[Math.floor(Math.random()*options.length)]
  const visit=step
  if(!buySnacks(snackMenu.map((_,i)=>Number(i===item)),()=>{
   if(step!==visit||!actor)return
   step.duration=elapsed+5
   actor.body.add(food)
   caption='Eating '+snackMenu[item][0].toLowerCase()+' · '+priceText(wallet.cents)+' left'
  }))return
  step.duration=Infinity
  caption='Waiting for '+snackMenu[item][0].toLowerCase()
  food.clear()
  if(item===0)food.add(friends.snacks[1].clone())
  else{
   const bite=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:item===1?0xc66737:0xffcb59}))
   bite.scale.set(...(item===1?[.032,.096,.03]:[.032,.035,.006]))
   food.add(bite)
  }
 }
 function recall(){
  if(!onBreak)return
  if(panel.open)panel.close()
  food.removeFromParent()
  steps=[];step=null;onBreak=false
 }
 function update(dt){
  if(lane?.paired)return
  if(lane?.rejoin){
   steps.unshift(walk(lane.routeX,lane.routeZ,'Rejoining the rink'),step)
   lane.rejoin=false;step=null
  }
  if(rinkEvent())recall()
  if(slowSong()&&!friends.slow.hasMatch(actor.profile.name)&&(step?.action==='lap'||steps.some(s=>s.action==='lap'))){
   watchSlowSkate()
   step=null
  }
  if(!step)advance()
  if(!actor)return
  if(step.action==='locker'){
   if(!lockers.active)step=null
   return
  }
  time+=dt
  const before=elapsed
  elapsed+=dt
  let heading=step.facing,speed=0,reach=0,bite=0,done=false
  if(step.action==='hockey'){
   if(!panel.open)return stop()
   if(hockey.finished)step.duration=Math.min(step.duration,elapsed+1.5)
   if(elapsed>=step.duration){panel.close();step=null}
   return
  }
  if(step.action==='lap'){
   friends.move(lane,dt)
   x=lane.x;z=lane.z;heading=lane.yaw+pi
   caption=lane.fall?'Getting back up':lane.jam?'Jam skating':speedCourse.visible?'Speed skating':'Skating · Lap '+Math.min(2,lane.laps+1)
   done=!rinkEvent()&&!lane.fall&&lane.laps>=2&&lane.distance<lane.length/2
   if(done)onBreak=true
  }else if(path.length){
   const p=path[0],dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)
   speed=level(x,z)<0?3.65*skateSpeedScale:1.82
   const fraction=d?Math.min(1,speed*dt/d):1
   if(d)heading=Math.atan2(-dx,-dz)
   if(!free(x+dx*fraction,z+dz*fraction))return fail()
   x+=dx*fraction;z+=dz*fraction
   if(fraction===1)path.shift()
   done=!path.length
  }else{
   if(step.action==='doors'&&before<.45&&elapsed>=.45&&!openDoubleDoors())return fail()
   if(step.action==='dj'&&before<2&&elapsed>=2)guestPick(actor.profile.name)
   if(step.action==='order'&&before<1.5&&elapsed>=1.5)order()
   if(!actor)return
   if(food.parent){
    bite=.72+.28*cos((elapsed-2.5)*pi)
   }else if(step.action==='dj'||step.action==='order'||step.action==='pass')reach=.73+.23*sin(elapsed*3)
   done=step.action==='buzz'?wallet.buzz===0&&rentalDoor.travel===1:elapsed>=step.duration
   if(step.action==='watch'&&(!slowSong()||friends.slow.hasMatch(actor.profile.name)))done=true
  }
  if(heading!==undefined){
   const turn=Math.atan2(sin(heading-yaw),cos(heading-yaw))*(1-Math.exp(-dt*7))
   yaw+=turn
   // Keep the view steady as the shoulders catch up with a glance.
   if(entryView&&(step.look||step.forward))gaze-=turn
  }
  if(!step.look)pitch+=((step.action==='dj'?-.43:step.label.includes('shirts')?.3:-.12)-pitch)*(1-Math.exp(-dt*5))
  const skating=step.action==='lap'
  if(!skating){
   const walking=level(x,z)>=0
   phase=(phase+dt*speed/(walking?1.46:4.9))%1
   actor.pose(phase,speed?1:0,reach,dt,0,{walking,bite})
   if(food.parent)food.position.set(.277,0,.624).applyMatrix4(actor.hand)
  }
  actor.group.position.set(x,level(x,z),z)
  actor.group.rotation.y=skating?lane.yaw:yaw+pi
  if(step.action==='pass'){
   const palm=new T.Vector3(ticketDesk.X+.43-.29*T.MathUtils.smoothstep(elapsed,0,.61),1.09,ticketDesk.Z)
   actor.linkHand(-1,palm)
  }
  lookAround(dt,speed>0&&level(x,z)>=0)
  entryView=!!(step.look||step.forward)
  following=!entryView&&(!!food.parent||time%18<10)
  if(done){
   if(skating)jamOrbit.reset()
   if(step.action==='break')takeBreak()
   step=null
  }
 }
 function jamView(){return !!(actor&&following&&step?.action==='lap'&&lane.jam&&!limbo.joined)}
 function camera(){
  if(jamView()){
   actor.group.visible=true
   jamOrbit.camera()
   return
  }
  let distance=0
  const angle=food.parent?yaw-1.38:yaw+gaze*.46
  if(following){
   for(let d=.15;d<=(food.parent?1.8:2.8);d+=.15){
    if(!clearFloor(x+sin(angle)*d,z+cos(angle)*d))break
    distance=d
   }
  }
  actor.group.visible=distance>1
  if(actor.group.visible){
   cam.position.set(x+sin(angle)*distance,level(x,z)+(food.parent?1.55:1.97),z+cos(angle)*distance)
   cam.rotation.set(-Math.atan2(food.parent?.38:.92,distance),angle,0,'YXZ')
  }else{
   cam.position.y=level(x,z)+actor.height*.86-(step?.action==='lap'?.14*lane.boost+.65*(lane.fall||0):0)
   cam.rotation.y=yaw+gaze
   if(entryView)cam.rotation.x=pitch
  }
 }
 button.onclick=()=>{button.blur();if(actor)stop();else start()}
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||desk.visible())return
  if(actor&&e.code==='Escape'){
   e.preventDefault();e.stopImmediatePropagation()
   if(e.repeat)return
   if(!document.body.classList.contains('demoControls')){
    document.body.classList.add('demoControls')
    return
   }
   if(panel.open)panel.close()
   if(limbo.joined)limbo.key(e)
   stop()
   return
  }
  if(limbo.joined||lockers.active)return
  if(e.code==='KeyT'){
   if(!e.repeat)button.click()
   e.stopPropagation()
  }else if(actor&&/^(Key[WASDFERC]|Arrow|Digit|Space)/.test(e.code)){
   stop()
  }
 },true)
 document.addEventListener('mousedown',e=>{
  if(e.target===view&&jamView()&&e.button===0)return
  if(actor&&!limbo.joined&&!lockers.active&&(e.target===view||e.target.closest('[data-room],#look,#pass,#msg')))stop()
 },true)
 return {start,stop,update,camera,recall,clear,route,get skatingLane(){return actor&&step?.action==='lap'?lane:null},get jamView(){return jamView()},get active(){return !!actor},get caption(){return caption+' · Esc for Free Roam'}}
})()
