const assert=require('node:assert/strict'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.join(require('node:os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript(()=>{
   window.AudioContext=window.webkitAudioContext=undefined
   window.Audio=class extends EventTarget{
    paused=true
    pause(){this.paused=true;this.onpause?.();this.dispatchEvent(new Event('pause'))}
    play(){this.paused=false;this.onplaying?.();this.dispatchEvent(new Event('play'));return Promise.resolve()}
   }
  })
  await page.route('**/music-fixture/**',route=>route.fulfill({body:Buffer.alloc(10)}))
  const file=process.argv.includes('--preview')?path.join(__dirname,'preview.html'):path.resolve(__dirname,'..','The Loop Walkthrough.html')
  await page.goto(pathToFileURL(file).href)
  await page.evaluate(()=>{
   queue([
    {name:'Limbo.mp3',category:'GAME',url:'https://loop.test/music-fixture/limbo'},
    ...['one','two','three'].map(name=>({name:name+'.mp3',category:'SPEED SKATE',url:'https://loop.test/music-fixture/'+name})),
    {name:'Jam.m4a',category:'JAM SKATE',url:'https://loop.test/music-fixture/jam'}
   ])
   openStudio()
  })
  assert.equal(await page.locator('[data-category="SLOW SKATE"]').isDisabled(),true)
  await page.evaluate(()=>begin())
  assert.equal(await page.evaluate(()=>current.category),'JAM SKATE')
  assert.deepEqual(await page.evaluate(()=>[musicCategory,playingCategory(),speedCourse.visible,house.value]),['ALL SKATE',null,false,.4])
  await page.evaluate(()=>{
   const random=Math.random
   try{
    Math.random=()=>.25
    document.querySelector('[data-category="GAME"]').click()
   }finally{Math.random=random}
  })
  assert.deepEqual(await page.evaluate(()=>[current.name,list.length,player.paused]),['Limbo.mp3',1,false])
  assert.equal(await page.evaluate(()=>house.value),1)
  assert.equal(await page.evaluate(()=>mats.get('#a48c70glow').color.equals(new T.Color('#a48c70'))),true)
  await page.locator('#transport button').nth(2).click()
  assert.equal(await page.evaluate(()=>house.value),.1)
  await page.locator('#transport button').nth(1).click()
  assert.equal(await page.evaluate(()=>house.value),1)
  await page.evaluate(()=>{player.onended();player.dispatchEvent(new Event('ended'))})
  assert.equal(await page.evaluate(()=>current.name),'Limbo.mp3')
  await page.locator('[data-category="SPEED SKATE"]').click()
  assert.equal(await page.evaluate(()=>house.value),.8)
  assert.equal(await page.evaluate(()=>mats.get('#a48c70glow').color.equals(new T.Color('#a48c70').multiplyScalar(.8))),true)
  assert.deepEqual(await page.evaluate(()=>speedCourse.visible&&speedCourse.children.map(({position:p})=>
   [p.x,p.z,p.y===level(p.x,p.z)])),[[4.8,35.125,true],[4.8,60.125,true],[14.95,35.125,true],[14.95,60.125,true]])
  const played=await page.evaluate(()=>{
   const names=[current.name]
   next();names.push(current.name);next();names.push(current.name)
   return names
  })
  assert.deepEqual(played.slice().sort(),['one.mp3','three.mp3','two.mp3'])
  assert.equal(await page.locator('[data-category="SPEED SKATE"]').getAttribute('aria-pressed'),'true')
  await page.evaluate(()=>{
   requestSong(catalog.find(song=>song.category==='GAME'))
   next()
  })
  assert.equal(await page.evaluate(()=>current.category),'GAME')
  assert.equal(await page.evaluate(()=>house.value),1)
  assert.equal(await page.evaluate(()=>speedCourse.visible),false)
  await page.evaluate(()=>next())
  assert.equal(await page.evaluate(()=>current.category),'SPEED SKATE')
  assert.equal(await page.evaluate(()=>house.value),.8)
  await page.evaluate(()=>previous())
  assert.equal(await page.evaluate(()=>house.value),1)
  await page.evaluate(()=>next())
  assert.equal(await page.evaluate(()=>house.value),.8)
  await page.evaluate(()=>{
   requestSong(catalog.find(song=>song.category==='GAME'))
   future.push(catalog.find(song=>song.category==='GAME'))
   player.currentTime=23
  })
  const before=await page.evaluate(()=>current.name)
  await page.locator('[data-category="ALL SKATE"]').click()
  assert.deepEqual(await page.evaluate(()=>[current.name,player.currentTime,player.paused,house.value,speedCourse.visible,requests.length,future.length]),
   [before,23,false,.4,false,1,1])
  assert.deepEqual(await page.evaluate(()=>{next();return [current.category,playingCategory(),house.value]}),['GAME',null,.4])
  await page.locator('[data-category="JAM SKATE"]').click()
  assert.equal(await page.evaluate(()=>playingCategory()),'JAM SKATE')
  assert.deepEqual(await page.evaluate(()=>[house.value,speedCourse.visible]),[.1,false])
  assert.deepEqual(await page.evaluate(()=>[current.name,requests.length,future.length,past.length]),['Jam.m4a',0,0,0])
  await page.locator('[data-category=""]').click()
  assert.equal(await page.evaluate(()=>list.length),5)
  assert.deepEqual(await page.evaluate(()=>{
   const files=['ALL SKATE','JAM SKATE','JAM SKATE','SPEED SKATE'].map((category,i)=>({
    category,name:i+'.mp3',url:'https://loop.test/music-fixture/'+i
   }))
   queue(files,true,true)
   const first=current.category
   player.onended()
   const second=current.category
   queue([files[0]],true,true)
   return [first,second,current]
  }),['JAM SKATE','ALL SKATE',null])
  await page.evaluate(()=>{
   queue([
    {name:'A.mp3',category:'ALL SKATE',url:'https://loop.test/music-fixture/a'},
    {name:'B.m4a',category:'All Skate',url:'https://loop.test/music-fixture/b'},
    {name:'Race.mp3',category:'SPEED SKATE',url:'https://loop.test/music-fixture/race'}
   ],true)
  })
  assert.deepEqual(await page.evaluate(()=>[list.length,catalog.length,list.includes(current),speedCourse.visible]),[2,3,true,false])
  await page.locator('[data-category="SPEED SKATE"]').click()
  await page.locator('[data-category="ALL SKATE"]').click()
  assert.deepEqual(await page.evaluate(()=>{
   const names=[current.name]
   djPanel.close();guestPick('Neil')
   if(current.name!==names[0]||guestPlaying)throw Error('Menu playback unlocked guest DJs')
   player.onended();names.push(current.name)
   player.onended();openStudio()
   return [names.sort(),list.includes(current),house.value,speedCourse.visible]
  }),[['A.mp3','B.m4a'],true,.4,false])
  await page.locator('[data-category=""]').click()
  assert.equal(await page.evaluate(()=>list.length),3)
  await page.evaluate(()=>{
   queue([{name:'Slow.mp3',category:'SLOW SKATE',url:'https://loop.test/music-fixture/slow'}])
  })
  assert.equal(await page.locator('[data-category="SLOW SKATE"]').isDisabled(),false)
  await page.locator('[data-category="SLOW SKATE"]').click()
  assert.equal(await page.evaluate(()=>current.name),'Slow.mp3')
  const deskResult=await page.evaluate(()=>{
   djPanel.close()
   queue([
    {name:'Limbo.mp3',category:'GAME',url:'https://loop.test/music-fixture/limbo'},
    {name:'Regular.mp3',category:'REGULAR',url:'https://loop.test/music-fixture/regular'}
   ])
   x=2.04;z=23.56
   scene.updateMatrixWorld(true)
   const point=categoriesFace.localToWorld(new T.Vector3(.84*(1.5/categoryButtons.length-.5),0,0))
   cam.clearViewOffset();cam.zoom=1;cam.updateProjectionMatrix()
   cam.position.set(x,1.62,z);cam.lookAt(point);cam.updateMatrixWorld()
   const hit=studioTarget()
   const random=Math.random
   try{
    Math.random=()=>.25
    hit?.run()
   }finally{Math.random=random}
   return [hit?.label,current?.name]
  })
  assert.deepEqual(deskResult,['Game · Shuffle','Limbo.mp3'])
  // Leave the mixer on regular music for the first booth visit.
  await page.evaluate(()=>shuffleCategory('REGULAR'))
  await page.click('#startRink')
  await page.click('#cards button:first-child')
  const selection=await page.evaluate(()=>{
   friends.update(0)
   const dj=scene.children.find(c=>c.userData.activity==='DJ booth')
   const opening=current
   for(let i=0;i<130;i++)friends.update(.05)
   if(current!==opening||guestPlaying)throw Error('Guest DJ interrupted the opening song')
   player.pause();begin();guestPick('Mike')
   if(current!==opening||guestPlaying)throw Error('Resume unlocked guest DJs')
   player.onended();player.dispatchEvent(new Event('ended'))
   jump(5);demo.start()
   guestPick(dj.name)
   if(current!==opening||guestPlaying)throw Error('An NPC changed the music after the first song')
   guestPick(desk.skater().name)
   const pick=[current.category,house.value,guestNotice.textContent.includes(desk.skater().name)]
   demo.stop()
   const stillPlaying=current.category
   player.onended()
   return [pick,stillPlaying,current.category,house.value,musicCategory]
  })
  assert.deepEqual(selection,[['GAME',1,true],'GAME','REGULAR',.1,'REGULAR'])
  const contest=await page.evaluate(()=>{
   const pole=scene.getObjectByName('Limbo pole'),banner=document.querySelector('#limboResult')
   const game=catalog.find(song=>song.category==='GAME')
   const advance=n=>{for(let i=0;i<n;i++)limbo.update(.05)}
   spinSong({...game,name:'Other.mp3'});advance(1)
   if(limbo.active)throw Error('Unrelated game started Limbo')
   for(let i=0;i<600;i++){
    friends.update(.05)
    for(const g of friends.skaters()){
     if(!['Standing up','Rolling','Skating'].includes(g.userData.activity))throw Error(g.name+' stayed on break during a game')
     if(g.children[0].children.some(o=>['Soda','Pizza','Popcorn'].includes(o.name)))throw Error(g.name+' kept a snack during a game')
    }
   }
   if(friends.skaters().some(g=>g.userData.activity!=='Skating'||level(g.position.x,g.position.z)!==-D))
    throw Error('All skaters should be on the rink during a game')
   const guard=scene.getObjectByName('Dick')
   for(let i=0;i<320;i++){
    x=guard.position.x+(guard.position.x<(L+R)/2?2:-2);z=guard.position.z;glideX=6*skateSpeedScale
    friends.update(.05)
    if(guard.getObjectByName('Guard warning').visible)throw Error('Guard interrupted a game')
   }
   shuffleCategory('REGULAR')
   // The guard may still be on a scheduled booth break when the game ends.
   for(let i=0;i<3600&&!guard.getObjectByName('Guard warning').visible;i++){
    x=guard.position.x+(guard.position.x<(L+R)/2?2:-2);z=guard.position.z;glideX=6*skateSpeedScale
    friends.update(.05)
   }
   if(!guard.getObjectByName('Guard warning').visible)throw Error('Guard ignored fast skating')
   glideX=0
   jump(0);shuffleCategory('REGULAR');requestSong(game,true);advance(10)
   if(limbo.joined||!limbo.active||x!==places[0][0]||z!==places[0][1])throw Error('Limbo took over the entrance')
   jump(5);advance(1)
   if(limbo.joined||!inStudio())throw Error('Limbo blocked the booth')
   const billy=scene.getObjectByName('Billy'),start=billy.position.clone()
   const holders=desk.roster.filter(r=>r!==desk.skater()&&Math.abs(scene.getObjectByName(r.name).position.z-(N+S)/2)<1)
   if(!pole.visible||start.z<(N+S)/2+7||holders.length!==2||
      !holders.every(r=>['Michelle','Rhonda','Stephanie'].includes(r.name)))throw Error('Incorrect Limbo lineup')
   player.pause();advance(80)
   if(!billy.position.equals(start))throw Error('Limbo moved during pause')
   begin();advance(55)
   player.onended()
   const early=banner.textContent
   if(limbo.active||pole.visible||current.category!=='REGULAR')throw Error('Failed to restore shuffle')
   function approach(){
    x=(L+R)/2;z=(N+S)/2+7
    requestSong(game,true);advance(1)
    z-=1;advance(1)
    if(!limbo.joined)throw Error('Approaching the pole did not join')
   }
   approach()
   const neil=scene.getObjectByName('Neil')
   limbo.key({code:'Escape'})
   advance(1)
   if(limbo.joined||!limbo.active||neil.visible)throw Error('Escape failed to leave the game')
   approach()
   const entered=friends.guests.map(r=>scene.getObjectByName(r.name)).filter(c=>Math.abs(c.position.x-(L+R)/2)<1&&c.position.z>(N+S)/2+7)
   const guestCount=entered.length
   if(guestCount>3)throw Error('Too many skaters in the Limbo queue')
   advance(196+38*guestCount);limbo.camera()
   const standing=cam.position.clone()
   const startZ=neil.position.z
   if(neil.visible||standing.y<1)throw Error('Incorrect first-person view')
   for(let i=0;i<4;i++)view.dispatchEvent(new WheelEvent('wheel',{deltaY:100}))
   advance(6);limbo.camera()
   if(Math.abs(startZ-neil.position.z-.6)>.001)throw Error('Player approach should be 2 m/s')
   if(cam.position.y>=standing.y-.04||cam.position.z>=standing.z)throw Error('Wheel or automatic glide failed')
   advance(2)
   for(const [code,speed] of [['KeyW',3],['KeyS',1]]){
    const z=neil.position.z
    limbo.key({code,preventDefault(){}})
    advance(10);keys.delete(code)
    if(Math.abs(z-neil.position.z-speed*.5)>.001)throw Error('Wrong approach speed for '+code)
   }
   keys.add('Space');advance(13);limbo.camera()
   if(cam.position.y>standing.y-.4||cam.position.y<=-D)throw Error('Ducking failed or went below floor')
   keys.delete('Space');advance(3);keys.add('Space');advance(10);limbo.camera()
   if(Math.abs(cam.position.y-standing.y)>.001)throw Error('Second duck interrupted the rise')
   advance(8);limbo.camera()
   if(Math.abs(cam.position.y-standing.y)>.001)throw Error('Holding Space repeated the duck')
   keys.clear();advance(22)
   keys.add('Space');advance(17)
   if(!document.querySelector('#limboScore').textContent.includes('Neil · Clear!'))throw Error('Full duck did not clear pole')
   keys.clear()
   let returning=0
   for(let i=0;i<145;i++){
    advance(1);limbo.camera()
    if(!neil.visible)continue
    cam.updateMatrixWorld()
    for(const h of [0,1.8]){
     const point=neil.position.clone()
     point.y+=h;point.project(cam)
     if(Math.abs(point.x)>1||Math.abs(point.y)>1||Math.abs(point.z)>1)throw Error('Skater disappeared on return')
    }
    if(cam.position.y<=-D||Math.abs(neil.position.y+D)>.001)throw Error('Return below rink')
    returning++
   }
   if(returning<100||neil.position.z<(N+S)/2+15)throw Error('Did not return to the back of the line')
   // Tall guests may already be on the elimination side before Neil's first turn.
   const out=new Set(entered.filter(c=>c.position.x>(L+R)/2+5).map(c=>c.name)),heights=new Set()
   heights.add(132)
   scene.updateMatrixWorld()
   const down=new T.Raycaster(new T.Vector3((L+R)/2,6,(N+S)/2),new T.Vector3(0,-1,0))
   down.camera=cam
   const ceiling=Math.min(...down.intersectObjects(scene.children,true).map(hit=>hit.point.y).filter(y=>y>3))
   if(!Number.isFinite(ceiling))throw Error('Missing rink ceiling')
   for(let i=0;i<3200&&limbo.active;i++){
    advance(1)
    if(limbo.joined){
     limbo.camera()
     if(cam.position.y>=ceiling||cam.position.y<=-D)throw Error('Limbo camera left the rink during round transition')
    }
    const score=document.querySelector('#limboScore').textContent
    const hit=score.match(/\n([^\n]+) · Hit the pole/)
    if(hit)out.add(hit[1])
    if(score.includes('Line up!'))heights.add(Number(score.match(/(\d+) cm/)[1]))
   }
   if(limbo.active||pole.visible||neil.visible)throw Error('Contest did not finish')
   return {early,winner:banner.textContent,out:[...out],heights:[...heights],guestCount}
  })
  assert.match(contest.early,/Billy wins!.*132 cm/)
  assert.match(contest.winner,/wins!.*cm cleared/)
  assert.equal(contest.out.length,6+contest.guestCount)
  assert(contest.out.includes('Neil'))
  assert(contest.heights.length>=3&&contest.heights.every((h,i)=>h===132-10*i))
  await page.evaluate(()=>{
   const button=document.querySelector('#shootDuck'),score=document.querySelector('#limboScore')
   const gauge=document.querySelector('#duckBalance'),needle=gauge.firstElementChild
   const advance=n=>{for(let i=0;i<n;i++)limbo.update(.025)}
   function approach(){
    x=(L+R)/2;z=(N+S)/2+7
    openStudio();button.click();advance(1)
    if(limbo.joined||!limbo.active||scene.getObjectByName('Limbo pole').visible)throw Error('Wrong game at approach')
    z-=1;advance(1)
    if(!limbo.joined||!score.textContent.includes('Press Space'))throw Error(score.textContent)
   }
   approach()
   if(!score.textContent.includes('Practice'))throw Error('Missing track should offer practice')
   limbo.reset()
   function game(roll){
    const random=Math.random
    try{
     Math.random=()=>roll
     document.querySelector('[data-category="GAME"]').click()
    }finally{Math.random=random}
    advance(1)
   }
   game(.75)
   const twins=['Jamie B','Jodie B'].map(n=>scene.getObjectByName(n))
   if(twins[0].position.distanceTo(twins[1].position)>1)throw Error('Twins separated during Shoot the Duck')
   if(!score.textContent.includes('SHOOT THE DUCK')||current.name!=='Regular.mp3'||house.value!==1)throw Error('Missing Girls forced Limbo')
   game(.25)
   if(twins[0].position.distanceTo(twins[1].position)>1.45)throw Error('Twins separated during Limbo')
   if(!scene.getObjectByName('Limbo pole').visible||current.name!=='Limbo.mp3')throw Error('Game did not select Limbo')
   const girls='Beasty Boys- girls.mp3'
   queue([{name:girls,category:'GAME',url:'https://loop.test/music-fixture/girls'},
    {name:'Limbo Rock.mp3',category:'GAME',url:'https://loop.test/music-fixture/limbo'}])
   game(.75)
   if(!score.textContent.includes('SHOOT THE DUCK')||current.name!==girls)throw Error('Game did not select Girls')
   approach()
   if(current.name!==girls||player.paused||house.value!==1||score.textContent.includes('Practice'))throw Error('Wrong DJ selection')
   const space=()=>document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true,cancelable:true}))
   const actor=friends.actorFor(desk.skater())
   const height=actor.clearance().height
   space();advance(25);limbo.camera()
   if(gauge.hidden||actor.clearance().height>height-.25||tricks.active)throw Error('Expected one-skate crouch instead of a jump')
   player.pause()
   const paused=needle.style.left
   advance(120)
   if(needle.style.left!==paused||gauge.hidden)throw Error('Balance changed during pause')
   begin();advance(200)
   if(!gauge.hidden||!score.textContent.includes('Fell at')&&!score.textContent.includes('Press Space'))throw Error('Unattended skater never fell')
   advance(100);space()
   for(let i=0;i<400;i++){
    advance(1)
    if(gauge.hidden)throw Error('Corrected skater fell at '+i)
    const tilt=parseFloat(needle.style.left)/50-1
    window.dispatchEvent(new MouseEvent('mousemove',{movementX:Math.round(-tilt/(2*sensitivity))}))
   }
   if(!score.textContent.includes('Best 10.0s'))throw Error(score.textContent)
   limbo.key({code:'Escape'})
   if(limbo.joined||!gauge.hidden||actor.group.visible)throw Error('Duck exit failed')
   spinSong(catalog.find(s=>s.name.startsWith('Limbo')));advance(1)
   if(!scene.getObjectByName('Limbo pole').visible||!document.querySelector('#limboResult').textContent.includes('SHOOT THE DUCK'))throw Error('Game transition failed')
   limbo.reset()
   demo.start()
   spinSong(catalog.find(s=>s.name===girls));advance(100)
   if(!limbo.joined||!gauge.hidden||!score.textContent.includes('Balancing'))throw Error('Automatic skater did not balance')
   player.onended()
   if(limbo.joined||actor.group.visible)throw Error('Automatic skater not released at song end')
   demo.stop()
  })
  console.log('Shoot the Duck: practice, Girls selection, approach, crouch, pause, fall, mouse recovery, exit and Limbo handoff passed')
  const rig=require('./skaters.json').Billy
  await page.evaluate(feet=>{
   queue([{name:'Jam.mp3',category:'JAM SKATE',url:'https://loop.test/music-fixture/jam'}])
   shuffleCategory('JAM SKATE')
   jump(0)
   for(let i=0;i<1600;i++)friends.update(.05)
   const solo=scene.getObjectByName('Jeff B')
   const lines=[]
   const jamie=scene.getObjectByName('Jamie B'),jodie=scene.getObjectByName('Jodie B')
   for(const c of friends.skaters()){
    const {jam,jamLine,jamSlot}=c.userData
    if(!!jam===['Styan','Mike','Michelle J.'].includes(c.name))throw Error('Wrong jam participation: '+c.name)
    if(c===solo||!jam){
     if(jamLine!==-1)throw Error('Unexpected group assignment: '+c.name)
    }else if(c!==jodie)(lines[jamLine]??=[])[jamSlot]=c
   }
   if(lines.length!==6||lines.some(team=>team.length>4||!team.some(c=>friends.guests.some(g=>g.name===c.name))))
    throw Error('Expected six lines with guests and room for a player')
   if(!['Bren M','Robin Y','Shannon M'].every(name=>lines.some(team=>team[0].name===name)))throw Error('Missing jam leaders')
   const line=lines[0]
   const start=line[0].position.clone()
   for(let i=0;i<20;i++){
    friends.update(.05)
    if(jamie.position.distanceTo(jodie.position)>1||jamie.userData.jamLine!==jodie.userData.jamLine)throw Error('Twins separated during Jam Skate')
    if(lines.slice(1).some(team=>team[0].position.distanceTo(line[0].position)<12))throw Error('Jam lines too close')
    for(const team of lines)for(let j=1;j<team.length;j++){
     const gap=team[j].position.distanceTo(team[j-1].position)
     if(gap<1.4||gap>2.1)throw Error('Lost single-file jam spacing: '+gap)
    }
   }
   const pace=start.distanceTo(line[0].position)
   if(pace<4*skateSpeedScale||pace>4.8*skateSpeedScale)throw Error('Unexpected jam pace: '+pace)
   const moves=[]
   for(let i=0;i<200;i++){
    friends.update(.05)
    if(solo.position.z>40&&solo.position.z<55&&Math.abs(solo.position.x-(L+R)/2)>5.6)
     throw Error('Jeff should jam on his own inside the lines')
    const poses=line.map(c=>{
     const bones=c.children[0].material.uniforms.bones.value
     const [right,left]=feet.map(({index,point})=>new T.Vector3(...point).applyMatrix4(bones[index]))
     const gap=left.x-right.x
     if(gap>.55)return 'wide'
     if(gap<-.15){
      if(Math.abs(left.y-right.y)<.38)throw Error('Skates overlap during crossover')
      return left.y<right.y?'front':'back'
     }
    })
    if(poses.some(p=>p!==poses[0]))throw Error('Jam line is out of sync')
    if(poses[0]&&poses[0]!==moves.at(-1))moves.push(poses[0])
   }
   if(!moves.includes('back')||moves.filter(m=>m==='front').length<=moves.filter(m=>m==='back').length||
      moves.some((m,i)=>i&&((m==='wide')===(moves[i-1]==='wide'))))
    throw Error('Expected wide swings alternating with mostly front crossovers: '+moves)
   jump(3)
   const tail=line.at(-1),me=scene.getObjectByName('Neil')
   // Don't teleport into a passing skater and start the join attempt knocked down.
   for(let i=0;i<1000;i++){
    const {x,z}=tail.position
    if(x>16&&z>48&&z<53&&!friends.skaters().some(g=>Math.hypot(g.position.x-x-2,g.position.z-z-2)<1.2))break
    friends.update(.05)
   }
   keys.add('KeyW')
   x=tail.position.x+2;z=tail.position.z+2;glideZ=-5
   friends.update(.05)
   if(friends.jamming)throw Error('Joined while passing alongside')
   x=tail.position.x;glideZ=5
   friends.update(.05)
   if(friends.jamming)throw Error('Joined while moving away')
   glideZ=-5;friends.update(.05)
   if(!friends.jamming)throw Error('Could not join behind the last skater')
   for(let i=0;i<500;i++){
    friends.update(.05);friends.jamCamera()
    const gap=me.position.distanceTo(tail.position)
    if(!me.visible||me.position.x!==x||me.position.z!==z||gap<1.3||gap>2.8)
     throw Error('Lost the back of the jam line: '+gap)
    if(i>40&&feet.some(({index})=>!me.children[0].material.uniforms.bones.value[index].equals(tail.children[0].material.uniforms.bones.value[index])))
     throw Error('Player crossovers out of sync')
   }
   const initial=cam.position.clone(),heading=yaw
   view.dispatchEvent(new MouseEvent('mousedown',{button:0}))
   window.dispatchEvent(new MouseEvent('mousemove',{movementX:140,movementY:-90}))
   window.dispatchEvent(new MouseEvent('mouseup'))
   friends.jamCamera()
   const orbited=cam.position.clone()
   if(orbited.y>=initial.y||Math.hypot(orbited.x-initial.x,orbited.z-initial.z)<1||yaw!==heading)
    throw Error('Jam orbit should move the camera without steering the player')
   view.dispatchEvent(new WheelEvent('wheel',{deltaY:-330}))
   friends.jamCamera()
   if(cam.position.distanceTo(orbited)<.5)throw Error('Jam zoom did not move the camera')
   view.dispatchEvent(new MouseEvent('dblclick'))
   friends.jamCamera()
   if(!cam.position.equals(initial)||!friends.jamming)throw Error('Could not restore the jam follow view')
   player.pause();friends.update(.05)
   if(friends.jamming||me.visible)throw Error('Player stuck in the jam line after pause')
   if([...lines.flat(),solo].some(c=>c.userData.jam))throw Error('Jam Skate persisted after pause')
  },rig.feet.map(([index])=>({index,point:rig.rest[index].slice(0,3)})))
  assert.deepEqual(errors,[])
  await page.evaluate(()=>{
   queue([{name:'Slow.mp3',category:'SLOW SKATE',url:'https://loop.test/music-fixture/slow'},
    {name:'Regular.mp3',category:'REGULAR',url:'https://loop.test/music-fixture/regular'}])
   const pairs=[['Neil','Michelle'],['Styan','Stephanie'],['Billy','Rhonda'],['Scott','Crissy R']]
   const palm=(g,side)=>{
    const body=g.children[0],matrix=body.material.uniforms.bones.value[side===1?9:6]
    return body.localToWorld(new T.Vector3(side*.277,0,.665).applyMatrix4(matrix))
   }
   const pressE=()=>document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',bubbles:true}))
   const activities=new Set()
   function step(){
    attendant?.update(.05)
    friends.update(.05)
    for(const g of friends.skaters())if(!g.userData.partner)activities.add(g.userData.activity)
   }
   function approachMichelle(){
    const p=scene.getObjectByName('Michelle').position
    for(let i=0;i<16;i++){
     const angle=i*Math.PI/8
     const u=p.x+1.5*Math.sin(angle),v=p.z+1.5*Math.cos(angle)
     if(!free(u,v))continue
     x=u;z=v;yaw=angle;pitch=0
     if(friends.slow.hint().startsWith('E ·'))return
    }
    throw Error('No invitation approaching Michelle at '+p.x+', '+p.z)
   }
   for(const [roll,style] of [[.1,'Side by side'],[.9,'Face to face']]){
    jump(5);openStudio()
    shuffleCategory('SLOW SKATE')
    const random=Math.random
    try{Math.random=()=>roll;friends.update(0)}finally{Math.random=random}
    if(!document.querySelector('#slowInvite').hidden)throw Error('Remote invitation at the DJ booth')
    djPanel.close()
    for(let i=0;i<600;i++)step()
    if(friends.skaters().some(g=>!g.userData.partner&&level(g.position.x,g.position.z)<0))
     throw Error('An unpaired skater stayed on the floor before Neil joined')
    approachMichelle()
    if(!friends.slow.hint().includes(roll<.5?'Ask Michelle S.':'Michelle S.:'))throw Error('Wrong invitation')
    yaw+=Math.PI
    if(friends.slow.toggle())throw Error('Invited Michelle while looking away')
    yaw-=Math.PI
    pressE()
    if(!friends.slow.joined)throw Error('Could not join face to face')
    const asker=scene.getObjectByName(roll<.5?'Neil':'Michelle')
    let asked=false
    for(let i=0;i<900;i++){
     step()
     if(asker.children.some(c=>c.isSprite&&c.visible&&c.scale.x>3))asked=true
    }
    if(!asked)throw Error('Missing invitation bubble')
    const singles=friends.skaters().filter(g=>!g.userData.partner)
    if(scene.getObjectByName('Jamie B').position.distanceTo(scene.getObjectByName('Jodie B').position)>1)
     throw Error('Twins separated during Slow Skate')
    if(singles.length!==friends.guests.length||singles.some(g=>level(g.position.x,g.position.z)<0))
     throw Error('An unpaired skater stayed on the floor')
    const beforeStep=pairs.map(names=>names.map(n=>scene.getObjectByName(n).position.clone()))
    friends.update(.05)
    {
     const pace=pairs[0].map((name,i)=>{
      const g=scene.getObjectByName(name)
      return g.position.clone().sub(beforeStep[0][i]).dot(g.getWorldDirection(new T.Vector3()))
     })
     if(pace[0]*pace[1]>=0)throw Error('Partners should glide forward and backward together')
    }
    for(const [first,second] of pairs){
     const a=scene.getObjectByName(first),b=scene.getObjectByName(second)
     const expected=first==='Neil'?'Face to face':style
     if(a.userData.partner!==second||b.userData.partner!==first||a.userData.activity!==expected||b.userData.activity!==expected)
      throw Error('Wrong Slow Skate pair or style: '+first+' '+a.userData.activity)
     const side=expected==='Side by side'
     if(Math.cos(a.rotation.y-b.rotation.y)*(side?1:-1)<.98)throw Error('Incorrect partner headings')
     if(palm(a,1).distanceTo(palm(b,-1))>.01||!side&&palm(a,-1).distanceTo(palm(b,1))>.01)
      throw Error('Hands separated: '+first+' and '+second)
    }
    const turns=pairs.map(()=>0)
    const angles=()=>pairs.map(([name])=>{
     const p=scene.getObjectByName(name).position
     return Math.atan2(p.z-(N+S)/2,p.x-(L+R)/2)
    })
    let previous=angles()
    for(let i=0;i<90;i++){
     for(let j=0;j<10;j++)step()
     const now=angles()
     now.forEach((a,k)=>{const delta=a-previous[k];turns[k]+=Math.atan2(Math.sin(delta),Math.cos(delta))})
     previous=now
    }
    if(turns.some(a=>a>-2*Math.PI))throw Error('Couple did not complete a counterclockwise lap: '+style)
    const neil=scene.getObjectByName('Neil'),before=neil.position.clone()
    player.pause();friends.update(.05)
    if(!friends.slow.joined||!before.equals(neil.position))throw Error('Pause broke the couple')
    begin()
    if(roll===.1){
     pressE()
     if(friends.slow.joined||neil.visible)throw Error('Could not leave Slow Skate')
     for(let i=0;i<600;i++)step()
     const partner=scene.getObjectByName('Michelle')
     if(level(x,z)<0||free(R-.5,rampZ)||level(partner.position.x,partner.position.z)<0)
      throw Error('Unpaired player or partner stayed on the floor')
     jump(3)
     if(level(x,z)<0)throw Error('Rink shortcut bypassed couples-only access')
     approachMichelle();pressE()
     for(let i=0;i<900;i++)step()
     if(partner.userData.partner!=='Neil'||level(x,z)!==-D)throw Error('Could not rejoin after a break')
    }
    requestSong(catalog.find(s=>s.category==='REGULAR'))
    player.onended();friends.update(.05)
    if(friends.slow.joined||[...friends.skaters(),neil].some(g=>g.userData.partner))throw Error('Slow Skate continued after song change')
    if(!free(R-.5,rampZ)||singles.some(g=>g.userData.activity==='Watching'))throw Error('Singles did not return after Slow Skate')
   }
   for(const activity of ['Eating','Arcade','Resting','Restroom','Watching']){
    if(!activities.has(activity))throw Error('Missing Slow Skate outing: '+activity+'; saw '+[...activities])
   }
  })
  console.log('DJ categories, requests, history, house lights, player-only DJ, Slow Skate and Limbo passed',contest)
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
