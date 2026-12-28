// Room sounds share neither the DJ analyser nor the player's wheel volume.
const ambience=(()=>{
 const files=/*ROOM_AUDIO*/{},buffers={},rolling=new Map()
 const slider=document.getElementById('roomVolume'),label=document.getElementById('roomPercent')
 const preference='loop.roomVolume'
 let ctx,output,filter,next=0,enabled=false
 try{slider.value=localStorage.getItem(preference)??'35'}catch{}
 function sync(){
  label.textContent=slider.value+'%'
  if(output)output.gain.setTargetAtTime(enabled?slider.valueAsNumber/100:0,ctx.currentTime,.05)
 }
 slider.oninput=()=>{sync();try{localStorage.setItem(preference,slider.value)}catch{}}
 sync()
 function voice(buffer,loop,offset=0){
  const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
  source.buffer=buffer;source.loop=loop;gain.gain.value=0
  source.connect(gain).connect(pan).connect(filter)
  source.onended=()=>{source.disconnect();gain.disconnect();pan.disconnect()}
  source.start(0,offset)
  return {source,gain,pan}
 }
 function position(v,X,Z,volume,radius,instant=false){
  const dx=X-x,dz=Z-z,d=Math.hypot(dx,dz),now=ctx.currentTime
  const balance=.88*(cos(yaw)*dx-sin(yaw)*dz)/Math.max(1,d)
  const level=volume*Math.max(0,1-d/radius)**2
  if(instant){v.pan.pan.value=balance;v.gain.gain.value=level}
  else{
   v.pan.pan.setTargetAtTime(balance,now,.055)
   v.gain.gain.setTargetAtTime(level,now,.09)
  }
 }
 function init(audio){
  ctx=audio
  output=ctx.createGain();output.gain.value=0;output.connect(ctx.destination)
  filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=-3;filter.connect(output)
  for(const [name,url] of Object.entries(files)){
   fetch(url).then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data)).then(buffer=>{
    buffers[name]=buffer
   }).catch(error=>console.warn('Room recording unavailable',name,error))
  }
 }
 function play(name,X,Z){
  if(!enabled||!buffers[name]||!slider.valueAsNumber||Math.hypot(X-x,Z-z)>=10)return
  position(voice(buffers[name],false),X,Z,1.22,10,true)
 }
 function retire(lane,v){
  v.gain.gain.setTargetAtTime(0,ctx.currentTime,.05)
  v.source.stop(ctx.currentTime+.25)
  rolling.delete(lane)
 }
 function update(){
  if(!output)return
  const live=!desk.visible()&&!desk.paused&&!arcade.active&&!hockey.open
  if(enabled!==live){enabled=live;sync()}
  const now=ctx.currentTime
  if(now<next)return
  next=now+.05
  if(!enabled||!slider.valueAsNumber){
   for(const [lane,v] of rolling)retire(lane,v)
   return
  }
  const restroom=roomMix(x,z).restroom
  filter.frequency.setTargetAtTime(15000*(1-restroom)+550,now,.13)
  // Cap active pass-bys and use a little hysteresis to avoid swapping at ties.
  const nearby=[]
  for(const lane of friends.nearbySkaters()){
   if(!lane.actor?.group.visible||lane.actor.profile===desk.skater()||!(lane.pace>.75))continue
   const {x:X,z:Z}=lane.actor.group.position
   const d=Math.hypot(X-x,Z-z)
   if(d<7)nearby.push({lane,X,Z,rank:d-(rolling.has(lane)?.65:0)})
  }
  nearby.sort((a,b)=>a.rank-b.rank)
  nearby.length=Math.min(3,nearby.length)
  for(const [lane,v] of rolling)if(!nearby.some(item=>item.lane===lane))retire(lane,v)
  for(const {lane,X,Z} of nearby){
   const fast=lane.pace>6.7,buffer=skateAudio.buffer(fast?'Fast':'Medium')
   if(!buffer)continue
   let v=rolling.get(lane)
   if(!v){
    v=voice(buffer,true,Math.random()*buffer.duration)
    rolling.set(lane,v)
   }
   v.source.playbackRate.setTargetAtTime(Math.min(1.17,.79+.04*lane.pace),now,.12)
   position(v,X,Z,(fast?.61:.44)*(1-.9*restroom),7)
  }
 }
 return {init,play,update,get loaded(){return Object.keys(buffers).length},get passing(){return rolling.size}}
})()
