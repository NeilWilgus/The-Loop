// This table contains filename fingerprints and BPM estimates, never audio.
const skateTempo=(()=>{
 const library=/*BPM*/{}
 const toggle=document.getElementById('skateTempo'),status=document.getElementById('tempoStatus')
 try{toggle.checked=localStorage.getItem('loop.skateTempo')!=='off'}catch{}
 toggle.onchange=()=>{
  try{localStorage.setItem('loop.skateTempo',toggle.checked?'on':'off')}catch{}
  toggle.blur()
 }
 function lookup(song){
  if(!song?.name)return 0
  let h=2166136261
  for(const byte of new TextEncoder().encode(song.name.normalize('NFC').toLowerCase())){
   h=Math.imul(h^byte,16777619)
  }
  return library[h>>>0]||0
 }
 function multiplier(bpm){
  if(!bpm)return 1
  if(bpm<80)return .7
  if(bpm<100)return .85
  if(bpm<115)return .95
  if(bpm<125)return 1
  if(bpm<140)return 1.1
  return 1.15
 }
 let song,bpm=0,start=1,target=1,age=5,label=''
 function update(dt){
  if(song!==current){song=current;bpm=lookup(song)}
  const playing=song&&!player.paused&&!player.ended&&!player.error
  const next=playing&&toggle.checked?multiplier(bpm):1
  if(next!==target){
   start=skateSpeedScale/baseSkateSpeed
   target=next;age=0
  }
  if(age<5){
   age=Math.min(5,age+dt)
   const t=age/5
   skateSpeedScale=baseSkateSpeed*(start+(target-start)*t*t*(3-2*t))
  }
  const text=playing&&bpm&&toggle.checked?Math.round(bpm)+' BPM · '+Math.round(target*100)+'%':'Normal speed'
  if(text!==label){status.textContent=text;label=text}
 }
 return {update,lookup,multiplier}
})()
