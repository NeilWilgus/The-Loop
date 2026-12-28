// Load immutable files concurrently, execute classic scripts in their shared global scope.
const loopAssets={}
;(async release=>{
 const boot=document.querySelector('#boot'),label=boot.querySelector('span'),bar=boot.querySelector('progress')
 const unreal=new URLSearchParams(location.search).get('unreal')
 if(unreal==='free'||unreal==='auto'){
  loopAssets.unreal=true
  // On Windows Slate forwards virtual keys to CEF without hardware scan codes.
  function normalize(e){
   if(e.code&&e.code!=='Unidentified')return
   const n=e.keyCode
   const code=n>=65&&n<=90?'Key'+String.fromCharCode(n):n>=48&&n<=57?'Digit'+(n-48):
    ({8:'Backspace',13:'Enter',16:'ShiftLeft',27:'Escape',32:'Space',36:'Home',
      37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',114:'F3'})[n]
   if(code)Object.defineProperty(e,'code',{value:code})
  }
  for(const type of ['keydown','keyup'])window.addEventListener(type,normalize,true)
 }
 const fail=error=>{
  console.error(error)
  label.textContent='The rink could not load. Check the connection and retry.'
  bar.hidden=true;boot.querySelector('button').hidden=false
 }
 let pendingError
 function capture(e){pendingError=e.error||Error(e.message)}
 window.addEventListener('error',capture)
 try{
  async function get(url,type='json'){
   const r=await fetch(url)
   if(!r.ok)throw Error(url+' returned '+r.status)
   return r[type]()
  }
  function script(url){
   return new Promise((ok,no)=>{
    const tag=document.createElement('script')
    tag.src=url;tag.async=false
    tag.onload=()=>pendingError?no(pendingError):ok()
    tag.onerror=()=>no(Error('Missing '+url))
    document.head.append(tag)
   })
  }
  const files=await get(release)
  for(const url of files.scripts){
   const tag=document.createElement('link')
   tag.rel='preload';tag.as='script';tag.href=url;document.head.append(tag)
  }
  label.textContent='Loading skaters and equipment…'
  const vendor=script(files.vendor)
  const [plan,roster,props,skaters]=await Promise.all(['plan','roster','props','skaters'].map(key=>get(files[key])))
  const people=Object.values(skaters).filter(m=>m.vertices)
  bar.max=people.length+files.packs.length+2;bar.value=1
  async function binary(url){
   const data=await get(url,'arrayBuffer')
   bar.value++;return data
  }
  await Promise.all([vendor,Promise.all(files.packs.map(binary)).then(packs=>{
   for(const modes of Object.values(props.geometry)){
    for(const [mode,[id,offset,length]] of Object.entries(modes))
     modes[mode]=new Uint8Array(packs[id],offset,length)
   }
  }),...people.map(async m=>{
   const data=await binary(m.vertices)
   m.vertices=data.slice(0,m.indices);m.indices=data.slice(m.indices)
  })])
  Object.assign(loopAssets,{plan,roster,props,skaters,logo:files.logo,carpet:files.carpet,guard:files.guard,kim:files.kim,wheels:files.wheels})
  label.textContent='Setting up the rink…'
  await new Promise(ok=>requestAnimationFrame(ok))
  await Promise.all(files.scripts.map(script))
  delete loopAssets.props
  bar.value=bar.max
  boot.remove()
  if(unreal==='free'||unreal==='auto'){
   document.getElementById(unreal==='auto'?'automaticRink':'startRink').click()
   console.log('Loop:ready')
  }
 }catch(error){fail(error)}
 finally{window.removeEventListener('error',capture)}
})(document.currentScript.dataset.release)
