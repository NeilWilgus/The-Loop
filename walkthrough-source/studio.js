// The studio controls and the record sleeves share the tour's audio player.
const djPanel=document.querySelector('#djPanel'),records=document.querySelector('#records')
const transports=[previous,begin,()=>player.pause(),next]
const transportLabels=['Previous','Play','Pause','Next']
document.querySelectorAll('#transport button').forEach((button,i)=>button.onclick=transports[i])
document.querySelector('#djClose').onclick=()=>djPanel.close()
const categoryButtons=document.querySelectorAll('#musicCategories button')
categoryButtons.forEach(button=>button.onclick=()=>button.dataset.category==='GAME'?randomGame():shuffleCategory(button.dataset.category))
const guestNotice=document.querySelector('#guestDJ')
let guestTimer,openingSongFinished=false
player.addEventListener('ended',function finishOpeningSong(){
 if(desk.visible()&&!desk.paused)return
 openingSongFinished=true
 player.removeEventListener('ended',finishOpeningSong)
})
function guestPick(name){
 if(!demo.active||name!==desk.skater()?.name)return
 if(!openingSongFinished||!current||player.paused||player.error||djPanel.open||speedCourse.visible||slowSong()||guestPlaying)return
 const pick=items=>items[Math.floor(Math.random()*items.length)]
 if(requests.length||future.length||musicCategory==='ALL SKATE'&&allSkateSongs.length)next()
 else{
  const alternatives=catalog.filter(song=>song!==current)
  if(!alternatives.length)return
  // Pick a button first so even a one-record Game folder gets a fair turn.
  const categories=Array.from(categoryButtons,b=>b.dataset.category)
  const category=pick(categories.filter(c=>!c||alternatives.some(song=>song.category===c)))
  spinSong(pick(alternatives.filter(song=>!category||song.category===category)))
 }
 guestPlaying=true
 guestNotice.textContent=`DJ ${skaterName(name)} · ${current.category||'All music'} · ${songLabel(current)}`
 clearTimeout(guestTimer)
 guestTimer=setTimeout(()=>{guestNotice.textContent=''},6000)
}
function inStudio(){return x<5&&z>22&&z<27.25-.4*x}
function openStudio(){
 keys.clear();dragging=false
 if(document.pointerLockElement)document.exitPointerLock()
 djPanel.showModal();refreshStudio()
}
function lightAllSkate(){
 if(musicCategory!=='ALL SKATE'||house.value===.4)return
 house.value=.4
 mats.get('#a48c70glow')?.color.set('#a48c70').multiplyScalar(house.value)
}
lightAllSkate()
player.addEventListener('playing',lightAllSkate)
function refreshStudio(){
 lightAllSkate()
 categoryButtons.forEach(button=>{
  const category=button.dataset.category
  button.disabled=category!=='ALL SKATE'&&!catalog.some(song=>!category||song.category===category)
  button.setAttribute('aria-pressed',String(musicCategory===category||category==='GAME'&&musicCategory==='SHOOT THE DUCK'))
 })
 paintCategories()
 if(!djPanel.open)return
 document.querySelector('#shootDuck').textContent=catalog.some(duckTrack)?'Shoot the Duck · Beastie Boys · Girls':'Shoot the Duck · Practice (no Girls track)'
 document.querySelector('#djNow').textContent=current?(player.paused?'Paused':'On air')+'  ·  '+songLabel(current):'The Loop'
 document.querySelector('#djStatus').textContent=requests.length?'Up next · '+songLabel(requests[0])+(requests.length>1?'  +'+(requests.length-1):''):catalog.length?(musicCategory||'All music')+' · '+list.length+' songs  ·  Requests play in order before shuffle resumes.':'Use Pair music or Shuffle files to load songs.'
 catalog.forEach((song,i)=>{
  const row=records.children[i],pos=requests.indexOf(song)
  row.firstChild.firstChild.nodeValue=songInfo(song).title
  row.firstChild.lastChild.textContent=songInfo(song).artist
  row.lastChild.textContent=current===song?'Current':pos>=0?'Queued '+(pos+1):'Request'
  row.lastChild.disabled=pos>=0||current===song
 })
}
player.addEventListener('play',refreshStudio)
player.addEventListener('pause',refreshStudio)
const studioTargets=[],studioRay=new T.Raycaster(),aimPoint=new T.Vector2()
function studioFace(w,h,X,Y,Z,angle,map){
 const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 face.position.set(X,Y,Z);face.rotation.y=angle;scene.add(face);studioTargets.push(face)
 return face
}
const controlsMap=texture(1024,128,g=>{
 g.fillStyle='#161419';g.fillRect(0,0,1024,128)
 g.textAlign='center';g.font='bold 37px monospace'
 transportLabels.forEach((name,i)=>{
  const u=128+i*256
  g.fillStyle=['#edc58a','#7de7a2','#feb05c','#edc58a'][i]
  g.fillRect(u-120,9,240,110)
  g.fillStyle='#21191c';g.fillText(name.toUpperCase(),u,101)
  const triangle=(x,d)=>{g.beginPath();g.moveTo(x,21);g.lineTo(x+d*32,39);g.lineTo(x,57);g.fill()}
  if(i===2){for(const d of [-18,6])g.fillRect(u+d,21,12,36)}
  else if(i===1)triangle(u-13,1)
  else{const d=i===0?-1:1;triangle(u-d*21,d);g.fillRect(u+d*16-4,21,8,36)}
 })
})
const deckFace=studioFace(.84,.105,2.61,1.376,25.176,pi+.38,controlsMap)
const categoriesMap=texture(1024,128,()=>{})
const categoriesFace=studioFace(.84,.105,2.61,1.484,25.176,pi+.38,categoriesMap)
function paintCategories(){
 const g=categoriesMap.image.getContext('2d'),width=1024/categoryButtons.length
 g.fillStyle='#161419';g.fillRect(0,0,1024,128);g.textAlign='center';g.font='bold 30px monospace'
 categoryButtons.forEach((button,i)=>{
  const u=(i+.5)*width
  g.fillStyle=button.disabled?'#48434a':button.getAttribute('aria-pressed')==='true'?'#f6b461':'#9edcc9'
  g.fillRect(i*width+5,9,width-10,110)
  g.fillStyle=button.disabled?'#b0a8b4':'#21191c'
  const words=button.textContent.toUpperCase().split(' ')
  g.fillText(words[0],u,words.length>1?53:76,width-18)
  if(words.length>1)g.fillText(words.slice(1).join(' '),u,96,width-18)
 })
 categoriesMap.needsUpdate=true
}
paintCategories()
studioTargets.push(readoutMesh)
const sleeves=[]
function buildLibrary(){
 records.replaceChildren()
 for(const song of catalog){
  const row=document.createElement('div'),label=document.createElement('span')
  label.append(document.createTextNode(' '),document.createElement('small'));row.append(label)
  for(const now of [true,false]){
   const button=document.createElement('button')
   button.textContent=now?'Play now':'Request';button.onclick=()=>requestSong(song,now)
   row.append(button)
  }
  records.append(row)
 }
 for(let i=0;i<30;i++){
  if(i<catalog.length&&!sleeves[i]){
   const face=studioFace(.314,.314,.59+i%6*.74,2.116-Math.floor(i/6)*.355,22.455,0,texture(256,256,()=>{}))
   face.userData.slot=i;sleeves.push(face)
  }
  if(sleeves[i])sleeves[i].visible=i<catalog.length
  if(i<catalog.length)paintSleeve(i)
 }
 refreshStudio()
}
function paintSleeve(i){
 const map=sleeves[i].material.map,g=map.image.getContext('2d'),song=catalog[i]
 const ink=['#ee8966','#76b5b9','#d69abd','#e3bd63','#a29aca'][i%5]
 g.fillStyle='#231c29';g.fillRect(0,0,256,256)
 g.fillStyle=ink;g.fillRect(6,6,244,147)
 g.save();g.beginPath();g.rect(6,6,244,147);g.clip()
 g.translate(128,79);g.rotate(i*.89)
 for(let j=0;j<9;j++){
  g.strokeStyle=j%2?'#21192b':'#ffe3b2';g.lineWidth=7
  g.beginPath();g.arc(12,-16,20+j*13,0,pi*1.6);g.stroke()
 }
 g.restore()
 g.fillStyle='#201621';g.fillRect(6,6,48,33)
 g.textAlign='center';g.font='bold 23px monospace';g.fillStyle='#fff2d3';g.fillText(String(i+1).padStart(2,'0'),30,31)
 const {title,artist}=songInfo(song)
 g.font='bold 32px Arial';g.fillText(title,128,197,236)
 g.fillStyle=ink;g.font='bold 25px Arial';g.fillText(artist,128,233,232)
 map.needsUpdate=true
}
function studioTarget(e){
 if(!inStudio()||djPanel.open)return
 aimPoint.set(0,0)
 if(e&&!document.pointerLockElement){
  const rect=view.getBoundingClientRect()
  aimPoint.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height)
 }
 cam.updateMatrixWorld();studioRay.setFromCamera(aimPoint,cam)
 const hit=studioRay.intersectObjects(studioTargets,false).find(h=>h.object.visible)
 if(!hit)return
 if(hit.object===readoutMesh)return {label:'Browse songs',run:openStudio}
 if(hit.object===categoriesFace){
  const button=categoryButtons[Math.min(categoryButtons.length-1,Math.floor(hit.uv.x*categoryButtons.length))]
  const action=button.dataset.category==='ALL SKATE'&&!allSkateSongs.length?'Keep playing':button.disabled?'No songs':'Shuffle'
  return {label:button.textContent+' · '+action,run:()=>button.click()}
 }
 if(hit.object===deckFace){
  const i=Math.min(3,Math.floor(hit.uv.x*4))
  return {label:transportLabels[i],run:list.length?transports[i]:openStudio}
 }
 const song=catalog[hit.object.userData.slot],pos=requests.indexOf(song)
 return {label:(current===song?'Current':pos>=0?'Queued '+(pos+1):'Request')+' · '+songLabel(song),run:()=>requestSong(song)}
}
let hoverPoint=null
view.addEventListener('mousemove',e=>{
 hoverPoint=document.pointerLockElement?null:e
 view.style.cursor=(inStudio()&&studioTarget(hoverPoint))||printTarget(hoverPoint)?'pointer':''
})
view.addEventListener('mouseleave',()=>hoverPoint=null)
document.addEventListener('pointerlockchange',()=>hoverPoint=null)
function studioHint(){
 if(!inStudio()||djPanel.open)return ''
 const hit=studioTarget(hoverPoint)||studioTarget()
 return (hit?'Click or E · '+hit.label+'   /   ':'')+'R · DJ controls & requests'
}
function studioAction(e){
 const hit=e?studioTarget(e):(studioTarget(hoverPoint)||studioTarget())
 if(!hit)return false
 hit.run();return true
}
msg.addEventListener('click',()=>{if(inStudio()&&!djPanel.open)openStudio()})



