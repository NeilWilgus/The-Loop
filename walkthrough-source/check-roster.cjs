const {chromium}=require(require('os').homedir()+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const {pathToFileURL}=require('url'),path=require('path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
 const p=await b.newPage({viewport:{width:1200,height:760}})
 p.setDefaultTimeout(18000)
 p.on('pageerror',e=>console.log('ERROR',e.message,e.stack.slice(0,250)))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,350))})
 await p.goto(pathToFileURL(path.resolve(__dirname,process.argv.includes('--preview')?'preview.html':'../The Loop Walkthrough.html')).href,{timeout:60000})
 await p.waitForTimeout(2000)
 const snap=async n=>p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:90,timeout:30000})
 const assert=require('assert')
 await p.click('#optionsRink')
 const namesSwitch=p.getByRole('switch',{name:'Character names'})
 assert(!await namesSwitch.isChecked())
 await namesSwitch.check()
 await p.reload()
 await p.click('#optionsRink')
 assert(await namesSwitch.isChecked())
 await p.click('#deskBack')
 await p.click('#startRink');await p.waitForSelector('#cards button')
 const cards=await p.locator('#cards button').allInnerTexts()
 console.log(cards)
 const names=['Neil','Billy','Scott','Mike','Styan','Michelle','Rhonda','Stephanie']
 const guests=['Jeff B','Brad S','Steve K','Aaron H','Jeff R','Crissy R','Michelle J.',
  'Aaron W','Eric S','Bren M','Robin Y','Shannon M','Jamie B','Jodie B','Debbie P','Chris R','Scott L','Shannon C','Darcy C','Bubba']
 assert.equal(cards.length,names.length)
 for(const [i,name] of names.entries()){
  assert(cards[i].toLowerCase().includes(name==='Michelle'?'michelle s.':name.toLowerCase()))
  assert(cards[i].toLowerCase().includes(name==='Mike'?'rental':'speed'))
 }
 if(!process.argv.includes('--preview'))await snap('updated-roster')
 await p.keyboard.press('1');assert(await p.evaluate(()=>desk.skater().name==='Neil'&&wallet.name==='Neil'))
 for(const [i,name] of names.entries()){
  if(i){await p.keyboard.press('c');await p.keyboard.press(String(i+1))}
  const others=await p.evaluate(()=>{
   friends.update(0)
   return scene.children.filter(c=>c.visible&&c.userData.activity&&c.children.some(s=>
    s.isSprite&&s.visible&&s.position.y>1.5&&s.layers.test(cam.layers)&&!s.layers.test(mirror.layers)
   )).map(c=>c.name).sort()
  })
  assert.deepStrictEqual(others,[...names.filter(n=>n!==name),...guests].sort())
 }
 const models=require('./skaters.json')
 const ankles=Object.fromEntries(names.map(name=>[name,models[name].rest
  .map(([x,y,z],index)=>({x,y,z,index})).filter(j=>j.z>0&&j.z<.2&&j.y===0)]))
 const results=await p.evaluate(ankles=>{
  const jeff=scene.getObjectByName('Jeff B')
  const crowd=friends.skaters()
  const twins=['Jamie B','Jodie B'].map(name=>scene.getObjectByName(name))
  const people=crowd.filter(c=>desk.roster.some(r=>r.name===c.name))
  const diners=new Set(),players=new Set(),orders=new Set(),shared=new Set(),rested=new Set()
  const chairs=seats.filter(s=>!s.bench)
  let spills=0,fallen=false,jeffSkating=0
  const visits=people.map(()=>new Set()),angles=people.map(()=>0)
  const poses=people.map(c=>c.children[0].material.uniforms.bones.value.map(m=>m.clone()))
  const rhonda=people.find(c=>c.name==='Rhonda')
  const guard=scene.getObjectByName('Dick'),duties=new Set()
  const falls=people.map(()=>0),down=new Set()
  let warned=false
  let warmed=false,cooled=false
  function checkSpacing(){
   const [a,b]=twins
   const delta=b.position.clone().sub(a.position)
   if(Math.abs(delta.length()-.82)>.01||Math.abs(delta.dot(a.getWorldDirection(new T.Vector3())))>.01)
    throw Error('The Bach twins separated or fell into single file')
   for(const [i,c] of crowd.entries())for(let j=0;j<i;j++){
    const d=c.position.distanceTo(crowd[j].position)
    if(d<.6)throw Error(`${c.name} and ${crowd[j].name} overlapped by ${.62-d} at ${c.position.toArray()}`)
   }
  }
  const breaks=new Set()
  for(let step=0;step<40000;step++){
   const prev=people.map(c=>c.position.clone())
   attendant?.update(.05)
   friends.update(.05)
   checkSpacing()
   if(!step&&crowd.filter(c=>c.userData.activity==='Skating').length>14)throw Error('Crowded opening skate')
   const seated=new Map()
   for(const c of crowd){
    const {activity}=c.userData
    breaks.add(activity)
    if(activity==='Resting'&&seats.some(s=>s.bench&&s.reserved&&Math.hypot(s.x-c.position.x,s.z-c.position.z)<.01))
     rested.add(c.name)
    if(activity==='Arcade')players.add(c.name)
    const food=c.children[0].children.find(o=>['Pizza','Soda','Popcorn'].includes(o.name))
    if(food)orders.add(food.name)
    if(activity==='Arcade'&&food)throw Error(c.name+' took food to the arcade')
    if(activity!=='Eating'||!food)continue
    const chair=chairs.findIndex(s=>Math.hypot(s.x-c.position.x,s.z-c.position.z)<.01)
    if(chair<0)continue
    if(!chairs[chair].reserved)throw Error('Diner is using an unreserved seat')
    diners.add(c.name)
    if(seated.has(chair^1)){
     shared.add(seated.get(chair^1));shared.add(c.name)
    }
    seated.set(chair,c.name)
   }
   if(jeff.userData.fall===1&&!fallen){spills++;fallen=true}
   if(jeff.userData.activity==='Skating')jeffSkating+=.05
   if(!jeff.userData.fall)fallen=false
   const {x:gx,z:gz}=guard.position
   if(!clearFloor(gx,gz))throw Error('Guard left the floor plan')
   if(guard.userData.duty==='DJ booth'&&gx<5&&gz>22)duties.add('booth')
   if(guard.userData.duty==='Back room'&&gz<5&&gx<10)duties.add('back')
   if(guard.userData.duty==='Skating'&&duties.has('back')&&gz>30)duties.add('returned')
   if(guard.getObjectByName('Guard warning').visible)warned=true
   const heat=rhonda.children[0].material.uniforms.warmth.value
   if(rhonda.userData.activity==='Skating'&&heat>.95)warmed=true
   if(warmed&&rhonda.userData.activity==='DJ booth'&&heat<.1)cooled=true
   for(const [i,c] of people.entries()){
    const {x:X,y:Y,z:Z}=c.position,activity=c.userData.activity
    if(c.userData.fall===1&&!down.has(c)){
     falls[i]++;down.add(c)
    }else if(!c.userData.fall)down.delete(c)
    const sitting=seats.some(s=>s.reserved&&activity===(s.bench?'Resting':'Eating')&&Math.hypot(s.x-X,s.z-Z)<=1.06)
    if(!sitting&&(!clearFloor(X,Z)||Math.abs(Y-level(X,Z))>.001)||Math.hypot(X-prev[i].x,Z-prev[i].z)>.27*skateSpeedScale)
     throw Error(`${c.name} left the route at ${X},${Z}`)
    visits[i].add(activity)
    if(activity==='Skating'){
     const angle=p=>Math.atan2(p.z-(N+S)/2,p.x-(L+R)/2)
     const change=angle(c.position)-angle(prev[i])
     angles[i]+=Math.atan2(Math.sin(change),Math.cos(change))
    }
   }
  }
  for(const stop of ['Concessions','Arcade','Resting','Restroom'])if(!breaks.has(stop))throw Error('Missing break: '+stop)
  const visitors=crowd.filter(c=>!twins.includes(c))
  for(const c of visitors)if(!diners.has(c.name)||!shared.has(c.name)||!players.has(c.name))
   throw Error(c.name+' missed a shared meal or arcade stop')
  if(orders.size!==3)throw Error('Missing snacks: '+[...orders])
  for(const c of visitors)if(!rested.has(c.name))throw Error(c.name+' never rested on a bench')
  if(!cooled)throw Error('Rhonda’s shirt did not warm up on the rink and cool off at the mixer')
  if(!warned||duties.size!==3)throw Error('Incomplete skate guard patrol: '+[...duties])
  const rentals=falls[people.findIndex(c=>c.name==='Mike')]
  // Jeff now spends part of the simulation off the rink. Compare falls per skating second.
  if(spills<35*jeffSkating/1000||spills<=rentals)throw Error('Expected frequent falls and recovery for Jeff: '+spills)
  if(falls.some((n,i)=>!n||people[i].name!=='Mike'&&n>=rentals))
   throw Error('Expected more falls on rentals and recovery between falls: '+falls)
  speedCourse.visible=true
  const cones=speedCourse.children.map(c=>c.position)
  const insideEdge=Math.max(...cones.map(p=>Math.abs(p.x-(L+R)/2)))
  const north=Math.min(...cones.map(p=>p.z)),south=Math.max(...cones.map(p=>p.z))
  const lines=people.map(c=>({name:c.name,rating:desk.roster.find(r=>r.name===c.name).speed,min:Infinity,max:0,distance:0}))
  const feet=people.map(()=>({left:null,right:[]}))
  for(let step=0;step<3600;step++){
   const prev=people.map(c=>c.position.clone())
   friends.update(.05)
   checkSpacing()
   if(guard.userData.duty!=='DJ booth'||guard.position.x>=5||guard.position.z<22||guard.position.z>=25.25)
    throw Error('Guard left the booth during Speed Skate')
   if(guard.getObjectByName('Guard warning').visible)throw Error('Guard interrupted Speed Skate')
   for(const [i,c] of people.entries()){
    const {x,z}=c.position,pace=prev[i].distanceTo(c.position)/.05
    if((!clearFloor(x,z)&&c.userData.activity!=='Standing up')||pace>9*skateSpeedScale)throw Error(`${c.name} jumped or left the route at step ${step}: ${pace} m/s`)
    if(!['Skating','Rolling','Standing up'].includes(c.userData.activity))throw Error(c.name+' stayed on break during Speed Skate')
    if(step<60)continue
    if(c.userData.activity!=='Skating'){
     if(step>600)throw Error(`${c.name} missed the speed skate`)
     continue
    }
    if(step<120)continue
    if(racePlan){
     const p=desk.roster.find(r=>r.name===c.name)
     const track=racePlan[p.speed+p.style+p.smoothness>=racePlan.cutoff?'advanced':'developing']
     const radius=Math.hypot(x-track.x,z-T.MathUtils.clamp(z,track.n,track.s))
     if(Math.abs(radius-track.r)>.62)throw Error(`${c.name} missed the planned racing line at step ${step}: ${radius} vs ${track.r}`)
     if(step>2400)lines[i].distance+=pace*.05
     continue
    }
    const clearance=Math.hypot(x-(L+R)/2,Math.max(0,north-z,z-south))-insideEdge
    if(clearance<.9||clearance>3.25)throw Error(`${c.name} missed the racing line at ${x},${z}`)
    if(step>2400&&(z<north||z>south)&&Math.abs(x-(L+R)/2)>insideEdge){
     lines[i].min=Math.min(lines[i].min,clearance)
     lines[i].max=Math.max(lines[i].max,clearance)
     const {bones,focus}=c.children[0].material.uniforms
     if(focus.value!==1)throw Error(`${c.name} lost the racing expression`)
     for(const joint of ankles[c.name]){
      const foot=new T.Vector3(joint.x,joint.y,joint.z).applyMatrix4(bones.value[joint.index])
      if(joint.x<0)feet[i].right.push(foot.x)
      else if(!feet[i].left)feet[i].left=foot
      else if(foot.distanceTo(feet[i].left)>.001)throw Error(`${c.name} moved the inside skate on a bend`)
     }
    }
    if(step>2400)lines[i].distance+=pace*.05
   }
  }
  if(!racePlan&&lines.some(line=>line.min>1.5||line.max<2.7))
   throw Error('Expected varied inside and outside turns: '+JSON.stringify(lines))
  if(!racePlan&&feet.some(f=>!f.left||Math.max(...f.right)-Math.min(...f.right)<.2))throw Error('Missing outside push on a bend')
  // Compare rating groups so one fall or a blocked pass doesn't decide the result.
  const ratings=[...new Set(lines.map(l=>l.rating))]
  const average=rating=>{
   const group=lines.filter(l=>l.rating===rating)
   return group.reduce((sum,l)=>sum+l.distance,0)/group.length
  }
  for(const a of ratings)for(const b of ratings){
   if(a>b&&average(a)-average(b)<30*(a-b))
    throw Error(`Expected a clear speed advantage for rating ${a} over ${b}: ${JSON.stringify(lines)}`)
  }
  speedCourse.visible=false
  for(let i=0;i<60;i++)friends.update(.05)
  const before=people.map(c=>c.position.clone())
  friends.update(.05)
  if(people.some((c,i)=>before[i].distanceTo(c.position)>.27*skateSpeedScale))throw Error('Speed boost persisted after the song')
  return people.map((c,i)=>({
   name:c.name,stops:[...visits[i]],turns:angles[i]/(2*Math.PI),
   animated:c.children[0].material.uniforms.bones.value.some((m,j)=>!m.equals(poses[i][j]))
  }))
 },ankles)
 for(const result of results){
  assert(result.animated&&result.turns< -1,result.name+' should animate and skate counterclockwise')
  for(const stop of ['DJ booth','Arcade','Concessions','Skating'])assert(result.stops.includes(stop),result.name+' missed '+stop)
 }
 await p.reload()
 await p.click('#optionsRink');await namesSwitch.uncheck();await p.click('#deskBack')
 await p.click('#startRink');await p.click('#cards button:first-child')
 assert(await p.evaluate(()=>{
  friends.update(0)
  const actors=scene.children.filter(c=>c.userData.activity)
  return actors.length===desk.roster.length-1+friends.guests.length&&actors.every(c=>!c.children.some(s=>s.isSprite&&s.visible))
 }))
 await p.evaluate(()=>{
  jump(3)
  const skater=friends.skaters()[0],p=skater.position
  for(let i=0;i<600&&!(p.x>17.9&&p.z>45&&p.z<55);i++)friends.update(.05)
  if(p.x<=17.9||p.z<=45||p.z>=55)throw Error('Missing skater on east straight')
  const lane=p.x
  x=lane+.53;z=p.z-.68
  const startX=x
  let deflection=0
  for(let i=0;i<30;i++){
   glideZ=5;z+=glideZ*.05
   friends.update(.05)
   if(!skater.visible||Math.hypot(p.x-x,p.z-z)<.6||!free(x,z))throw Error('Player passed through skater or wall')
   deflection=Math.max(deflection,Math.abs(p.x-lane))
  }
  if(z<=p.z||deflection<.025||x<=startX||Math.abs(p.x-lane)>.08||skater.userData.fall||friends.stumble(desk.skater(),0,false))
   throw Error('Expected both skaters to brush aside, pass and recover')
  x=p.x;z=p.z-.68;glideX=0;glideZ=5
  friends.update(.05)
  let playerFall=0
  for(let i=0;i<50;i++){
   playerFall=friends.stumble(desk.skater(),.05,false)
   friends.update(.05)
   if(i===12&&(playerFall!==1||skater.userData.fall!==1))
    throw Error('A head-on hit should knock both skaters down')
  }
  if(playerFall||skater.userData.fall)throw Error('Both skaters should get up after a collision')
 })
 console.log('Skater choices, laps, floor clearance, activity rotations and collisions passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,750));process.exitCode=1})
