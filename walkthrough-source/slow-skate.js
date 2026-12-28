const slow=(()=>{
 const matches=[['Neil','Michelle'],['Styan','Stephanie'],['Billy','Rhonda'],['Scott','Crissy R']]
 const styles=['Side by side','Face to face']
 const track={radius:6,offset:0,length:2*(straight+6*pi)}
 let pairs=[],mine,manual,elapsed=0
 let online={},offers={}
 const invite=document.createElement('button')
 invite.id='slowInvite';invite.hidden=true
 document.querySelector('#bar').prepend(invite)
 const partner=()=>mine?.names.find(name=>name!==chosen.name)
 const hasMatch=name=>matches.some(names=>names.includes(name)&&names.every(n=>!online[n]||offers[n]))
 const atRamp=()=>Math.hypot(x-rampEnd,z-rampZ)<1.6
 const gate=[21,59.5]
 const pick=items=>items[Math.floor(Math.random()*items.length)]
 function outing(lane,index){
  const used=new Set(racers.map(l=>l.slowBreak))
  const options=['meal','bench','arcade','hockey','restroom','wall'].filter(kind=>!used.has(kind))
  lane.slowBreak=online[lane.actor.profile.name]?'wall':pick(options.length?options:['bench','arcade','wall'])
  if(lane.slowBreak==='bench'){
   rest(lane)
   if(lane.chair)return lane.path.slice(1,-2)
  }
  if(lane.slowBreak==='meal'){
   const table=pick(tables.filter(t=>!t.members.length&&!t.chairs.some(c=>c.reserved||c===seat)))
   if(table){
    const side=Math.floor(Math.random()*2)
    lane.table=table;table.members.push(lane)
    lane.chair=table.chairs[side];lane.chair.reserved=true
    lane.snack=Math.floor(Math.random()*3)
    return table.paths[side].slice(1,-1)
   }
  }
  const duration=10+Math.random()*15
  if(lane.slowBreak==='arcade'||lane.slowBreak==='hockey'){
   const game=lane.slowBreak==='hockey'?[22.67,18.12,'Arcade',23.5,18.6,duration]:pick(games)
   const path=game[0]>20?[hall]:[hall,crossing,aisle,[2,18.12]]
   return [...path,game,...path.reverse()]
  }
  if(lane.slowBreak==='restroom'){
   const girls=['Michelle','Rhonda','Stephanie','Crissy R','Michelle J.'].includes(lane.actor.profile.name)
   const path=girls?[hall,[14.25,23.5],[5.5,12.75]]:[hall,[10,23.5],[6,10.5],[5.5,8]]
   const doorZ=girls?12.5:7.75
   return [...path,[3.12,doorZ,'Restroom',2,doorZ,5],...path.reverse()]
  }
  lane.slowBreak='wall'
  const spot=32+index*2+Math.random()
  return [[20.25,spot,'Watching',R,spot,duration]]
 }
 function watch(lane,index){
  if(lane.slowBreak&&lane.z<59.6&&level(lane.bodyX,lane.bodyZ)<0&&level(lane.x,lane.z)>=0){
   lane.x=lane.routeX=lane.bodyX;lane.z=lane.routeZ=lane.bodyZ
   lane.path=[[R-.65,rampZ],[rampEnd,rampZ],gate,...lane.path.slice(lane.point)]
   lane.point=0;lane.stop=0
  }
  if(lane.point>=0&&lane.point!==lane.path.length-1)return
  if(lane.actor.profile.name===partner()&&manual&&!online[partner()]&&lane.point>=0){
   lane.stop=1;lane.activity='Watching';lane.facing=-pi/2;lane.returning=true
   return
  }
  const previous=lane.slowBreak
  if(lane.table||lane.point>=0)endVisit(lane)
  const entry=lane.path.at(-1)
  const path=outing(lane,index)
  const exit=previous?[]:lane.x<R?[[R-.65,rampZ],[rampEnd,rampZ],gate]:[gate]
  lane.path=[...exit,...path,gate,entry]
  lane.point=0;lane.stop=0;lane.returning=true;lane.fall=0
 }
 function returnFromSide(lane){
  if(!lane.slowBreak)return
  lane.slowBreak=null;lane.returning=false
  recall(lane,0)
 }
 function guideToExit(dt){
  const u=x<R-.65||Math.abs(z-rampZ)>.1?R-.65:rampEnd
  const d=Math.hypot(u-x,rampZ-z)
  if(!d)return
  const f=Math.min(1,dt*3.6/d)
  yaw=Math.atan2(x-u,z-rampZ)
  x+=(u-x)*f;z+=(rampZ-z)*f
  glideX=glideZ=0
 }
 const invitations=new Map()
 function invitation(name){
  if(!invitations.has(name)){
   const map=texture(640,112,g=>{
    g.fillStyle='#ffe8bf';g.beginPath();g.roundRect(4,4,632,84,32);g.fill()
    g.beginPath();g.moveTo(298,86);g.lineTo(320,112);g.lineTo(342,86);g.fill()
    g.fillStyle='#451538';g.font='bold 42px Segoe UI';g.textAlign='center'
    g.fillText(skaterName(name)+', want to skate?',320,60,590)
   })
   const sign=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
   sign.layers.set(1);sign.scale.set(3.2,.56,1)
   invitations.set(name,sign)
  }
  return invitations.get(name)
 }
 function release(pair){
  pair.sign.removeFromParent()
  for(const lane of pair.members){
   lane.paired=false
   const {group}=lane.actor
   delete group.userData.partner
   delete group.userData.activity
   if(lane===manual){group.visible=false;continue}
   // Rejoin the nearest point of the skater's own oval, easing out of the formation.
   let nearest=Infinity
   for(let d=0;d<lane.length;d+=.25){
    const [u,v]=lap(lane,d),gap=Math.hypot(u-lane.x,v-lane.z)
    if(gap<nearest){nearest=gap;lane.distance=d}
   }
   ;[lane.routeX,lane.routeZ]=lap(lane,lane.distance)
   if(lane.demo)lane.rejoin=true
   lane.bodyX=lane.x;lane.bodyZ=lane.z
   lane.activity='Skating'
  }
  pair.members=[]
  pair.time=0
 }
 function leave(){
  if(mine){release(mine);mine.confirmed=false}
  if(manual){keys.clear();glideX=glideZ=0;jamOrbit.reset()}
  manual=null
 }
 function end(){
  leave()
  for(const pair of pairs)release(pair)
  for(const lane of racers)returnFromSide(lane)
  invite.hidden=true
  pairs=[];mine=null;elapsed=0
 }
 function canJoin(){
  return !!mine&&!demo.active&&!needsPass()&&!needsLocker()&&!lockers.active&&!seat&&!pulling&&
   !onDeck(x,z)&&!desk.visible()&&!player.paused
 }
 function nearbyPartner(requireFacing=true){
  if(!canJoin()||djPanel.open)return false
  const other=partner(),pose=online[other]
  const group=racers.find(l=>l.actor.profile.name===other)?.actor.group
  if(!pose&&!group?.visible)return false
  const dx=(pose?pose[0]:group.position.x)-x,dz=(pose?pose[1]:group.position.z)-z
  const distance=Math.hypot(dx,dz)
  if(distance<.05||distance>3)return false
  if(requireFacing&&(-(dx*sin(yaw)+dz*cos(yaw))<distance*.88||Math.abs(pitch)>.95))return false
  for(let i=.15;i<distance-.1;i+=.12){
   if(!clearFloor(x+dx*i/distance,z+dz*i/distance,-.15,true))return false
  }
  return true
 }
 function toggle(){
  if(manual){leave();return true}
  if(!nearbyPartner())return false
  const path=level(x,z)<0?[]:demo.route({x:rampEnd,z:rampZ})
  if(!path){alert('No clear path to the ramp. Move closer and try again.');return true}
  manual={actor:actorFor(chosen),x,z,yaw:yaw+pi,point:-1,path}
  glideX=glideZ=0;keys.clear();detailZoom(1);jamOrbit.reset()
  return true
 }
 invite.onclick=()=>toggle()
 function action(){
  const other=partner()
  if(mine.members.length)return 'Leave Slow Skate'
  if(manual)return 'Cancel invitation'
  const asked=online[other]?offers[other]:mine.names[mine.ask]===other
  return asked?`${skaterName(other)}: “${skaterName(chosen.name)}, want to skate?” · Accept`:`Ask ${skaterName(other)} to skate`
 }
 function showInvite(){
  const targeted=!manual&&nearbyPartner()
  if(mine&&!mine.members.length){
   const nearby=!manual&&!online[partner()]&&nearbyPartner(false)
   if(nearby){
    const lane=racers.find(l=>l.actor.profile.name===partner())
    if(!mine.encounter&&lane.slowBreak&&!lane.stop&&level(lane.x,lane.z)>=0){
     // A short stop gives the player time to turn around without skipping the next destination.
     lane.path.splice(lane.point,0,[lane.x,lane.z])
     lane.stop=5;lane.activity='Greeting';lane.facing=Math.atan2(x-lane.x,z-lane.z)
    }
    if(mine.names[mine.ask]===partner()){
     if(mine.sign.parent!==lane.actor.group)lane.actor.group.add(mine.sign)
     mine.sign.position.y=lane.actor.height+.43
    }
   }else mine.sign.removeFromParent()
   mine.encounter=nearby
  }
  invite.hidden=!manual&&!targeted
  if(invite.hidden)return
  const text=action()
  if(invite.textContent!==text)invite.textContent=text
 }
 function hint(){
  if(pairs.length&&!mine&&(atRamp()||level(x,z)<0))return 'Slow Skate · Couples only · Watch from the side'
  if(!mine)return ''
  if(mine.members.length&&mine.time>=3)return `Slow Skate · ${mine.style} · ${demo.active?'T to take over':'E to leave'}`
  if(!manual&&!demo.skatingLane&&!canJoin())return ''
  const label=skaterName(partner())
  if(manual&&!mine.members.length){
   if(online[partner()]&&!offers[partner()])return `Waiting for ${label} to answer · E to cancel`
   return (manual.path.length?'Heading to the ramp':`Waiting for ${label} at the ramp`)+' · E to cancel'
  }
  if(demo.active||mine.members.length)return `Meeting ${label} · ${demo.active?'Automatic Mode':'E to leave'}`
  if(nearbyPartner())return 'E · '+action()
  if(offers[partner()]||mine.sign.parent)return `${label} wants to skate · Look at ${label} up close and press E`
  return atRamp()?`Couples only · Find ${label} and press E while looking at them`:''
 }
 function approach(dt){
  if(!manual||mine.members.length)return
  if(online[partner()]&&!offers[partner()]){
   if(level(x,z)<0)guideToExit(dt)
  }else if(manual.path.length){
   const point=manual.path[0],dx=point.x-x,dz=point.z-z,d=Math.hypot(dx,dz)
   const f=d?Math.min(1,dt*3.6/d):1
   if(d)yaw=Math.atan2(-dx,-dz)
   x+=dx*f;z+=dz*f
   if(f===1)manual.path.shift()
  }else if(level(x,z)<0)guideToExit(dt)
  manual.x=x;manual.z=z;manual.yaw=yaw+pi
 }
 function begin(){
  pairs=matches.map(([boy,girl],index)=>{
   const names=[boy,girl],ask=Math.random()<.5?0:1
   const style=boy==='Neil'?'Face to face':styles[Math.floor(Math.random()*styles.length)]
   return {names,index,ask,sign:invitation(names[1-ask]),style,members:[],time:0}
  })
  mine=pairs.find(p=>p.names.includes(chosen.name))
 }
 function form(pair){
  const members=pair.names.map(name=>name===chosen.name?manual||demo.skatingLane:racers.find(l=>l.actor.profile.name===name))
  if(!members.every(Boolean))return
  for(const lane of members)if(!online[lane.actor.profile.name])returnFromSide(lane)
  if(pair===mine&&manual?.path.length)return
  if(members.some(l=>!online[l.actor.profile.name]&&(l.offset||l.fall||
    l.point>=0&&l.point<l.path.length-1)))return
  for(const lane of members){
   if(lane===manual||lane.demo)continue
   lane.slowBreak=null
   if(lane.point>=0||lane.table)endVisit(lane)
   lane.point=-1;lane.stop=lane.sitting=0;lane.carrying=false
   if(lane.food)serveSnack(lane)
   const pose=online[lane.actor.profile.name]
   if(pose){
    lane.bodyX=pose[0];lane.bodyZ=pose[1];lane.yaw=pose[2]+pi
   }
  }
  if(pair.shared)pair.style='Face to face'
  if(!pair.shared&&pair.style==='Face to face'&&pair.ask===1)members.reverse()
  pair.members=members
  for(const lane of members){
   const {group,profile}=lane.actor
   if(!lane.demo&&lane!==manual){
    lane.x=lane.bodyX??lane.x;lane.z=lane.bodyZ??lane.z
   }
   lane.paired=true;lane.jam=false;lane.boost=0
   group.userData.partner=pair.names.find(name=>name!==profile.name)
   group.userData.jam=false
  }
 }
 function movePair(pair,dt){
  const side=pair.style==='Side by side'
  const step=Math.max(0,pair.time-3),sway=sin(step*2.2)
  // Online partners share the song clock even with different local preferences.
  const clockTime=pair.shared?player.currentTime:elapsed
  const [cx,cz,heading]=lap(track,(clockTime*2.15*baseSkateSpeed+pair.index*track.length/pairs.length)%track.length)
  const turn=side?T.MathUtils.smoothstep(step,0,1.2):0
  const axis=heading+turn*pi/2,gap=side?.42:.36
  const asking=pair.time>0&&pair.time<3
  let ready=true
  for(const [i,lane] of pair.members.entries()){
   const {actor}=lane,{group,bubble}=actor
   const offset=i?gap:-gap
   const entering=lane.x>=R
   const entryX=Math.abs(lane.z-rampZ)>.1?21.45:R-.65
   const dx=(entering?entryX:cx+offset*sin(axis))-lane.x,dz=(entering?rampZ:cz+offset*cos(axis))-lane.z
   const d=Math.hypot(dx,dz),fraction=d?Math.min(1,dt*4.5/d):1
   if(d>.25)ready=false
   lane.prevX=lane.x;lane.prevZ=lane.z
   lane.x+=dx*fraction;lane.z+=dz*fraction
   const facing=heading+(i?pi*(1-turn):0)
   const angle=d>.25?Math.atan2(dx,dz):facing
   lane.yaw+=Math.atan2(sin(angle-lane.yaw),cos(angle-lane.yaw))*(1-Math.exp(-dt*10))
   lane.pace=dt?d*fraction/dt:0
   lane.activity=pair.time<3?'Meeting':pair.style
   group.userData.activity=lane.activity
   group.position.set(lane.x,level(lane.x,lane.z),lane.z);group.rotation.y=lane.yaw;group.visible=true
   bubble.visible=desk.showNames()&&lane!==manual&&!lane.demo
   bubble.position.y=actor.height;bubble.scale.set(1.3,.57,1)
   const inviting=asking&&actor.profile.name===pair.names[pair.ask]
   if(inviting){
    if(pair.sign.parent!==group)group.add(pair.sign)
    pair.sign.position.y=actor.height+.43
    bubble.visible=false
   }
   const backwards=!side&&i===1
   const phase=T.MathUtils.euclideanModulo((backwards?-1:1)*elapsed*.55,1)
   actor.pose(phase,d>.25?.82:.39,inviting?.65:0,dt,0)
   if(lane===manual||lane.demo){x=lane.x;z=lane.z;yaw=heading+pi}
  }
  if(!asking)pair.sign.removeFromParent()
  if(ready)pair.time+=dt
  if(!ready||step<.35||side&&turn<1)return
  const [a,b]=pair.members
  for(const hand of side?[1]:[-1,1]){
   const across=side?0:hand*.17,forward=side?.12:0
   const target=new T.Vector3(cx+across*cos(heading)+forward*sin(heading),
    -D+(side?.88:1)+.035*sway,cz-across*sin(heading)+forward*cos(heading))
   a.actor.linkHand(hand,target);b.actor.linkHand(-hand,target)
  }
 }
 function update(dt){
  if(!slowSong()){if(pairs.length)end();return}
  if(!pairs.length)begin()
  if(player.paused)dt=0
  elapsed+=dt*skateSpeedScale/baseSkateSpeed
  if(mine){
   const other=partner()
   if(mine.confirmed&&!offers[other])leave()
   if(online[other]&&offers[other]&&manual)mine.confirmed=true
   approach(dt)
  }
  for(const pair of pairs){
   const shared=pair.names.some(n=>online[n])
   const waiting=pair.names.some(n=>online[n]&&offers[n]!=='ready')
   if(pair.members.length&&(waiting||shared!==pair.shared))release(pair)
   pair.shared=shared
   if(waiting)continue
   if(!pair.members.length)form(pair)
   if(pair.members.length)movePair(pair,dt)
  }
  racers.forEach((lane,i)=>{
   if(!lane.paired)watch(lane,i)
  })
  if(!demo.active&&!manual&&level(x,z)<0)guideToExit(dt)
  showInvite()
 }
 function camera(){
  const [a,b]=mine.members
  if(!a)return
  if(Math.hypot(a.x-b.x,a.z-b.z)>2)jamOrbit.camera(x,z)
  else jamOrbit.camera((a.x+b.x)/2,(a.z+b.z)/2)
 }
 function network(players,signals={}){
  online=players;offers=signals
 }
 function signal(){
  if(!mine)return null
  if(manual)return manual.path.length?'asking':'ready'
  if(demo.active&&!needsLocker())return demo.skatingLane?'ready':'asking'
  return null
 }
 return {update,end,leave,toggle,hint,camera,hasMatch,network,signal,get joined(){return !!mine?.members.length||!!manual}}
})()
