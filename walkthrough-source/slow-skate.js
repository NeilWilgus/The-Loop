const slow=(()=>{
 const matches=[['Neil','Michelle'],['Styan','Stephanie'],['Billy','Rhonda'],['Scott','Crissy Riley']]
 const styles=['Side by side','Face to face']
 const track={radius:6,offset:0,length:2*(straight+6*pi)}
 let pairs=[],mine,manual,elapsed=0
 const hasMatch=name=>matches.some(names=>names.includes(name))
 const atRamp=()=>Math.hypot(x-rampEnd,z-rampZ)<1.6
 function watch(lane,index){
  if(lane.watching||lane.point>=0&&lane.point!==lane.path.length-1)return
  if(lane.table||lane.point>=0)endVisit(lane)
  const spot=32+index*2
  lane.path=[[R-.65,rampZ],route[0],[21.45,spot,'Watching',R,spot,1],route[0],lane.path.at(-1)]
  lane.point=level(lane.x,lane.z)===-D?0:1
  lane.stop=0;lane.returning=lane.watching=true
  lane.fall=0
 }
 function returnFromSide(lane){
  if(!lane.watching)return
  lane.watching=false;lane.stop=0
  lane.point=lane.point<2?4:3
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
    g.fillText(name.split(' ')[0]+', want to skate?',320,60,590)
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
  pair.members=[];pair.approaching=false
  pair.time=0
 }
 function leave(){
  if(mine)release(mine)
  if(manual){keys.clear();glideX=glideZ=0;jamOrbit.reset()}
  manual=null
 }
 function end(){
  leave()
  for(const pair of pairs)release(pair)
  for(const lane of racers)returnFromSide(lane)
  pairs=[];mine=null;elapsed=0
 }
 function canJoin(){
  return !!mine&&!demo.active&&!needsLocker()&&!seat&&(level(x,z)<0||atRamp())&&!desk.visible()&&!player.paused
 }
 function toggle(){
  if(manual){leave();return true}
  if(!canJoin())return false
  manual={actor:actorFor(chosen),x,z,yaw:yaw+pi,point:-1}
  glideX=glideZ=0;keys.clear();detailZoom(1);jamOrbit.reset()
  return true
 }
 function hint(){
  if(pairs.length&&!mine&&(atRamp()||level(x,z)<0))return 'Slow Skate · Couples only · Watch from the side'
  if(!mine)return ''
  if(mine.members.length&&mine.time>=3)return `Slow Skate · ${mine.style} · ${demo.active?'T to take over':'E to leave'}`
  if(!manual&&!demo.skatingLane&&!canJoin())return ''
  const ask=mine.names[mine.ask],other=mine.names[1-mine.ask]
  if(manual&&!mine.members.length)return `Waiting for ${mine.names.find(name=>name!==chosen.name)} to reach the rink · E to cancel`
  return `${ask}: “${other.split(' ')[0]}, want to skate?” · ${demo.active?'Automatic Mode':manual?'E to leave':ask===chosen.name?'E to ask':'E to join'}`
 }
 function begin(){
  pairs=matches.map(([boy,girl],index)=>{
   const names=[boy,girl],ask=Math.random()<.5?0:1
   return {names,index,ask,sign:invitation(names[1-ask]),style:styles[Math.floor(Math.random()*styles.length)],members:[],time:0}
  })
  mine=pairs.find(p=>p.names.includes(chosen.name))
 }
 function form(pair){
  const members=pair.names.map(name=>name===chosen.name?manual||demo.skatingLane:racers.find(l=>l.actor.profile.name===name))
  if(!members.every(Boolean))return
  // Meet at the ramp rather than taking solo laps while a partner comes back from a break.
  if(!pair.approaching){
   if(members.some(l=>l.point>=0&&!l.watching&&l.point<l.path.length-1)){
    for(const lane of members)if(lane!==manual&&!lane.demo)watch(lane,racers.indexOf(lane))
    return
   }
   members.forEach(returnFromSide)
   pair.approaching=true
  }
  if(members.some(l=>l.point>=0||l.table||l.offset||l.fall))return
  if(pair.style==='Face to face'&&pair.ask===1)members.reverse()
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
  const [cx,cz,heading]=lap(track,(elapsed*2.15+pair.index*track.length/pairs.length)%track.length)
  const turn=side?T.MathUtils.smoothstep(step,0,1.2):0
  const axis=heading+turn*pi/2,gap=side?.42:.36
  const asking=pair.time>0&&pair.time<3
  let ready=true
  for(const [i,lane] of pair.members.entries()){
   const {actor}=lane,{group,bubble}=actor
   const offset=i?gap:-gap
   const entering=lane===manual&&lane.x>=R
   const dx=(entering?R-.65:cx+offset*sin(axis))-lane.x,dz=(entering?rampZ:cz+offset*cos(axis))-lane.z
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
  elapsed+=dt
  for(const pair of pairs){
   if(!pair.members.length)form(pair)
   if(pair.members.length)movePair(pair,dt)
  }
  racers.forEach((lane,i)=>{
   const name=lane.actor.profile.name
   if(!hasMatch(name)||mine?.names.includes(name)&&!manual&&!demo.skatingLane)watch(lane,i)
  })
  if(!demo.active&&!mine?.members.length&&level(x,z)<0){
   guideToExit(dt)
   if(manual){manual.x=x;manual.z=z}
  }
 }
 function camera(){
  const [a,b]=mine.members
  if(!a)return
  if(Math.hypot(a.x-b.x,a.z-b.z)>2)jamOrbit.camera(x,z)
  else jamOrbit.camera((a.x+b.x)/2,(a.z+b.z)/2)
 }
 return {update,end,leave,toggle,hint,camera,hasMatch,get joined(){return !!mine?.members.length||!!manual}}
})()
