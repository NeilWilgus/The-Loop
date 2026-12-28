const player=new Audio(),songs=document.querySelector('#songs'),play=document.querySelector('#play')
const skipSong=document.querySelector('#skipSong'),musicInfo=document.querySelector('#musicInfo'),volumeKnob=document.querySelector('#musicVolume')
const closeups=document.querySelector('#look')
closeups.onchange=()=>{if(closeups.value){jump(Number(closeups.value));if(list.length&&!current)begin()}closeups.value='';closeups.blur()}
let context,analyser,frequency,activeTrack,roomFilter,roomGain,masterGain,systemNodes=[]
let list=[],track=0,current=null,blobURL='',failed=0,beat=0,bassFloor=0,lastBeat=-1,lastMix=-1
const clamp01=n=>Math.min(1,Math.max(0,n))
// One spoke per frequency range, in clockwise order on both ceiling rigs.
const bandEdges=[35,110,280,750,2000,5400,15000]
const radialBands=[-23,-26,-29,-32,-35,-38].map(floor=>({floor,ref:floor,level:0,peak:0,hold:0}))
let spectrumDB
function sampleMusic(dt){
 if(!analyser||player.paused)return
 // Float samples preserve peaks above the byte analyser's -30 dB ceiling.
 analyser.getFloatFrequencyData(spectrumDB)
 const binHz=context.sampleRate/analyser.fftSize
 const scale=255/(analyser.maxDecibels-analyser.minDecibels)
 let bin=1
 for(let b=0;b<radialBands.length;b++){
  const bar=radialBands[b]
  const end=Math.min(frequency.length,Math.ceil(bandEdges[b+1]/binHz))
  let loudest=-120
  for(;bin<end;bin++){
   const db=spectrumDB[bin]
   frequency[bin]=Math.min(255,Math.max(0,(db-analyser.minDecibels)*scale))
   if(bin*binHz>=bandEdges[0])loudest=Math.max(loudest,db)
  }
  // Track peaks slowly downward so softer records still use the full bar.
  bar.ref=Math.max(bar.floor,loudest,bar.ref-dt*2.4)
  const target=clamp01(1+(loudest-bar.ref)/27)
  bar.level+=(target-bar.level)*(1-Math.exp(-dt/(target>bar.level?.022:.125)))
  if(bar.level>=bar.peak){bar.peak=bar.level;bar.hold=.14}
  else if(bar.hold>0)bar.hold-=dt
  else bar.peak=Math.max(bar.level,bar.peak-1.5*dt)
 }
}
function roomMix(X,Z){
 if(outside.outdoors(X,Z)){
  const leak=Math.exp(-Math.hypot(X-29,Z-16)/5)*(.25+.75*outside.travel)
  return {gain:.035+.28*leak,cutoff:380+4700*leak,restroom:0}
 }
 // Signed distance to the rounded epoxy perimeter, in metres.
 const dx=Math.max(L+r-X,0,X-R+r),dz=Math.max(N+r-Z,0,Z-S+r)
 const beyond=Math.max(0,Math.hypot(dx,dz)-r)
 const restroom=Z>=5&&Z<=14.75?clamp01((5.17-X)/.92):0
 const booth=X<5&&Z>=22&&Z<=27.25-.4*X
 const dry=booth?.64:.29+.71*Math.exp(-beyond/7)
 const cutoff=booth?8500:5000+15000*Math.exp(-beyond/6)
 return {gain:dry*(1-.53*restroom),cutoff:cutoff*Math.pow(540/cutoff,restroom),restroom}
}
function field(X,Z,angle,height){
 const mix=roomMix(X,Z)
 let total=0
 const channels=settings.speakers.map(([sx,sy,sz])=>{
  const dx=sx-X,dz=sz-Z,d2=dx*dx+dz*dz+(sy-height)**2
  const weight=1/(5+d2)
  total+=weight
  const pan=(cos(angle)*dx-sin(angle)*dz)/Math.sqrt(Math.max(.01,d2))
  return {weight,pan:Math.max(-1,Math.min(1,pan))*.94*(1-.72*mix.restroom)}
 })
 for(const s of channels)s.weight/=total||1
 return {...mix,channels}
}
function updateMix(force=false){
 if(!context||!roomGain)return
 const now=context.currentTime
 if(!force&&now-lastMix<.033)return
 lastMix=now
 const mix=field(x,z,yaw,eye)
 const move=(param,target)=>force?param.setValueAtTime(target,now):param.setTargetAtTime(target,now,.11)
 move(roomFilter.frequency,Math.min(mix.cutoff,context.sampleRate*.46))
 move(roomGain.gain,mix.gain*(djSpeaking&&!djSpeaking.paused ? .35 : 1))
 for(let i=0;i<systemNodes.length;i++){
  move(systemNodes[i].gain.gain,mix.channels[i].weight)
  move(systemNodes[i].pan.pan,mix.channels[i].pan)
 }
}
let wheelClip,lastChatter=-1,djSpeaking=null
function wheelChatter(X,Z,pace,radius){
 if(!speedCourse.visible||pace<5||!masterGain||context.state!=='running'||context.currentTime-lastChatter<.38)return
 const dx=X-x,dz=Z-z,distance=Math.hypot(dx,dz)
 if(distance>=16||Math.random()>.32+.08*(3-radius))return
 if(!wheelClip){
  // Short rubber squeal broken into pulses as the wheels slip and grip again.
  const rate=context.sampleRate
  wheelClip=context.createBuffer(1,Math.round(rate*.29),rate)
  const samples=wheelClip.getChannelData(0)
  let phase=0,rough=0
  for(let i=0;i<samples.length;i++){
   const t=i/rate,u=i/samples.length
   rough=.76*rough+.24*(2*Math.random()-1)
   const grip=(.5+.5*sin(2*pi*(19*t+9*t*t)))**3
   phase+=2*pi*(980+320*sin(pi*u)-260*u+85*grip+130*rough)/rate
   const envelope=Math.min(1,t*100)*(1-u*u)**2
   samples[i]=envelope*(.15+.85*grip)*(.47*sin(phase)+.14*sin(2*phase)+.55*rough)
  }
 }
 const source=context.createBufferSource(),gain=context.createGain(),pan=context.createStereoPanner()
 source.buffer=wheelClip
 source.playbackRate.value=.84+.22*Math.random()+.045*(pace-6)
 gain.gain.value=.24*(1-distance/16)**2
 pan.pan.value=.9*(cos(yaw)*dx-sin(yaw)*dz)/Math.max(1,distance)
 source.connect(gain).connect(pan).connect(skateAudio.output)
 source.onended=()=>{source.disconnect();gain.disconnect();pan.disconnect()}
 source.start()
 lastChatter=context.currentTime
}
function connectMeters(){
 if(!context){
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC)return
  context=new AC()
  analyser=context.createAnalyser();analyser.fftSize=2048;analyser.smoothingTimeConstant=.6
  frequency=new Uint8Array(analyser.frequencyBinCount)
  spectrumDB=new Float32Array(analyser.frequencyBinCount)
  roomFilter=context.createBiquadFilter();roomFilter.type='lowpass';roomFilter.Q.value=-3
  roomGain=context.createGain();masterGain=context.createGain()
  masterGain.gain.value=Number(volumeKnob.value)/100
  for(const speaker of settings.speakers){
   const gain=context.createGain(),pan=context.createStereoPanner()
   analyser.connect(gain);gain.connect(pan);pan.connect(roomFilter)
   systemNodes.push({gain,pan})
  }
  if(!systemNodes.length)analyser.connect(roomFilter)
  roomFilter.connect(roomGain);roomGain.connect(masterGain);masterGain.connect(context.destination)
  skateAudio.init(context)
  ambience.init(context)
  activeTrack=context.createMediaElementSource(player);activeTrack.connect(analyser)
  player.volume=1
  updateMix(true)
 }
 context.resume().catch(()=>{})
}
volumeKnob.oninput=()=>{
 const v=Number(volumeKnob.value)/100
 if(masterGain)masterGain.gain.setTargetAtTime(v,context.currentTime,.035)
 else player.volume=v
}
function followBeat(t,dt){
 beat*=Math.exp(-dt*7.5)
 if(!analyser||player.paused)return
 let bass=0,count=0
 for(let i=1;i<frequency.length&&i*context.sampleRate/analyser.fftSize<155;i++){
  bass+=frequency[i]/255;count++
 }
 bass/=Math.max(1,count)
 if(bass>.31&&bass>bassFloor*1.12+.04&&t-lastBeat>.275){lastBeat=t;beat=.85}
 bassFloor+=(bass-bassFloor)*(1-Math.exp(-dt*4.1))
}
// A narrow amber display above the console faces the DJ.
const readout=texture(1024,128,()=>{})
const readoutMesh=new T.Mesh(new T.PlaneGeometry(.84,.105),new T.MeshBasicMaterial({map:readout}))
readoutMesh.position.set(2.61,1.268,25.176)
readoutMesh.rotation.y=pi+.38
scene.add(readoutMesh)
function showTitle(title,artist=''){
 const g=readout.image.getContext('2d')
 g.fillStyle='#0e0e13';g.fillRect(0,0,1024,128)
 g.textAlign='center';g.fillStyle='#ffbb61';g.font='bold 51px monospace'
 g.fillText(title,512,artist?56:82,982)
 g.fillStyle='#f9e3c0';g.font='36px monospace';g.fillText(artist,512,106,980)
 readout.needsUpdate=true
}
showTitle('THE LOOP')
function integer(bytes,sync){
 return bytes.reduce((v,n)=>v*(sync?128:256)+n,0)
}
function tags(bytes){
 const result={}
 if(bytes.length<10||bytes[0]!==73||bytes[1]!==68||bytes[2]!==51)return result
 const version=bytes[3],end=Math.min(bytes.length,10+integer(bytes.slice(6,10),true))
 if(version!==3&&version!==4)return result
 for(let i=10;i+10<=end;){
  const id=String.fromCharCode(...bytes.slice(i,i+4)),len=integer(bytes.slice(i+4,i+8),version===4)
  i+=10
  if(!len||i+len>end)break
  if((id==='TIT2'||id==='TPE1')&&len<4096){
   const encoding=bytes[i],v=bytes.slice(i+1,i+len)
   const type=encoding===0?'windows-1252':encoding===3?'utf-8':encoding===2||v[0]===254?'utf-16be':'utf-16le'
   result[id]=new TextDecoder(type).decode(v).split('\0')[0].trim()
  }
  i+=len
 }
 return result
}
const metadata=new WeakMap()
function songInfo(song){
 // The local Girls recording is tagged "Track 6".
 if(duckTrack(song))return {artist:'Beastie Boys',title:'Girls'}
 if(metadata.has(song))return metadata.get(song)
 const base=song.name.replace(/\.[^.]+$/,'').replaceAll('_',' ').replace(/^\d+\s*[-.]?\s+/,'').trim()
 const parts=base.split(' - '),artist=parts.length>1?parts.shift():'',title=parts.join(' - ')
 return {title,artist}
}
function songLabel(song){
 const {title,artist}=songInfo(song)
 return artist?artist+' / '+title:title
}
function describeSong(song){
 const {title,artist}=songInfo(song)
 showTitle(title,artist);musicInfo.textContent=songLabel(song);musicInfo.title=musicInfo.textContent
 refreshStudio()
}
async function catalogTags(library){
 for(const song of library){
  if(library!==catalog)return
  try{
   const bytes=song.url?await (await fetch(song.url,{headers:{Range:'bytes=0-65535'}})).arrayBuffer():await song.slice(0,65536).arrayBuffer()
   const info=tags(new Uint8Array(bytes)),fallback=songInfo(song)
   metadata.set(song,{title:info.TIT2||fallback.title,artist:info.TPE1||fallback.artist})
   if(library!==catalog)return
   if(current===song)describeSong(song)
   if(library.indexOf(song)<30)paintSleeve(library.indexOf(song))
   refreshStudio()
  }catch{}
 }
}
function shuffle(){
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[j],list[i]]=[list[i],list[j]]}
 if(list.length>1&&current===list[0]) [list[0],list[1]]=[list[1],list[0]]
 track=0
}
function begin(){
 if(!list.length)return
 try{connectMeters()}catch{player.volume=Number(volumeKnob.value)/100}
 if(!current){next();return}
 player.play().catch(()=>{play.textContent='Play'})
}
let catalog=[],allSkateSongs=[],past=[],future=[],requests=[],musicCategory='ALL SKATE',guestPlaying=false
// Opening music is a one-song selection, independent of the rink's skating mode.
let openingPool=null
function duckTrack(song){
 return song?.category==='GAME'&&/^beast(?:y|ie) boys\s*-\s*girls\.mp3$/i.test(song.name)
}
function limboTrack(song){
 return song?.category==='GAME'&&/\blimbo\b/i.test(song.name.replaceAll('_',' ')+' '+songInfo(song).title)
}
function randomGame(){
 const limboSong=catalog.find(limboTrack),girls=catalog.find(duckTrack)
 const fallback=allSkateSongs.length?allSkateSongs:catalog.filter(song=>song.category!=='GAME')
 if(limboSong&&Math.random()<.5)return shuffleCategory('GAME',limboSong)
 if(girls)return shuffleCategory('GAME',girls)
 if(fallback.length)return shuffleCategory('SHOOT THE DUCK',fallback[Math.floor(Math.random()*fallback.length)])
 if(limboSong)return shuffleCategory('SHOOT THE DUCK',limboSong)
 shuffleCategory('GAME')
}
function shuffleCategory(category,first){
 if(category==='ALL SKATE'&&!allSkateSongs.length){
  musicCategory=category
  limbo.reset()
  friends.leaveJam()
  friends.slow.end()
  updateHouseLights()
  refreshStudio()
  return
 }
 const pool=category==='SHOOT THE DUCK'?'GAME':category
 const selected=pool==='ALL SKATE'?allSkateSongs.slice():catalog.filter(song=>!pool||song.category===pool)
 if(!selected.length){alert('No playable songs in this music folder.');return}
 openingPool=null
 player.pause();list=selected;musicCategory=category;failed=0
 past=[];future=[];requests=[]
 shuffle();current=null
 if(first)spinSong(first,true,category)
 else next()
 refreshStudio()
}
const speedCourse=new T.Group(),coneInset=4.8
const racePlan=(()=>{
 const c=settings.speedCourse
 if(!c||!Number.isInteger(c.cutoff)||c.cutoff<3||c.cutoff>15)return null
 if(!Array.isArray(c.cones)||c.cones.length!==4||!c.cones.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=L&&p[0]<=R&&p[1]>=N&&p[1]<=S))return null
 for(const t of [c.advanced,c.developing]){
  if(!t||![t.x,t.n,t.s,t.r].every(Number.isFinite)||t.r<2||t.s-t.n<2)return null
  for(const z of [t.n,t.s]){
   const dx=Math.max(L+r-t.x,t.x-R+r),dz=Math.max(N+r-z,z-S+r)
   if(Math.hypot(Math.max(dx,0),Math.max(dz,0))+Math.min(Math.max(dx,dz),0)>r-t.r-.59999)return null
  }
 }
 return c
})()
speedCourse.visible=false
scene.add(speedCourse)
{
 const orange=new T.MeshStandardMaterial({color:0xff5a08,emissive:0x7a1b00})
 const cone=new T.Group()
 const base=new T.Mesh(new T.BoxGeometry(.27,.025,.27),orange)
 base.position.y=.0125
 const body=new T.Mesh(new T.CylinderGeometry(.018,.106,.315,24),orange)
 body.position.y=.025+.315/2
 cone.add(base,body)
 // Mark the ends of the two straights, leaving the semicircular turns open.
 const turn=(R-L)/2
 const markers=racePlan?.cones??[L+coneInset,R-coneInset].flatMap(u=>[N+turn,S-turn].map(v=>[u,v]))
 for(const [X,Z] of markers){
  const marker=cone.clone()
  marker.position.set(X,-D,Z)
  speedCourse.add(marker)
 }
}
function playingCategory(){
 if(musicCategory==='SHOOT THE DUCK'&&!player.paused&&!player.ended&&!player.error)return 'GAME'
 return musicCategory!=='ALL SKATE'&&!player.paused&&!player.ended&&!player.error?current?.category:null
}
function slowSong(){
 return musicCategory!=='ALL SKATE'&&musicCategory!=='SHOOT THE DUCK'&&current?.category==='SLOW SKATE'&&!player.ended&&!player.error
}
function rinkEvent(){
 return speedCourse.visible||playingCategory()==='GAME'||limbo.active||slowSong()
}
function updateHouseLights(){
 const category=playingCategory()
 speedCourse.visible=category==='SPEED SKATE'
 house.value=speedCourse.visible?.8:category==='GAME'?1:.1
 mats.get('#a48c70glow')?.color.set('#a48c70').multiplyScalar(house.value)
}
function spinSong(song,remember=true,category=musicCategory==='SHOOT THE DUCK'?'GAME':musicCategory){
 if(!song)return
 musicCategory=category
 friends.slow.end()
 limbo.reset()
 guestPlaying=false
 guestNotice.textContent=''
 if(!context||context.state==='suspended')try{connectMeters()}catch{}
 if(remember&&current&&current!==song&&!player.error){
  past.push(current);if(past.length>200)past.shift()
 }
 if(blobURL){URL.revokeObjectURL(blobURL);blobURL=''}
 current=song;bassFloor=0;beat=0
 for(const bar of radialBands){bar.ref=bar.floor;bar.level=bar.peak=bar.hold=0}
 player.src=current.url||(blobURL=URL.createObjectURL(current))
 updateHouseLights()
 describeSong(current)
 player.play().catch(()=>{if(player.paused)play.textContent='Play'})
}
function next(){
 if(!list.length)return
 if(requests.length)return spinSong(requests.shift())
 if(future.length)return spinSong(future.pop())
 if(!current&&openingPool){
  if(!openingPool.length){musicInfo.textContent='No playable songs in JAM SKATE';return}
  const index=Math.floor(Math.random()*openingPool.length)
  return spinSong(openingPool.splice(index,1)[0])
 }
 if(track>=list.length)shuffle()
 if(list[track]===current&&track+1<list.length)track++
 spinSong(list[track++])
}
function previous(){
 if(!past.length){if(current)player.currentTime=0;begin();return}
 if(current)future.push(current);spinSong(past.pop(),false)
}
function requestSong(song,now=false){
 if(!current||now){
  requests=requests.filter(item=>item!==song);future=[]
  spinSong(song)
 }else if(song!==current&&!requests.includes(song))requests.push(song)
 refreshStudio()
}
function queue(files,auto=false,fromLibrary=false){
 if(!files.length)return
 const jams=files.filter(song=>song.category?.toUpperCase()==='JAM SKATE')
 openingPool=fromLibrary||jams.length?jams:null
 allSkateSongs=files.filter(song=>song.category?.toUpperCase()==='ALL SKATE')
 player.pause();list=allSkateSongs.length?allSkateSongs.slice():files;current=null;failed=0;musicCategory='ALL SKATE';shuffle()
 past=[];future=[];requests=[]
 catalog=files.slice().sort((a,b)=>songLabel(a).localeCompare(songLabel(b)))
 buildLibrary();catalogTags(catalog)
 play.hidden=false;play.textContent='Play';skipSong.hidden=false
 musicInfo.textContent=list.length+' tracks · shuffled'
 if(auto)begin()
}
songs.onchange=()=>{queue(Array.from(songs.files),true);songs.value=''}
player.onended=()=>{updateHouseLights();next()}
player.onplaying=()=>{openingPool=null;failed=0;play.textContent='Pause';updateHouseLights()}
player.onpause=()=>{play.textContent='Play';updateHouseLights()}
player.onerror=()=>{
 updateHouseLights()
 if(!list.length)return
 if(openingPool&&current?.category?.toUpperCase()==='JAM SKATE'&&!current.stream){
  current=null;next();return
 }
 if(++failed<list.length)next()
 else{current=null;failed=0;musicInfo.textContent='Could not play files';play.textContent='Retry'}
}
play.onclick=()=>{if(player.paused)begin();else player.pause();play.blur()}
skipSong.onclick=()=>{if(!current)begin();else next();skipSong.blur()}
const pairButton=document.querySelector('#pairMusic')
let hostCode='',locked=false,manual=false
async function discover(){
 if(location.protocol==='file:'||manual)return
 try{
  const response=await fetch('/music.json',{cache:'no-store'})
  const data=await response.json()
  if(manual)return
  locked=!!data.locked;hostCode=data.pin||''
  pairButton.hidden=!(locked||hostCode)
  pairButton.textContent=locked?'Pair music':'Pair code'
  if(data.tracks?.length&&!current&&data.tracks.length!==catalog.length)queue(data.tracks,false,true)
 }catch{}
}
pairButton.onclick=async()=>{
 if(hostCode){alert('Enter '+hostCode+' on your other device to play this PC’s music. The code changes when the server restarts.');return}
 const value=prompt('On the PC, open this page and select Pair code. Enter its six digits here.')
 if(!value)return
 try{
  const response=await fetch('/pair',{method:'POST',body:value.trim()})
  if(!response.ok){alert(response.status===429?'Wait one minute before trying again.':'Check the pairing code.');return}
  manual=false;await discover()
 }catch{alert('Unable to reach the music library.')}
}
songs.addEventListener('change',()=>{if(list.length)manual=true})
/*STUDIO*/
discover()
setInterval(()=>{if(!document.hidden&&!locked&&!current)discover()},15000)
function enterMusic(e){
 if(printTarget(e))return
 if(!list.length||current)return
 begin()
}
view.addEventListener('pointerdown',enterMusic)
document.addEventListener('click',e=>{if(e.target.closest('#goNav button,#bar button[data-room]')&&!current&&list.length)begin()})
window.addEventListener('keydown',e=>{if(!printView.open&&!djPanel.open&&!current&&list.length&&/^Key[WASD]$|^Arrow|^Digit/.test(e.code)&&!e.ctrlKey&&!e.altKey)begin()})

