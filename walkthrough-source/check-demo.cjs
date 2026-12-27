const assert=require('node:assert/strict'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.join(require('node:os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const page=await browser.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('dialog',d=>{errors.push(d.message());d.dismiss()})
  const url=pathToFileURL(path.resolve(__dirname,'../The Loop Walkthrough.html')).href
  for(const admission of [false,true]){
   await page.goto(url+(admission?'?admission=1':''))
   await page.click('#optionsRink')
   await page.check('#deskDemo')
   await page.click('#deskBack')
   await page.click('#startRink')
   await page.click('#cards button:'+(admission?'last':'first')+'-child')
   const result=await page.evaluate(admission=>{
    const actor=scene.getObjectByName(desk.skater().name)
    const visits=new Set(),views=new Set()
    if(admission)wallet.cents=25
    let played=false,ate=false,breakTaken=false,glanced=false
    for(let i=0;i<6000&&demo.active;i++){
     const a=x,b=z
     swingDoors(.05);demo.update(.05);friends.update(.05);lockers.update(.05)
     if(!demo.active)throw Error('Demo stopped at '+demo.caption+' '+x+','+z)
     if(!clearFloor(x,z)||Math.hypot(x-a,z-b)>.46)throw Error('Blocked or jumped at '+x+','+z)
     visits.add(demo.caption.split(' · ')[0])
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
     if(breakTaken&&visits.has('Checking out the shirts')&&demo.caption.startsWith('Heading to the arcade'))break
    }
    return {played,ate,breakTaken,glanced,views:views.size,visits:[...visits],balance:wallet.cents,orders:wallet.orders,needsPass:needsPass(),key:wallet.key}
   },admission)
   assert(result.played&&result.breakTaken&&result.glanced&&!result.needsPass&&result.views===2,JSON.stringify(result))
   for(const label of ['Skating','At the mixer','At the counter','Checking out the shirts'])assert(result.visits.includes(label),label)
   assert(result.key&&result.visits.includes('Changing into skates'),JSON.stringify(result))
   assert.equal(result.orders.length,admission?0:1)
   if(admission)assert.equal(result.balance,0)
   else assert(result.ate&&result.balance===375-Math.round(Number(result.orders[0].split('$')[1])*100))
   await page.keyboard.press('t')
   assert(await page.evaluate(()=>!demo.active&&!scene.getObjectByName(desk.skater().name).visible))
   await page.keyboard.press('t')
   await page.keyboard.press('w')
   assert(await page.evaluate(()=>!demo.active))
  }
  assert.deepEqual(errors,[])
  console.log('Demo tours, cameras, hockey, wallet, admission and manual takeover passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
