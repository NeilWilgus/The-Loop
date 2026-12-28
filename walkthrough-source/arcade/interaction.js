const arcade=(()=>{
 const assets=/*ASSETS*/
 /*CABINETS*/
 const panel=document.querySelector('#arcade'),glass=document.querySelector('#arcadeGlass')
 const status=panel.querySelector('output'),volume=document.querySelector('#arcadeVolume')
 let session=null,notice='',until=0
 /*CONTROLS*/
 try{volume.value=localStorage.getItem('loop.arcadeVolume')??'55'}
 catch(error){console.warn('Cannot read arcade volume',error)}
 volume.oninput=()=>{
  try{localStorage.setItem('loop.arcadeVolume',volume.value)}
  catch(error){console.warn('Cannot save arcade volume',error)}
 }
 const machines=[]
 for(const game of cabinets){
  const frame=screenFrames.get(game.model)
  if(!assets.engine||!game.enabled||!frame)continue
  const point=new T.Vector3().setFromMatrixPosition(frame.matrix)
  const normal=new T.Vector3(0,0,1).transformDirection(frame.matrix)
  const label=document.createElement('label'),input=document.createElement('input')
  const machine={config:game,point,normal,input}
  machines.push(machine)
  const approach=point.clone().addScaledVector(normal,game.approach??1)
  document.querySelector('#look').add(new Option(game.name,places.length))
  places.push([approach.x,approach.z,Math.atan2(normal.x,normal.z)])
  label.className='setting'
  label.textContent=game.name+' · Optional override: ZIP or all ROM chips'
  input.type='file';input.multiple=true
  label.append(input);document.querySelector('#arcadeFiles').append(label)
 }
 function nearby(){
  if(!wallet||desk.visible()||demo.active||seat||pulling||tricks.active||lockers.active||
   limbo.joined||friends.slow.joined||friends.jamming||needsPass()||renderer.xr.isPresenting)return
  for(const machine of machines){
   const {point,normal}=machine
   const dx=point.x-x,dz=point.z-z,distance=Math.hypot(dx,dz)
   if(distance<.1||distance>(machine.config.approach??1)+.65)continue
   if(dx*normal.x+dz*normal.z>-.52*distance)continue
   if((-dx*sin(yaw)-dz*cos(yaw))/distance<.91||Math.abs(pitch-Math.atan2(point.y-eye,distance))>.52)continue
   return machine
  }
 }
 function tell(message){notice=message;until=performance.now()+4200}
 function restoreMouse(){
  view.requestPointerLock?.()?.catch(error=>console.warn('Click the rink to resume mouse look',error))
 }
 function hint(){
  const machine=nearby()
  if(!machine)return ''
  const game=machine.config
  if(performance.now()<until)return notice
  return `E · Play ${game.name} · ${game.cost}¢`
 }
 function fail(error){
  console.warn('Arcade:',error)
  tell('Arcade: '+error.message)
  exit()
 }
 async function load(s){
  try{
   connectMeters()
   if(!context)throw Error('Browser audio is unavailable')
   const [{openBoard}]=await Promise.all([import(new URL(assets.engine,document.baseURI).href),context.resume()])
   if(session!==s||s.leaving)return
   const volumeLevel=player.muted?0:Number(volume.value)/100
   let files=s.input.files
   if(!files.length){
    const response=await fetch('/arcade/'+encodeURIComponent(s.config.id),{method:'POST',signal:s.abort.signal})
    if(response.status===403)throw Error('Set up your own ROMs in Settings on this device')
    if(!response.ok)throw Error(s.config.name+' ROMs unavailable · Check installation or Settings')
    files=[new File([await response.blob()],s.config.rom)]
   }
   s.abort.signal.throwIfAborted()
   s.board=await openBoard(s.config,files,glass,assets,volumeLevel,status,s.abort.signal)
   if(session!==s||s.leaving)return
   if(wallet!==s.wallet||spendingCash()<s.config.cost)throw Error('Not enough spending cash')
   wallet.cents-=s.config.cost
   document.querySelector('#balance').textContent=priceText(wallet.cents)
   s.gain=masterGain.gain
   s.previous=s.gain.value
   s.gain.cancelScheduledValues(context.currentTime)
   s.gain.setTargetAtTime(Number(volumeKnob.value)/100*.6,context.currentTime,.035)
   clearTimeout(s.timer)
  }catch(error){
   if(session===s&&!s.leaving){
    if(error.name==='RomError')s.input.value=''
    fail(error)
   }
  }
 }
 function start(){
  const match=nearby()
  if(!match||session)return false
  const {config,point,normal,input}=match
  if(!Number.isSafeInteger(config.cost)||config.cost<0||!config.rom||
   !['vertical','horizontal'].includes(config.orientation)||config.aspect?.length!==2||
   !config.aspect.every(n=>Number.isFinite(n)&&n>0)||!config.keys?.Enter){
   tell('Check the cabinet configuration');return true
  }
  if(spendingCash()<config.cost){tell(`You need ${config.cost}¢${needsLocker()?' beyond your locker quarter':''}`);return true}
  const close=point.clone().addScaledVector(normal,.55)
  const rotation=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(close,point,cam.up))
  const s=session={config,input,wallet,abort:new AbortController(),zoom:0,close,rotation,
   position:cam.position.clone(),direction:cam.quaternion.clone(),locked:document.pointerLockElement===view}
  keys.clear();dragging=false
  if(document.pointerLockElement===view)document.exitPointerLock()
  until=0
  document.body.classList.add('atArcade')
  panel.hidden=false
  panel.classList.toggle('crt',config.crt)
  panel.style.setProperty('--ratio',config.aspect[0]/config.aspect[1])
  panel.style.backgroundImage=config.artwork?`url("${config.artwork}")`:''
  panel.querySelector('strong').textContent=config.name
  panel.querySelector('small').textContent=(config.help||'Arrows · Move   Space · Fire')+'   Enter · Start   Esc · Leave'
  status.textContent='Loading MAME…'
  s.timer=setTimeout(()=>fail(Error('MAME startup timed out')),45000)
  load(s)
  return true
 }
 function exit(){
  const s=session
  if(!s||s.leaving)return
  s.leaving=true
  clearTimeout(s.timer)
  s.abort.abort()
  s.board=null
  if(s.gain){
   s.gain.cancelScheduledValues(context.currentTime)
   s.gain.setValueAtTime(s.previous,context.currentTime)
  }
  keys.clear();dragging=false
  panel.classList.remove('playing')
  if(s.locked)restoreMouse()
 }
 function update(dt){
  const s=session
  if(!s.leaving&&s.zoom===1)return
  s.zoom=Math.max(0,Math.min(1,s.zoom+(s.leaving?-1:1)*dt*3))
  const t=s.zoom*s.zoom*(3-2*s.zoom)
  cam.position.lerpVectors(s.position,s.close,t)
  cam.quaternion.slerpQuaternions(s.direction,s.rotation,t)
  renderWalk()
  if(!s.leaving&&t>.45)panel.classList.add('playing')
  if(s.leaving&&!s.zoom){
   document.body.classList.remove('atArcade')
   panel.hidden=true
   session=null
  }
 }
 return {hint,start,update,get active(){return !!session}}
})()
