// Player wheels bypass the music analyser and room speakers.
const skateAudio=(()=>{
 const files=/*WHEELS*/
 const knob=document.getElementById('skateVolume'),label=document.getElementById('skatePercent')
 const buffers={},test=document.getElementById('testSkates'),status=document.getElementById('skateStatus')
 let output,current,pace=0,loading,preview,testing=false,problem=''
 // The slider is a view of the preference. Browser form restoration must
 // never set the playback gain or replace a value chosen during the session.
 const volumeKey='loop.skateVolume.v2'
 let percent=20
 try{
  const saved=localStorage.getItem(volumeKey)
  const legacy=localStorage.getItem('loop.skateVolume')
  const raw=saved??legacy
  if(raw!==null&&raw.trim()&&Number.isFinite(Number(raw))&&(saved!==null||Number(raw)<100))
   percent=Math.max(0,Math.min(100,Math.round(Number(raw))))
  localStorage.setItem(volumeKey,String(percent))
 }catch{}
 function syncVolume(){
  knob.value=String(percent)
  label.textContent=percent+'%'
  if(output){
   const now=context.currentTime
   output.gain.cancelScheduledValues(now)
   output.gain.setTargetAtTime(percent/100,now,.015)
  }
 }
 function setVolume(value){
  if(!Number.isFinite(value))return syncVolume()
  percent=Math.max(0,Math.min(100,Math.round(value)))
  syncVolume()
  if(!testing)status.textContent=problem
  try{localStorage.setItem(volumeKey,String(percent))}catch{}
 }
 for(const event of ['input','change'])knob.addEventListener(event,()=>setVolume(knob.valueAsNumber))
 document.getElementById('skateDown').onclick=()=>setVolume(percent-5)
 document.getElementById('skateUp').onclick=()=>setVolume(percent+5)
 window.addEventListener('pageshow',syncVolume)
 syncVolume()
 function init(ctx){
  output=ctx.createGain()
  output.gain.value=percent/100
  output.connect(ctx.destination)
  loading=load()
 }
 async function load(){
  const missing=[]
  await Promise.all(Object.entries(files).map(async([name,url])=>{
   if(buffers[name])return
   try{
    const response=await fetch(url)
    if(!response.ok)throw Error('HTTP '+response.status)
    buffers[name]=await context.decodeAudioData(await response.arrayBuffer())
   }catch(error){missing.push(name);console.warn('Could not load skate sound',name,error)}
  }))
  problem=missing.length?'Could not load '+missing.join(', ')+'. Restart the Loop server and refresh.':''
  if(problem)status.textContent=problem
 }
 function endTest(){
  testing=false
  if(preview){preview.stop();preview=null}
  test.textContent='Test skates'
  status.textContent=problem
 }
 test.onclick=async()=>{
  if(testing)return endTest()
  if(!percent){status.textContent='Skates are muted. Turn up Skate volume to test.';return}
  testing=true;test.textContent='Stop test';status.textContent='Loading sounds…'
  try{
   connectMeters()
   if(!output)throw Error('Web Audio unavailable')
   if(problem)loading=load()
   await loading
   if(!testing)return
   if(problem)return endTest()
   if(context.state!=='running')throw Error('Audio paused')
   const queue=['Medium','Fast','Coasting']
   function nextClip(){
    if(!testing)return
    if(!queue.length)return endTest()
    const name=queue.shift(),now=context.currentTime
    status.textContent='Playing '+name.toLowerCase()
    const source=context.createBufferSource(),gain=context.createGain()
    source.buffer=buffers[name]
    gain.gain.setValueAtTime(0,now).linearRampToValueAtTime(1,now+.04)
    gain.gain.setValueAtTime(1,now+1.55).linearRampToValueAtTime(0,now+1.7)
    source.connect(gain).connect(output)
    preview=source
    source.onended=()=>{
     source.disconnect();gain.disconnect()
     if(preview===source){preview=null;nextClip()}
    }
    source.start(now,0,1.75)
   }
   nextClip()
  }catch(error){
   endTest();status.textContent='Audio unavailable. Check browser sound permissions and try again.'
   console.warn(error)
  }
 }
 function fadeOut(seconds){
  if(!current)return
  const {source,gain}=current,now=context.currentTime
  current=null
  gain.gain.setTargetAtTime(0,now,seconds/5)
  source.stop(now+seconds)
 }
 function stop(){pace=0;fadeOut(.13)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 function update(speed,coasting,dt){
  if(!output||context.state!=='running'||document.hidden||speed>12||!percent)return stop()
  if(!dt)return
  pace+=(speed-pace)*(1-Math.exp(-dt*12))
  if(speed<.12||pace<.25)return stop()
  // Hysteresis keeps slight speed fluctuations from retriggering strides.
  const fast=pace>(current?.name==='Fast'?4.85:5.25)
  const name=coasting?'Coasting':fast?'Fast':'Medium'
  if(!buffers[name])return
  const now=context.currentTime
  if(current?.name!==name){
   fadeOut(.21)
   const source=context.createBufferSource(),gain=context.createGain()
   source.buffer=buffers[name]
   source.loop=name!=='Coasting'
   gain.gain.value=0
   source.connect(gain).connect(output)
   source.onended=()=>{source.disconnect();gain.disconnect()}
   source.start(now)
   current={name,source,gain}
  }
  const rate=coasting?1:T.MathUtils.clamp(.82+.05*pace,.88,1.16)
  current.source.playbackRate.setTargetAtTime(rate,now,.1)
  current.gain.gain.setTargetAtTime(Math.min(1,pace/(coasting?1.6:3.2)),now,.065)
 }
 return {init,update,stop,endTest,syncVolume,buffer:name=>buffers[name],get status(){return problem||(!percent?'muted':context?.state!=='running'?'paused':current?.name||'idle')},get output(){return output},get playing(){return current?.name},get loaded(){return Object.keys(buffers).length}}
})()
