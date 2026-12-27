const assert=require('node:assert/strict'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.join(require('node:os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
 let server
 try{
  const page=await browser.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('dialog',d=>{errors.push(d.message());d.dismiss()})
  let url=pathToFileURL(path.resolve(__dirname,'../The Loop Walkthrough.html')).href
  if(process.argv.includes('--web')){
   server=require('node:child_process').spawn('python',['-u','-c',"from serve import Page,ThreadingHTTPServer;s=ThreadingHTTPServer(('127.0.0.1',0),Page);print(s.server_port);s.serve_forever()"],{cwd:__dirname,windowsHide:true})
   const port=await new Promise((ok,no)=>{server.stdout.once('data',d=>ok(String(d).trim()));server.once('error',no);server.once('exit',()=>no(Error('Server failed')))})
   url='http://127.0.0.1:'+port+'/'
  }
  for(const admission of [false,true]){
   await page.goto(url+(admission?'?admission=1':''))
   await page.waitForFunction(()=>!document.querySelector('#boot'))
   await page.getByRole('button',{name:'Automatic Mode',exact:true}).click()
   await page.click('#cards button:'+(admission?'last':'first')+'-child')
   assert(await page.evaluate(()=>demo.active))
   assert(await page.locator('#bar').isHidden())
   await page.keyboard.press('Home')
   await page.click('#automaticRink')
   assert(await page.evaluate(()=>demo.active&&!desk.visible()))
   const result=await page.evaluate(admission=>{
    const actor=scene.getObjectByName(desk.skater().name)
    const visits=new Set(),views=new Set()
    if(admission)wallet.cents=25
    let played=false,ate=false,breakTaken=false,glanced=false,handed=false,buzzed=false,crossed=false,closed=false
    const rolls=admission?[.1,.8,.95]:[.05,.5,.2],random=Math.random
    let breaks=0,leaving=false
    for(let i=0;i<12000&&demo.active;i++){
     const a=x,b=z
     swingDoors(.05)
     if(leaving)Math.random=()=>rolls[breaks]
     try{demo.update(.05)}finally{Math.random=random}
     attendant?.update(.05);friends.update(.05);lockers.update(.05)
     if(!demo.active)throw Error('Demo stopped at '+demo.caption+' '+x+','+z)
     if(!clearFloor(x,z)||Math.hypot(x-a,z-b)>.46)throw Error('Blocked or jumped at '+x+','+z)
     if(!visits.has('Skating')&&level(x,z)<0&&z>40)throw Error('Unexpected detour to '+z)
     visits.add(demo.caption.split(' · ')[0])
     if(leaving&&!demo.caption.startsWith('Leaving the rink'))breaks++
     leaving=demo.caption.startsWith('Leaving the rink')
     if(wallet.key&&!visits.has('Skating')&&!/^(Changing into skates|Stepping onto the rink|Rolling onto the rink)/.test(demo.caption))
      throw Error('Expected skating first, got '+demo.caption)
     if(!handed&&!wallet.pass){
      if(!nearKim()||doorTravel||!wallet.buzz)throw Error('Expected ticket handoff at Kim’s window before the doors open')
      handed=true
     }
     if(!closed&&doorTravel)throw Error('Kim opened the wooden exit doors')
     if(rentalDoor.travel&&!buzzed){
      if(!handed||wallet.buzz!==0)throw Error('Rental door opened before Kim buzzed')
      buzzed=true
     }
     if(b<3&&z>=3&&Math.abs(x-23.5)<.5){
      if(!buzzed||rentalDoor.travel!==1)throw Error('Crossed before rental door opened')
      crossed=true
     }
     if(crossed&&!rentalDoor.travel)closed=true
     if(hockey.open){
      if(!played){
       const rod=scene.getObjectByName('Hockey skater 10'),start=rod.position.y
       hockey.update(.3)
       played=rod.position.y!==start
      }
     }else{
      demo.camera();lockers.camera()
      views.add(actor.visible)
      if(!actor.visible&&demo.caption.startsWith('Heading to')&&Math.abs(cam.rotation.y-yaw)>.3)glanced=true
      if(actor.visible&&demo.caption.startsWith('Eating'))ate=true
     }
     if(x<4&&Math.abs(z-(admission?12.5:7.75))<.4)breakTaken=true
     if(breaks===rolls.length&&demo.caption.startsWith('Stepping onto the rink'))break
    }
    if(!closed)throw Error('Demo did not enter through the rental door and let it close')
    return {played,ate,breakTaken,glanced,views:views.size,visits:[...visits],balance:wallet.cents,orders:wallet.orders,needsPass:needsPass(),key:wallet.key}
   },admission)
   assert(!result.needsPass&&result.views===2,JSON.stringify(result))
   assert.equal(result.played,!admission)
   assert.equal(result.breakTaken,admission)
   for(const label of ['Skating','At the counter',admission?'Checking out the shirts':'At the mixer'])assert(result.visits.includes(label),label)
   assert(result.key&&result.visits.includes('Changing into skates'),JSON.stringify(result))
   assert.equal(result.orders.length,admission?0:1)
   if(admission)assert.equal(result.balance,0)
   else assert(result.ate&&result.balance===375-Math.round(Number(result.orders[0].split('$')[1])*100))
   await page.keyboard.press('Home')
   await page.getByRole('button',{name:'Free Roam',exact:true}).click()
   assert(await page.evaluate(()=>!demo.active&&!scene.getObjectByName(desk.skater().name).visible))
   await page.keyboard.press('t')
   const controls=['#bar','#foot','#soundbar','#wallet']
   for(const id of controls)assert(await page.locator(id).isHidden(),id)
   await page.keyboard.down('Escape')
   await page.keyboard.down('Escape')
   await page.keyboard.up('Escape')
   assert(await page.evaluate(()=>demo.active))
   for(const id of controls)assert(await page.locator(id).isVisible(),id)
   await page.keyboard.press('Escape')
   assert(await page.evaluate(()=>!demo.active))
   const entries=await page.evaluate(()=>[35,46,56].map(start=>{
    x=21;z=start
    demo.start()
    for(let i=0;i<160&&!demo.skatingLane;i++)demo.update(.05)
    if(!demo.skatingLane||Math.abs(z-start)>1)throw Error('Unexpected lane entry from '+start+' at '+z)
    demo.stop()
    return z.toFixed(1)
   }))
   console.log('Skating line joined at',entries)
   await page.keyboard.press('t')
   await page.keyboard.press('w')
   assert(await page.evaluate(()=>!demo.active))
  }
  assert.deepEqual(errors,[])
  console.log('Demo tours, cameras, hockey, wallet, admission and manual takeover passed')
 }finally{server?.kill();await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
