function shootTheDuck(practice,place,score){
 const call=new Audio(/*DUCK_CALL*/)
 djSpeaking=call
 function volume(){
  call.muted=player.muted
  call.volume=Number(volumeKnob.value)/100
 }
 function announce(){
  if(!call.ended)call.play().catch(error=>{
   if(error.name!=='AbortError')console.warn('Shoot the Duck announcement',error)
  })
 }
 const pause=()=>call.pause()
 volume()
 volumeKnob.addEventListener('input',volume)
 player.addEventListener('volumechange',volume)
 if(!practice){
  player.addEventListener('pause',pause)
  player.addEventListener('play',announce)
 }
 announce()
 const gauge=document.querySelector('#duckBalance'),needle=gauge.firstElementChild
 const roster=[...desk.roster,...friends.guests]
 const radius=(R-L)/2-3.4,length=2*friends.straight+2*pi*radius
 const lane={radius,length},skaters=[]
 let time=0,me,manual=false,correction=0
 function add(actor){
  const index=actor.profile.bachTwin?roster.findIndex(r=>r.bachTwin):roster.indexOf(actor.profile)
  const p={actor,offset:index*length/roster.length,best:0,elapsed:0,lean:0,
   down:false,ready:1+index*.18,fall:0,phase:index*1.7}
  skaters.push(p)
  return p
 }
 for(const profile of roster)if(profile!==desk.skater())add(friends.actorFor(profile))
 function join(actor,automatic){
  manual=!automatic
  me=add(actor)
  me.ready=time
  return me
 }
 function crouch(p){
  p.down=true;p.elapsed=0;p.lean=0
  p.limit=4+p.actor.profile.smoothness*1.5+Math.random()*8
 }
 function key(e){
  if(e.code!=='Space')return
  e.preventDefault()
  if(manual&&!e.repeat&&!playerPaused()&&!me.down&&time>=me.ready)crouch(me)
 }
 function playerPaused(){return !practice&&player.paused}
 function mouse(e){
  if(manual&&me.down&&!desk.visible()&&!playerPaused())correction+=e.movementX*sensitivity*2
 }
 window.addEventListener('mousemove',mouse)
 function leave(){
  manual=false;correction=0;gauge.hidden=true
 }
 function skate(p,dt){
  if(p.withdrawn)return
  const controlled=p===me&&manual
  if(dt&&!controlled&&!p.down&&time>=p.ready)crouch(p)
  if(p.down){
   p.elapsed+=dt
   const t=p.elapsed
   if(controlled){
    // An unstable tilt: even small errors grow faster as the glide continues.
    const wobble=.28*sin(t*1.8+.7)+.14*sin(t*4.1)+.08*cos(t*6.7)
    p.lean+=dt*((.65+.085*t)*p.lean+wobble*(1+.18*t))+correction
    correction=0
   }else p.lean=.24*sin(t*2+p.phase)+.8*(t/p.limit)**4
   p.best=Math.max(t,p.best)
   if(Math.abs(p.lean)>=1||!controlled&&t>=p.limit){
    p.down=false;p.fall=time;p.ready=time+2.4
   }
  }
  const [u,v,angle]=friends.lap(lane,p.offset+time*4.5)
  const depth=p.down?T.MathUtils.smoothstep(p.elapsed,0,.4):0
  const since=time-p.fall
  const fall=p.fall?T.MathUtils.smoothstep(since,0,.48)*(1-T.MathUtils.smoothstep(since,1.35,2.4)):0
  if(p.down)p.actor.duckPose(depth,p.lean)
  else p.actor.pose((time+p.offset)%1,1,0,dt,0,{fall})
  const side=p.actor.profile.name==='Jodie B'?.82:0
  place(p.actor,u-(L+R)/2+side*cos(angle),v-(N+S)/2-side*sin(angle),angle,p.actor.height-.48*depth-.6*fall)
 }
 const seconds=t=>t.toFixed(1)+'s'
 function update(dt){
  if(playerPaused())dt=0
  time+=dt
  for(const p of skaters)skate(p,dt)
  const leader=skaters.reduce((a,b)=>a.best>=b.best?a:b)
  const name=practice?'SHOOT THE DUCK · Practice':'SHOOT THE DUCK'
  let status=me?'Watching':'Skate toward center rink to join'
  gauge.hidden=!(manual&&me.down)
  if(!gauge.hidden)needle.style.left=(50+50*me.lean)+'%'
  if(me&&!me.withdrawn){
   status=me.down?`${seconds(me.elapsed)} · ${manual?'Move mouse left / right to center the needle':'Balancing'}`:
    time<me.ready?`Fell at ${seconds(me.elapsed)} · Getting up…`:manual?'Press Space to crouch':'Ready'
   status+=` · Best ${seconds(me.best)}`
  }
  if(playerPaused())status='Paused · M to resume'
  const best=leader.best?`${skaterName(leader.actor.profile.name)} leads at ${seconds(leader.best)}`:'Longest glide wins'
  const text=`${name} · ${best}\n${status}`
  if(score.textContent!==text)score.textContent=text
  return practice&&time>=90
 }
 function camera(){
  const {position,rotation}=me.actor.group,a=rotation.y
  cam.position.set(position.x-3.6*sin(a)+1.5*cos(a),1.55,position.z-3.6*cos(a)-1.5*sin(a))
  cam.lookAt(position.x+.7*sin(a),.62-D,position.z+.7*cos(a))
 }
 function finish(){
  player.removeEventListener('pause',pause)
  player.removeEventListener('play',announce)
  player.removeEventListener('volumechange',volume)
  volumeKnob.removeEventListener('input',volume)
  call.pause();djSpeaking=null
  window.removeEventListener('mousemove',mouse)
  leave()
  for(const p of skaters)p.actor.group.visible=false
  const winner=skaters.reduce((a,b)=>a.best>=b.best?a:b)
  return winner.best?`SHOOT THE DUCK · ${skaterName(winner.actor.profile.name)} wins! · ${seconds(winner.best)}`:''
 }
 return {practice,join,leave,key,update,camera,finish}
}
