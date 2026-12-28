const limbo=(()=>{
 const X=(L+R)/2,Z=(N+S)/2,score=document.querySelector('#limboScore')
 const banner=document.querySelector('#limboResult')
 const pole=new T.Group(),radius=.025
 const paint=new T.MeshStandardMaterial({color:0xffb52b,emissive:0x733400})
 const stripe=new T.MeshBasicMaterial({color:0xfff4ce})
 function section(length,at,thickness,material){
  const part=new T.Mesh(new T.CylinderGeometry(thickness,thickness,length,16),material)
  part.rotation.z=pi/2;part.position.x=at;pole.add(part)
 }
 section(4.4,0,radius,paint)
 for(let i=-6;i<=6;i++)section(.12,i*.33,radius+.001,stripe)
 pole.name='Limbo pole';pole.visible=false;scene.add(pole)
 let active=false,finished=false,holders,players,spectators,line,round,bar,time,result,flash,notice,zoom
 let entrant,joined=false,automatic=false,firstPerson=false,lastDistance,duck=0,mouseDown=false
 const distance=()=>Math.hypot(x-X,z-Z)
 const exit=document.querySelector('#leaveLimbo')
 const duckButton=document.querySelector('#shootDuck')
 let contest=null
 duckButton.onclick=()=>{
  const song=catalog.find(duckTrack)
  if(song)shuffleCategory('GAME',song)
  else{
   reset()
   start(true,true)
  }
  djPanel.close()
 }
 exit.onclick=()=>leave()
 view.addEventListener('mousedown',e=>{if(joined&&!contest&&e.button===0)mouseDown=true})
 window.addEventListener('mouseup',()=>mouseDown=false)
 window.addEventListener('blur',()=>mouseDown=false)
 view.addEventListener('wheel',e=>{
  if(!joined||automatic||contest)return
  e.preventDefault()
  if(firstPerson&&!entrant.rising&&!entrant.locked)duck=clamp01(duck+Math.sign(e.deltaY)*.1)
 },{passive:false})
 function key(e){
  if(e.code==='Escape'){leave();return}
  if(e.code==='KeyM'&&!e.repeat)play.click()
  if(contest)return contest.key(e)
  if(['Space','ArrowDown','ArrowUp','KeyW','KeyS'].includes(e.code)){
   e.preventDefault();keys.add(e.code)
  }
 }
 function join(){
  automatic=demo.active
  joined=true;zoom=cam.zoom;detailZoom(1)
  dragging=false;keys.clear();glideX=glideZ=0;mouseDown=false;duck=0
  if(document.pointerLockElement)document.exitPointerLock()
  document.body.classList.add('limbo')
  if(automatic)demo.recall()
  if(contest){
   entrant=contest.join(friends.actorFor(desk.skater()),automatic)
   return
  }
  entrant=competitor(friends.actorFor(desk.skater()),players.length)
  players.push(entrant)
  prepare(entrant,Math.max(time+.5,line.at(-1).runAt+1.9))
  line.push(entrant)
 }
 function leave(){
  if(!joined)return
  joined=false;firstPerson=false;keys.clear();mouseDown=false
  entrant.withdrawn=true;entrant.actor.group.visible=false
  contest?.leave()
  document.body.classList.remove('limbo')
  detailZoom(zoom)
 }
 const cm=h=>Math.round(h*100)+' cm'
 function place(actor,u,v,angle,height=actor.height){
  const {group,bubble}=actor
  group.visible=true;group.position.set(X+u,-D,Z+v);group.rotation.y=angle
  bubble.visible=desk.showNames()
  bubble.position.y=height+.04
  bubble.scale.set(.7,.306,1)
  bubble.material.opacity=.96
 }
 function hold(h){
  pole.position.set(X,h-D,Z)
  holders.forEach((a,i)=>{
   const side=i?1:-1,hand=a.hold(h)
   place(a,side*(2.06-hand.y),-side*hand.x,-side*pi/2)
  })
 }
 function competitor(actor,index){
  return {actor,index,best:Infinity,margin:0,out:false,
   limit:.61+.034*actor.profile.smoothness+.025*actor.profile.style+.09*Math.random()}
 }
 function prepare(p,runAt){
  p.runAt=runAt;p.judged=false
  if(p===entrant&&!automatic){
   p.depth=0;p.shape=null;p.rising=false;p.locked=false
   p.travel=0;p.speed=2
   return
  }
  p.depth=Math.min(p.limit,.62+.075*(round-1))
  p.actor.bend(p.depth)
  p.shape=p.actor.clearance()
  if(p.shape.height>=bar&&p.depth<p.limit){
   p.depth=p.limit;p.actor.bend(p.depth);p.shape=p.actor.clearance()
  }
 }
 function startRound(){
  round++;time=0;flash=0;result='Line up!'
  bar=1.32-(round-1)*.1
  duck=0
  line=players.filter(p=>!p.out&&!p.withdrawn)
  line.forEach((p,i)=>prepare(p,i*1.9))
 }
 function start(shoot=false,practice=false){
  friends.gatherForLimbo()
  active=true;round=0;entrant=null;lastDistance=distance()
  exit.textContent=shoot?'Leave Shoot the Duck · Esc':'Leave Limbo · Esc'
  if(shoot){
   clearTimeout(notice);banner.textContent=''
   contest=shootTheDuck(practice,place,score)
   return
  }
  pole.visible=true
  const actors=desk.roster.filter(r=>r!==desk.skater()).map(friends.actorFor)
  const girls=actors.filter(a=>['Michelle','Rhonda','Stephanie'].includes(a.profile.name))
  if(girls.length>2)girls.splice(Math.floor(Math.random()*girls.length),1)
  holders=girls
  // Leave enough queue space for the player's last slot inside the south wall.
  spectators=friends.guests.map(friends.actorFor)
  const available=spectators.filter(a=>!a.profile.bachTwin)
  const count=Math.floor(Math.random()*(Math.min(3,available.length)+1))
  for(let i=0;i<count;i++){
   const [actor]=available.splice(Math.floor(Math.random()*available.length),1)
   spectators.splice(spectators.indexOf(actor),1)
   actors.push(actor)
  }
  players=actors.filter(a=>!holders.includes(a)).map(competitor)
  startRound()
 }
 function limboResult(){
  const ranked=players.filter(p=>Number.isFinite(p.best)).sort((a,b)=>a.best-b.best||b.margin-a.margin)
  const winner=ranked[0]
  for(const a of [...holders,...spectators,...players.map(p=>p.actor)])a.group.visible=false
  return winner?`LIMBO   ·   ${skaterName(winner.actor.profile.name)} wins!   ·   ${cm(winner.best)} cleared`:'LIMBO   ·   No clearances'
 }
 function finish(){
  score.textContent=''
  banner.textContent=contest?contest.finish():limboResult()
  contest=null
  clearTimeout(notice)
  notice=setTimeout(()=>{banner.textContent=''},7000)
  pole.visible=false;active=false;finished=true
  leave()
 }
 function reset(){
  if(active)finish()
  finished=false
 }
 function judge(p){
  p.judged=true
  p.out=p.shape.height>=bar
  if(p.out)flash=.45
  else{p.best=bar;p.margin=bar-p.shape.height}
  result=skaterName(p.actor.profile.name)+(p.out?' · Hit the pole! Out':' · Clear!')
 }
 // The player starts last. Use distance for their pass and normal time on return.
 function passTime(p){
  const elapsed=time-p.runAt
  if(p!==entrant||elapsed<0)return elapsed-2.5
  if(!automatic&&!p.withdrawn)return p.travel<14?(p.travel-10)/4:1+(p.travel-14)/2
  return elapsed<7?elapsed*.5-2.5:elapsed-6
 }
 function controlDuck(p,dt){
  const held=mouseDown||keys.has('Space')||keys.has('ArrowDown')
  if(!held&&!p.rising)p.locked=false
  const target=keys.has('ArrowUp')||p.locked?0:held?1:duck
  if(p.depth>target)p.rising=true
  const step=dt*1.55
  if(p.rising){
   p.depth=Math.max(0,p.depth-step)
   if(!p.depth){p.rising=false;p.locked=held}
  }else if(target){
   p.depth=Math.min(target,p.depth+step)
   if(p.depth===target){p.rising=true;duck=0}
  }
 }
 // Each skater advances in the queue, glides under the pole and returns along
 // the side of the rink. Eliminated skaters peel off to the opposite side.
 function skate(p,i,dt){
  if(p.withdrawn)return
  const manual=p===entrant&&!automatic
  if(manual&&time>=p.runAt){
   p.speed=p.travel<10?2+Number(keys.has('KeyW'))-Number(keys.has('KeyS')):2
   p.travel+=p.speed*Math.min(dt,time-p.runAt)
  }
  const a=p.actor,t=passTime(p)
  let u=0,v=-4*t,angle=pi,stride=1
  if(p===entrant)firstPerson=t>=-2.5&&t<=1
  if(manual&&firstPerson&&dt){
   controlDuck(p,dt)
   if(!p.judged&&v<=.2){a.bend(p.depth);p.shape=a.clearance()}
  }
  if(!p.judged&&p.shape&&v+p.shape.back<=0)judge(p)
  if(t< -2.5){
   v=10+1.25*Math.max(0,i-time/1.9)
   stride=i?.32:0
  }else if(t>1){
   if(p.out){
    const f=clamp01((t-1)/1.65)
    u=5.4*f;v=-4+f*(1+p.index*1.18)
    angle=f<1?Math.atan2(5.4,1+p.index*1.18):-pi/2
    if(f===1)stride=0
   }else{
    const slot=line.slice(0,i).filter(other=>!other.out).length
    // Leave the front of the queue free until the last starter has rolled out.
    const end=10+slot*1.25,d=(t-1)*Math.min(5,24/Math.max(1,(line.length-1-i)*1.9-1.5))
    if(d<5){u=-d;v=-4;angle=-pi/2}
    else if(d<9+end){u=-5;v=d-9;angle=0}
    else{
     u=Math.min(0,d-14-end)
     v=end
     angle=u<0?pi/2:pi
     if(!u)stride=0
    }
   }
  }
  const bend=manual&&firstPerson?T.MathUtils.smoothstep(1-t,0,.68):T.MathUtils.smoothstep(1-Math.abs(t),0,.68)
  if(bend)a.bend(bend*p.depth)
  else a.pose((time+i*.13)%1,stride,0,dt,0)
  const yaw=a.group.rotation.y
  if(time>dt)angle=yaw+Math.atan2(sin(angle-yaw),cos(angle-yaw))*(1-Math.exp(-dt*13))
  place(a,u,v,angle,T.MathUtils.lerp(a.height,p.shape?.height??a.height,bend))
  if(p===entrant&&firstPerson)a.group.visible=false
 }
 function update(dt){
  if(active&&!contest?.practice&&(!current||player.error||player.ended)){finish();return}
  if(!active){
   if(finished||playingCategory()!=='GAME'||
      desk.visible()||needsPass()||pulling||document.querySelector('dialog[open]'))return
   if(musicCategory==='SHOOT THE DUCK'||duckTrack(current))start(true)
   else if(limboTrack(current))start()
   else return
  }
  const paused=player.paused&&!contest?.practice
  if(paused)dt=0
  const range=distance()
  if(!entrant&&!needsLocker()&&!paused&&!desk.visible()&&!seat&&!pulling&&!document.querySelector('dialog[open]')&&
     (demo.active||(range<=6.5&&range<lastDistance&&level(x,z)===-D)))join()
  lastDistance=range
  if(contest){
   if(contest.update(dt))finish()
   return
  }
  time+=dt;flash=Math.max(0,flash-dt)
  hold(bar+radius+(round===1?0:.1*(1-T.MathUtils.smoothstep(time,0,1))))
  spectators.forEach((actor,i)=>{
   const v=(i-(spectators.length-1)/2)*Math.min(1.45,22/spectators.length)
   place(actor,-7.4,v,Math.atan2(7.4,-v))
   actor.pose(0,0,0,dt,0)
  })
  line.forEach((p,i)=>skate(p,i,dt))
  if(joined&&!automatic&&entrant.out&&!firstPerson)leave()
  paint.color.set(flash?0xff2424:0xffb52b)
  const remaining=players.filter(p=>!p.out&&!p.withdrawn).length
  const next=line.find(p=>!p.judged&&!p.withdrawn)
  let status=next&&time>1.5+next.runAt?skaterName(next.actor.profile.name)+' approaches':result
  if(joined&&!automatic&&!entrant.out&&!entrant.judged){
   status=firstPerson?`Your turn · ${entrant.speed} m/s · W faster / S slower · ${entrant.rising?'Rising':entrant.locked?'Release to reset':'Space to duck'} ${Math.round(entrant.depth*100)}%`:
    `${status} · Your turn in ${Math.ceil(entrant.runAt-time)}s`
  }
  if(player.paused)status='Paused · M to resume'
  const text=entrant?`LIMBO   ·   Round ${round}   ·   ${cm(bar)}   ·   ${remaining} still in\n${status}`:
   player.paused?'Limbo · Paused · M to resume':'Limbo · Skate toward the pole at center rink to join'
  if(score.textContent!==text)score.textContent=text
  const last=passTime(line.at(-1))
  if(!remaining&&last>2.8)finish()
  else if(last>1+(24+(remaining-1)*1.25)/5)startRound()
 }
 function camera(){
  if(contest)return contest.camera()
  if(firstPerson){
   const a=entrant.actor
   cam.position.copy(a.eye())
   cam.rotation.set(.12*entrant.depth,0,0,'YXZ')
   return
  }
  if(entrant.judged&&!entrant.out){
   const p=entrant.actor.group.position
   cam.position.set(p.x+3.3,2.7,p.z-4.5)
   cam.lookAt(p.x,p.y+.85,p.z)
   return
  }
  const wide=1-T.MathUtils.smoothstep(time,0,2.3)
  cam.position.set(X-3.5-wide*2,2.15+wide*.55,Z-5.2-wide*3)
  cam.lookAt(X,.76,Z+.45+wide*4)
 }
 return {update,camera,reset,key,get active(){return active},get joined(){return joined}}
})()
