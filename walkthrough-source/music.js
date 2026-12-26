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
 move(roomGain.gain,mix.gain)
 for(let i=0;i<systemNodes.length;i++){
  move(systemNodes[i].gain.gain,mix.channels[i].weight)
  move(systemNodes[i].pan.pan,mix.channels[i].pan)
 }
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
let catalog=[],past=[],future=[],requests=[]
function spinSong(song,remember=true){
 if(!song)return
 if(!context||context.state==='suspended')try{connectMeters()}catch{}
 if(remember&&current&&current!==song&&!player.error){
  past.push(current);if(past.length>200)past.shift()
 }
 if(blobURL){URL.revokeObjectURL(blobURL);blobURL=''}
 current=song;bassFloor=0;beat=0
 for(const bar of radialBands){bar.ref=bar.floor;bar.level=bar.peak=bar.hold=0}
 player.src=current.url||(blobURL=URL.createObjectURL(current))
 describeSong(current)
 player.play().catch(()=>{if(player.paused)play.textContent='Play'})
}
function next(){
 if(!list.length)return
 if(requests.length)return spinSong(requests.shift())
 if(future.length)return spinSong(future.pop())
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
function queue(files,auto=false){
 if(!files.length)return
 player.pause();list=files;current=null;failed=0;shuffle()
 past=[];future=[];requests=[]
 catalog=files.slice().sort((a,b)=>songLabel(a).localeCompare(songLabel(b)))
 buildLibrary();catalogTags(catalog)
 play.hidden=false;play.textContent='Play';skipSong.hidden=false
 musicInfo.textContent=list.length+' tracks · shuffled'
 if(auto)begin()
}
songs.onchange=()=>{queue(Array.from(songs.files),true);songs.value=''}
player.onended=next
player.onplaying=()=>{failed=0;play.textContent='Pause'}
player.onpause=()=>play.textContent='Play'
player.onerror=()=>{
 if(!list.length)return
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
  if(data.tracks?.length&&!current&&data.tracks.length!==list.length)queue(data.tracks)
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

