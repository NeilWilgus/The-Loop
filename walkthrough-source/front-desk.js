const desk=(()=>{
 const roster=/*ROSTER*/[]
 const $=id=>document.getElementById(id),root=$('desk'),home=root.querySelector('.home'),layer=root.querySelector('.layer')
 let opening=true,screen='home',chosen=null,autoStart=false,attempted=false,manualPause=false
 document.body.classList.add('atDesk')
 const switcher=document.createElement('button')
 $('bar').prepend(switcher)
 const bars=['#53edff','#bc98ff','#ff559b','#ffcf57','#55e6c6','#53edff'].map(c=>{
  const el=document.createElement('i');el.style.background=c;$('bands').append(el);return el
 })
 function show(page){
  screen=page;home.hidden=page!=='home';layer.hidden=!home.hidden
  for(const id of ['skaters','preferences','story'])$(id).hidden=id!==page
  layer.querySelector('.panel').classList.toggle('roster',page==='skaters')
  layer.querySelector('h2').textContent=({skaters:'Choose your skater',preferences:'Settings',story:'About The Loop'})[page]||''
  root.scrollTop=0
  if(page==='skaters')Array.from($('cards').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(roster[i]===chosen)))
  if(page==='preferences'){
   $('deskVolume').value=volumeKnob.value
   $('deskGraphics').value=graphics.value;$('deskMouse').value=mouseSpeed.value
   $('deskBars').checked=lightingOn;$('deskSpots').checked=spotsOn
  }
 }
 function close(){
  keys.clear();root.hidden=true;screen='';document.body.classList.remove('atDesk')
 }
 function back(){
  autoStart=false
  if(opening)show('home');else close()
 }
 function picker(start=false){
  autoStart=start
  if(document.pointerLockElement)document.exitPointerLock()
  dragging=false;keys.clear();glideX=glideZ=0
  document.body.classList.add('atDesk');root.hidden=false;show('skaters')
 }
 function start(){
  if(!chosen)return picker(true)
  opening=false;close();cam.clearViewOffset();cam.zoom=1;mirror.zoom=1;size()
  introGlow.value=0;wash.visible=false
  selectWallet(chosen);jump(0)
 }
 function choose(r){
  chosen=r;switcher.textContent=r.name+' · C';switcher.title='Change skater'
  $('chosen').textContent='Skating as '+r.name
  if(autoStart)start();else{if(!opening&&selectWallet(r))jump(0);back()}
 }
 roster.forEach((r,i)=>{
  const card=document.createElement('button')
  card.className='card';card.style.setProperty('--accent','#'+r.color);card.style.setProperty('--tint','#'+r.color+'66')
  function span(cls,text=''){
   const el=document.createElement('span');el.className=cls;el.textContent=text;card.append(el);return el
  }
  const photo=span('photo'),index=document.createElement('strong')
  index.textContent=String(i+1).padStart(2,'0');photo.append(index)
  if(r.photo){const img=new Image();img.src=r.photo;img.alt='';photo.append(img)}
  span('gear',r.skates+' skates')
  for(const key of ['Speed','Style','Smoothness']){
   const stat=span('stat',key),v=r[key.toLowerCase()],score=document.createElement('span')
   score.textContent=v+' / 5';stat.append(score)
   const row=document.createElement('span');row.className='ticks';stat.append(row)
   for(let n=0;n<5;n++){const mark=document.createElement('i');if(n<v)mark.className='on';row.append(mark)}
  }
  span('name',r.name);card.onclick=()=>choose(r);$('cards').append(card)
 })
 $('deskBack').onclick=back;switcher.onclick=$('pickRink').onclick=()=>picker()
 $('optionsRink').onclick=()=>show('preferences');$('storyRink').onclick=()=>show('story')
 $('startRink').onclick=start
 $('deskGraphics').innerHTML=graphics.innerHTML
 for(const [id,control] of [['deskVolume',volumeKnob],['deskMouse',mouseSpeed],['deskGraphics',graphics]]){
  for(const type of ['input','change'])$(id).addEventListener(type,()=>{
   control.value=$(id).value;control.dispatchEvent(new Event(type))
  })
 }
 $('deskBars').onchange=e=>lightingOn=e.target.checked
 $('deskSpots').onchange=e=>spotsOn=e.target.checked
 const audible=()=>!player.paused&&(!context||context.state==='running')
 function unlock(){
  if(list.length&&!manualPause&&!audible())begin()
 }
 function toggle(){
  if(!list.length)return songs.click()
  manualPause=audible()
  if(manualPause)player.pause();else begin()
 }
 $('titlePlay').onclick=toggle
 $('titleNext').onclick=()=>{manualPause=false;next()}
 $('titlePair').onclick=()=>pairButton.click()
 $('titleFiles').onclick=()=>songs.click()
 root.addEventListener('click',e=>{
  if(opening&&!e.target.closest('.playing'))unlock()
 },true)
 function key(e){
  if(root.hidden){
   if(e.code!=='KeyC')return false
   if(!e.repeat)picker()
   return true
  }
  if(e.repeat||e.target.matches('select,input'))return true
  if(opening&&e.code!=='KeyM'&&e.code!=='KeyN')unlock()
  if(screen==='skaters'&&/^Digit[1-9]$/.test(e.code)){
   const r=roster[Number(e.code.slice(-1))-1];if(r)choose(r)
  }else if(e.code==='Escape'||e.code==='Backspace')back()
  else if(screen==='home'){
   if(e.code==='Enter'&&!e.target.matches('button'))start()
   if(e.code==='KeyC')picker()
   if(e.code==='KeyM')toggle()
   if(e.code==='KeyN')$('titleNext').click()
  }
  return true
 }
 // Colored pools on the sign wall. The wash follows the spectrum even with house lights dimmed.
 const center=settings.logo.center
 const wash=new T.Mesh(new T.PlaneGeometry(7,3.55),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{time:{value:0},power:introGlow},
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;uniform float time,power;
   float pool(vec2 p,float r){
    float d=length((st-p)*vec2(1.97,1.))/r;
    return .48*exp(-d*d)+.16*(1.-smoothstep(.62,1.,d));
   }
   void main(){
    float t=time;
    vec3 c=vec3(.08,.53,1.)*pool(vec2(.49+.18*sin(.77*t),.58+.22*sin(t)),.24)
     +vec3(1.,.02,.35)*pool(vec2(.51+.19*cos(.86*t),.46+.19*sin(1.3*t)),.24)
     +vec3(.48,.09,1.)*pool(vec2(.51+.16*sin(1.1*t),.62+.14*cos(.57*t)),.18);
    gl_FragColor=vec4(c*power,.85);
   }`
 }))
 wash.rotation.y=pi/2;wash.position.set(center[0]+.006,1.78,center[2]);scene.add(wash)
 x=center[0]+2.2;z=center[2]-1.03;yaw=Math.atan2(x-center[0],z-center[2]);pitch=.23
 let prev='',shape=''
 function animate(t){
  if(!opening)return
  if(list.length&&!attempted){attempted=true;if(!current)begin()}
  const live=audible(),name=current?songLabel(current):locked?'Pair with the rink PC':'Select your music to play on shuffle'
  const state=[live,name,list.length,locked,hostCode].join('|')
  if(prev!==state){
   prev=state
   $('trackName').textContent=name;$('trackName').title=name
   $('titlePair').hidden=!(locked||hostCode);$('titlePair').textContent=pairButton.textContent
   $('titleNext').hidden=$('titlePlay').hidden=!list.length
   $('titlePlay').textContent=live?'M   Pause':'M   Play music'
   $('trackState').textContent=live?'NOW PLAYING':manualPause?'PAUSED':list.length?'PRESS PLAY FOR MUSIC':'MUSIC'
  }
  bars.forEach((el,i)=>el.style.transform='scaleY('+(live?.13+.87*radialBands[i].level:.14)+')')
  const aspect=innerWidth/innerHeight,portrait=aspect<=1
  const nextShape=[innerWidth,innerHeight].join('/')
  if(shape!==nextShape){
   shape=nextShape
   cam.zoom=portrait?aspect*1.03:Math.min(1.52,aspect*.68)
   cam.setViewOffset(innerWidth,innerHeight,portrait?0:-innerWidth*.17,portrait?innerHeight*.285:0,innerWidth,innerHeight)
  }
  cam.rotation.y+=.035*sin(.32*t)
  wash.material.uniforms.time.value=t;introGlow.value=spotsOn?.78+(live?radialBands[0].level*.39:.12):0
 }
 return {visible:()=>!root.hidden,skater:()=>chosen,animate,key}
})()
