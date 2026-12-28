// Loaded only by the LAN server, alongside the asynchronous web asset loader.
;(()=>{
 const boot=document.getElementById('boot')
 if(!boot)return joinRink()
 const observer=new MutationObserver(()=>{
  if(boot.isConnected)return
  observer.disconnect()
  joinRink()
 })
 observer.observe(boot.parentNode,{childList:true})

 function joinRink(){
  const reload=performance.getEntriesByType('navigation')[0]?.type==='reload'
  const key=reload&&sessionStorage.getItem('rinkKey')||
   Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
  sessionStorage.setItem('rinkKey',key)
  const cards=Array.from(document.querySelectorAll('#cards button'))
  const status=document.createElement('button')
  status.id='rinkStatus'
  status.textContent='Joining rink...'
  document.querySelector('#bar').append(status)
  const notice=document.querySelector('#skaters p')
  const help=notice.textContent
  const remotes=new Map()
  let name=null,pending=null,busy=false,timer,version=-1,paired=false
  let last=null,target=null,blocked=false,ended=false,ready=false

  function showPlayers(players){
   cards.forEach((card,i)=>{
    const profile=desk.roster[i],pose=players[profile.name]
    card.disabled=pose!==undefined||!!pending
    const label=card.querySelector('.name'),text=skaterName(profile.name)+(pose!==undefined?' · Taken':'')
    if(label.textContent!==text)label.textContent=text
    const remote=remotes.get(profile)
    if(!pose||profile===desk.skater()||!wallet){
     if(remote){
      remote.actor.streetGear().wearSkates()
      delete remote.actor.group.userData.online
      remotes.delete(profile)
     }
     return
    }
    if(remote)remote.pose=pose
    else remotes.set(profile,{actor:friends.actorFor(profile),pose,x:pose[0],z:pose[1],angle:pose[2],phase:0})
   })
   const text=blocked||context?.state==='suspended'&&current?'Play rink music':
    locked&&!current?'Pair music':
    `${1+remotes.size} in rink · ${player.muted?'Unmute':'Mute'} music`
   if(status.textContent!==text)status.textContent=text
  }

  // Reuse each Regular's existing mesh rather than drawing a second copy over the NPC.
  let frameTime=0
  scene.onBeforeRender=()=>{
   if(!remotes.size||desk.visible())return
   const now=performance.now(),dt=Math.min(.1,(now-frameTime)/1000)
   frameTime=now
   for(const [profile,r] of remotes){
    if(profile===desk.skater())continue
    const [u,v,angle,shoes,carry,sitting]=r.pose
    const dx=u-r.x,dz=v-r.z,d=Math.hypot(dx,dz)
    const fraction=d>4?1:1-Math.exp(-dt*16)
    r.x+=dx*fraction;r.z+=dz*fraction
    r.angle+=Math.atan2(sin(angle-r.angle),cos(angle-r.angle))*fraction
    const walking=level(r.x,r.z)>=0
    r.phase=(r.phase+d*fraction/(walking?1.46:4.9))%1
    const {group,bubble,height}=r.actor
    if(slowSong()&&group.userData.partner)continue
    group.visible=true;group.userData.online=true
    group.position.set(r.x,level(r.x,r.z),r.z);group.rotation.y=r.angle+Math.PI
    // Average packet bursts before inferring skating speed and turn direction.
    const blend=1-Math.exp(-dt*8)
    for(const [key,delta] of [['vx',dx],['vz',dz]]){
     const velocity=r[key]||0
     r[key]=walking||sitting||d>4||dt<=0?0:velocity+(delta*fraction/dt-velocity)*blend
    }
    r.actor.skatePose(r.phase,Math.min(1,d*5),dt,walking,r.vx*dt,r.vz*dt,Number(sitting))
    if(shoes)r.actor.streetGear().dress(carry)
    else r.actor.streetGear().wearSkates()
    bubble.visible=desk.showNames();bubble.position.y=height;bubble.scale.set(1.3,.57,1)
    group.updateMatrixWorld(true)
   }
  }

  function playback(){
   if(!current?.url||manual||player.error)return null
   return {url:current.url,category:musicCategory,paused:player.paused,position:player.currentTime,
    requests:requests.map(song=>song.url)}
  }
  function sameQueue(a,b){
   return a.length===b.length&&a.every((url,i)=>url===b[i])
  }
  function same(a,b){
   return a&&b&&a.url===b.url&&a.category===b.category&&a.paused===b.paused&&sameQueue(a.requests,b.requests)
  }
  player.addEventListener('ended',()=>{ended=true})
  function align(){
   if(!target||current?.url!==target.url||!player.readyState)return
   const position=target.position+(target.paused?0:(performance.now()-target.at)/1000)
   if(position<player.duration&&!player.seeking&&Math.abs(position-player.currentTime)>.15)player.currentTime=position
  }
  player.addEventListener('loadedmetadata',align)
  player.addEventListener('playing',()=>{blocked=false;align()})
  function syncMusic(music,latency){
   const song=paired?catalog.find(s=>s.url===music.url):
    current?.url===music.url?current:{name:music.name,url:music.url,category:music.folder,stream:true}
   if(!song)return false
   target={...music,at:performance.now()-latency}
   const gameChanged=musicCategory!==music.category&&[musicCategory,music.category].includes('SHOOT THE DUCK')
   if(musicCategory!==music.category){
    musicCategory=music.category
    const category=musicCategory==='SHOOT THE DUCK'?'GAME':musicCategory
    const pool=category==='ALL SKATE'?allSkateSongs:catalog.filter(s=>!category||s.category===category)
    list=(pool.length?pool:catalog).slice()
    past=[];future=[];requests=[];shuffle()
   }
   if(current!==song||gameChanged){
    blocked=false
    spinSong(song,true,music.category)
   }
   if(music.requests&&!sameQueue(music.requests,requests.map(s=>s.url))){
    requests=music.requests.map(url=>catalog.find(s=>s.url===url)).filter(Boolean)
    refreshStudio()
   }
   if(music.paused&&!player.paused)player.pause()
   if(!music.paused&&player.paused&&!player.ended&&!blocked){
    player.play().catch(error=>{
     if(error.name==='NotAllowedError')blocked=true
     else if(error.name!=='AbortError')console.warn('Rink playback',error)
    })
   }
   align()
   return true
  }
  status.onclick=()=>{
   if(blocked||context?.state==='suspended'){
    blocked=false
    connectMeters()
    if(!target?.paused)player.play().catch(error=>{blocked=true;console.warn('Rink playback',error)})
    return
   }
   if(locked&&!current)return pairButton.click()
   player.muted=!player.muted
  }

  function choose(i){
   if(pending||cards[i].disabled)return
   // Unlock Web Audio during the actual gesture, before the asynchronous reservation.
   connectMeters()
   pending={i,name:desk.roster[i].name}
   notice.textContent='Reserving '+skaterName(pending.name)+'...'
   poll()
  }
  cards.forEach((card,i)=>card.addEventListener('click',e=>{
   e.stopImmediatePropagation()
   choose(i)
  },true))
  window.addEventListener('keydown',e=>{
   if(!desk.visible()||document.querySelector('#skaters').hidden||!/^Digit[1-8]$/.test(e.code))return
   e.stopImmediatePropagation()
   if(!e.repeat)choose(Number(e.code.slice(-1))-1)
  },true)

  async function poll(){
   if(busy)return
   clearTimeout(timer);busy=true
   const claim=pending,active=!claim&&name&&wallet?.name===name
   const pose=active?[x,z,Math.atan2(sin(yaw),cos(yaw)),!!needsLocker(),!!wallet.carrying,!!seat]:null
   const local=playback()
   const sendMusic=active&&paired&&ready&&local&&!blocked&&(!same(last,local)||ended)
   const message={key,name:claim?.name||name,pose,version,slow:active?friends.slow.signal():null}
   if(sendMusic)message.music=local
   const sent=performance.now()
   try{
    const response=await fetch('/rink',{method:'POST',body:JSON.stringify(message),signal:AbortSignal.timeout(4000)})
    if(response.status===403&&sendMusic)ready=false
    if(!response.ok&&response.status!==409)throw Error('Rink returned '+response.status)
    const data=await response.json()
    paired=data.paired
    if(paired&&(locked||current?.stream)&&!manual){
     if(current?.stream)current=null
     ready=false
     await discover()
     if(!data.music&&!current&&list.length)begin()
    }
    if(claim){
     pending=null
     if(response.ok){
      name=claim.name
      cards[claim.i].onclick()
      notice.textContent=help
     }else notice.textContent=skaterName(claim.name)+' is already skating. Choose another Regular.'
    }else if(response.status===409){
     name=null
     if(!desk.visible())desk.key({code:'KeyC',preventDefault(){}})
     notice.textContent='Your reservation expired. Please choose another Regular.'
    }
    showPlayers(data.players)
    friends.slow.network(data.players,data.slow)
    // Honor the winning track on simultaneous changes. Otherwise preserve input during transit.
    if(manual)ready=false
    else if(!ready||!active||!local||same(local,playback())||data.version!==version){
     ready=!data.music||syncMusic(data.music,(performance.now()-sent)/2)
     last=data.music?playback():null
     ended=false
    }
    version=data.version
   }catch(error){
    console.warn('Rink connection',error)
    status.textContent='Rink reconnecting...'
    notice.textContent='Reconnecting to the rink...'
   }finally{
    busy=false
    timer=setTimeout(poll,pending&&pending!==claim?0:!name||document.hidden?800:100)
   }
  }
  poll()
 }
})()