// Read the embedded original rather than magnifying the rendered texture.
const printView=document.querySelector('#printView'),printImage=document.querySelector('#printImage')
const printNames={'Flyer1.jpg':'Thriller Party','Flyer2.jpg':'Air Band Contest','Flyer3.jpg':'All Day Skate','FreePass.png':'Free Pass','BrochureInside.jpg':'The Loop / Skating schedule and parties'}
const printRay=new T.Raycaster(),printPoint=new T.Vector2()
printRay.far=3.65
function printTarget(e){
 const atTickets=ticketDesk&&x>=ticketDesk.X&&x<=ticketDesk.X+3.65&&z>=0&&z<3
 if(printView.open||djPanel.open||(!atTickets&&(x<21.95||x>24.95||z<7||z>15.95+lobbyShift)))return
 printPoint.set(0,0)
 if(e&&!document.pointerLockElement){
  const box=view.getBoundingClientRect()
  printPoint.set((e.clientX-box.left)*2/box.width-1,1-(e.clientY-box.top)*2/box.height)
 }
 cam.updateMatrixWorld()
 printRay.setFromCamera(printPoint,cam)
 const hit=printRay.intersectObjects(printFaces,false)[0]
 if(hit)return hit.object.userData.print
}
function printHint(){
 return document.pointerLockElement&&printTarget()?'Click or E · View larger':''
}
function openPrint(e){
 const page=printTarget(e||hoverPoint)
 if(!page)return false
 dragging=false;keys.clear()
 if(document.pointerLockElement)document.exitPointerLock()
 const title=printNames[page.name]||'The Loop / Photo '+page.name.match(/[0-9]+/)[0]
 document.querySelector('#printTitle').textContent=title
 printImage.alt=title;printImage.src=page.src
 printView.showModal()
 return true
}
document.querySelector('#printClose').onclick=()=>printView.close()
printView.addEventListener('click',e=>{if(e.target===printView||e.target===printImage)printView.close()})
printView.addEventListener('close',()=>{keys.clear();if(!printView.open)printImage.removeAttribute('src')})
