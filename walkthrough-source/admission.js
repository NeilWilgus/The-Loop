const lobbyShift=6*.3048
const wallets=new Map(),walletHUD=document.querySelector('#wallet'),passButton=document.querySelector('#pass')
const bypassAdmission=new URLSearchParams(location.search).get('admission')!=='1'
const admissionNotice=document.createElement('span')
if(bypassAdmission){
 admissionNotice.id='debugAdmission';admissionNotice.textContent='DEBUG: no ticket required'
 document.querySelector('#bar').append(admissionNotice)
}
let wallet=null,welcomeUntil=0
function needsLocker(){return !!wallet&&!wallet.key&&!wallet.skipLocker}
function needsRental(){return needsLocker()&&!wallet.carrying}
function spendingCash(){return wallet.cents-(needsLocker()?25:0)}
function needsPass(){return !!(wallet?.pass&&ticketDesk&&(!bypassAdmission||wallet.checkIn))}
function showAdmission(){
 admissionNotice.hidden=!!wallet.checkIn
 passButton.hidden=!needsPass()
}
function nearKim(){return ticketDesk&&x>ticketDesk.X&&x<=ticketDesk.X+2.35&&Math.abs(z-ticketDesk.Z)<1.15}
function selectWallet(skater){
 if(!wallets.has(skater))wallets.set(skater,{name:skater.name,pass:true,cents:400,orders:[],carrying:skater.skates!=='Rental',key:null,skipLocker:false})
 if(wallet===wallets.get(skater))return false
 wallet=wallets.get(skater)
 welcomeUntil=0
 walletHUD.hidden=false
 passButton.querySelector('img').src=printFaces.find(m=>m.userData.print.name==='FreePass.png').userData.print.src
 document.querySelector('#balance').textContent='$'+(wallet.cents/100).toFixed(2)
 showAdmission()
 return true
}
const admissionTime=4.25
const kimLines=/*KIM_AUDIO*/[]
const kimAudio=new Map()
const kimSources=new WeakMap()
let kimGain
function kimLevel(clip){
 if(masterGain&&!kimSources.has(clip)){
  try{
   if(!kimGain){
    kimGain=context.createGain()
    kimGain.gain.value=1.3
    kimGain.connect(masterGain)
   }
   const source=context.createMediaElementSource(clip)
   source.connect(kimGain)
   kimSources.set(clip,source)
  }catch{}
 }
 clip.volume=kimSources.has(clip)?1:Math.min(1,1.3*Number(volumeKnob.value)/100)
}
function kimClip(id){
 if(!kimAudio.has(id))kimAudio.set(id,new Audio(kimLines[id]))
 return kimAudio.get(id)
}
let speaking,greeted,transaction,reminder
const boys=new Set(['neil','billy','scott','mike','styan'])
function kimSays(index){
 speaking?.pause()
 speaking=kimClip(index)
 speaking.currentTime=0
 kimLevel(speaking)
 speaking.play().catch(()=>{})
}
function doorBuzz(){
 if(!masterGain)return
 const tone=context.createOscillator(),gain=context.createGain(),now=context.currentTime
 tone.type='sawtooth';tone.frequency.value=115
 gain.gain.setValueAtTime(0,now)
 gain.gain.linearRampToValueAtTime(.23,now+.025)
 gain.gain.setValueAtTime(.23,now+1.03)
 gain.gain.exponentialRampToValueAtTime(.001,now+1.22)
 tone.connect(gain).connect(masterGain)
 tone.start(now);tone.stop(now+1.23)
}
function givePass(){
 if(!needsPass()||!nearKim())return false
 wallet.pass=false
 wallet.buzz=admissionTime
 transaction=wallet
 const name=wallet.name.split(' ')[0].toLowerCase()
 if(boys.has(name))kimClip('warning')
 kimSays(Object.hasOwn(kimLines,name)?name:'thanks')
 passButton.hidden=true
 connectMeters()
 return true
}
function updateAdmission(dt){
 if(!ticketDesk||!wallet||desk.visible())return
 if(reminder){
  if(reminder.owner!==wallet)reminder=null
  else if((reminder.delay-=dt)<=0){
   reminder=null
   kimSays('warning')
  }
 }
 if(transaction&&transaction!==wallet){
  ticketDesk.animate(0,false)
  transaction=null
  speaking?.pause()
 }
 if(needsPass()&&nearKim()&&greeted!==wallet){
  greeted=wallet
  kimSays('hi')
 }
 if(speaking){
  if(speaking.paused||speaking.ended){
   ticketDesk.talk(-1,0)
   if(speaking.ended)speaking=null
  }else{
   kimLevel(speaking)
   ticketDesk.talk(speaking===kimAudio.get('hi')?0:speaking===kimAudio.get('warning')?2:1,speaking.currentTime,speaking.duration)
  }
 }
 if(wallet.buzz>0){
  transaction=wallet
  const before=admissionTime-wallet.buzz
  wallet.buzz=Math.max(0,wallet.buzz-dt)
  for(const [at,name] of [[1.86,'till'],[3.22,'drawer']]){
   if(before<at&&admissionTime-wallet.buzz>=at)ambience.play(name,ticketDesk.X,ticketDesk.Z)
  }
  ticketDesk.animate(admissionTime-wallet.buzz,true)
  if(!wallet.buzz)doorBuzz()
  return
 }
 if(transaction){
  ticketDesk.animate(0,false)
  transaction=null
 }
 if(wallet.buzz==null)return
 if(x<25&&z>rentalDoor.z+1.25){
  // Once per admission, after the buzzer has finished and the skater is through.
  if(boys.has(wallet.name.split(' ')[0].toLowerCase()))reminder={owner:wallet,delay:.16}
  delete wallet.buzz
  welcomeUntil=performance.now()+2500
 }
}
passButton.onclick=()=>{if(!givePass())jump(28);passButton.blur()}
function admissionHint(){
 if(!wallet)return ''
 if(wallet.buzz>0)return ''
 if(wallet.buzz===0)return 'Kim buzzed you in! Go through the door beside her window to Skate Rental.'
 if(!needsPass())return ''
 const close=nearKim(),label=close?'Give pass (E)':'Go to Kim'
 const caption=passButton.querySelector('span')
 if(caption.textContent!==label)caption.textContent=label
 if(close)return 'Press E to hand Kim your free pass.'
 if(x<25.4&&z<2.9)return 'Walk up to the ticket window and press E to give Kim your pass.'
 if(z<2.7)return 'Turn left through the doorway to Kim. Press E at her window.'
 return 'Walk to the far end of the lobby and turn left, or select “Go to Kim”. Press E at her window.'
}
function mountExtinguisher(){
 const X=24.756,Z=11.82,red='#ef241a',steel='#cececb',ink='#242027'
 const box=(u,y,v,w,h,d,c)=>block(X+u,y,Z+v,w,h,d,c,0,'furniture')
 function cylinder(u,y,v,r,h,c,top=r,axis=false){
  const g=new T.CylinderGeometry(top,r,h,32)
  if(axis)g.rotateZ(pi/2)
  add(g.translate(X+u,y,Z+v),c,'furniture')
 }
 box(.143,1.18,0,.032,.49,.117,ink)
 cylinder(0,1.137,0,.096,.46,red)
 cylinder(0,.896,0,.084,.023,red,.096)
 cylinder(0,1.389,0,.096,.046,red,.064)
 cylinder(0,1.424,0,.064,.025,red,.03)
 cylinder(0,1.46,0,.032,.05,steel)
 box(0,1.49,.049,.04,.028,.218,ink)
 box(0,1.533,.075,.044,.017,.187,red)
 cylinder(-.049,1.46,0,.035,.059,steel,.035,true)
 cylinder(-.081,1.46,0,.03,.008,'#fff2c8',.03,true)
 box(-.087,1.473,0,.003,.024,.003,ink)
 const hose=[[0,1.47,-.024],[0,1.46,-.157],[0,1.32,-.163],[-.01,1.17,-.122],[0,1.045,-.13]]
 add(new T.TubeGeometry(new T.CatmullRomCurve3(hose.map(([u,y,v])=>new T.Vector3(X+u,y,Z+v))),30,.013,12),ink,'furniture')
 cylinder(0,1.01,-.13,.025,.115,ink,.017)
 const art=texture(384,512,g=>{
  g.fillStyle='#fff7da';g.fillRect(0,0,384,512);g.textAlign='center'
  g.fillStyle='#b81818';g.fillRect(0,0,384,130);g.fillStyle='white';g.font='900 65px Arial';g.fillText('ABC',192,70)
  g.font='bold 31px Arial';g.fillText('DRY CHEMICAL',192,112)
  g.fillStyle='#211912';g.font='bold 34px Arial'
  ;['PULL PIN','AIM AT BASE','SQUEEZE','SWEEP'].forEach((t,i)=>g.fillText((i+1)+'   '+t,192,203+i*70))
  g.fillStyle='#b81818';g.fillRect(0,464,384,48)
 })
 add(new T.CylinderGeometry(.097,.097,.216,28,1,true,-pi/2-.87,1.74).translate(X,1.195,Z),art,'furniture')
 solid.push({x:X,z:Z,w:.11,d:.18,c:1,s:0})
}
