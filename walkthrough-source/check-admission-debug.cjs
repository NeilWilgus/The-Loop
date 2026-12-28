const assert=require('node:assert/strict'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.join(require('node:os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  const url=pathToFileURL(path.resolve(__dirname,'..','The Loop Walkthrough.html'))
  for(const search of ['','?debug=1','?admission=1']){
   const debug=search!=='?admission=1'
   url.search=search
   await page.goto(url.href)
   await page.click('#startRink')
   await page.click('#cards button:last-child')
   assert.equal(await page.evaluate(()=>needsPass()),!debug)
   assert.equal(await page.locator('#pass').isHidden(),debug)
   assert.equal(await page.locator('#debugAdmission').count(),debug?1:0)
   assert.equal(await page.evaluate(()=>wallet.pass),true)
   assert.equal(await page.evaluate(()=>free(23.5,3)),debug)
   if(!search){
    await page.keyboard.press('v')
    await page.waitForFunction(()=>cam.position.x===x&&!friends.actorFor(desk.skater()).group.visible)
    await page.getByRole('button',{name:'Follow cam · V'}).click()
    await page.waitForFunction(()=>cam.position.x!==x&&friends.actorFor(desk.skater()).group.visible)
    await page.evaluate(()=>{
     lockers.update(0)
     const actor=scene.getObjectByName('Stephanie')
     if(!actor.getObjectByName('Street shoe').visible||!actor.getObjectByName('Carried skates').visible||free(10,50))
      throw Error('Own skates should be carried until changing')
    })
    await page.keyboard.press('c');await page.keyboard.press('4')
    await page.evaluate(()=>{
     const slot=lockers.nearest()
     x=slot.x;z=slot.z
     if(!needsRental()||lockers.use()||wallet.cents!==400)throw Error('Missing rental gate')
     x=23.25;z=8.19
    })
    await page.keyboard.press('e')
    assert(await page.evaluate(()=>{
     const s=lockers.nearest()
     x=s.x;z=s.z
     return !needsRental()&&needsLocker()&&wallet.cents===400
    }))
    await page.keyboard.press('e')
    const key=await page.evaluate(()=>{
     if(!lockers.active||lockers.use())throw Error('Locker should only start once')
     const actor=friends.actorFor(desk.skater())
     let shoesOff=false,skatesOn=false
     for(let i=0;i<450&&lockers.active;i++){
      lockers.update(.05)
      const pos=actor.group.position
      if(!seats.some(s=>s.bench&&Math.hypot(s.x-pos.x,s.z-pos.z)<s.depth/2))continue
      const hip=new T.Vector3(0,0,.794).applyMatrix4(actor.body.material.uniforms.bones.value[1])
      if(Math.abs(actor.body.localToWorld(hip).y-.57)>.04)continue
      if(!actor.group.getObjectByName('Street shoe').visible){
       if(actor.group.getObjectByName('Carried skates').visible)shoesOff=true
       else if(shoesOff)skatesOn=true
      }
     }
     if(!skatesOn)throw Error('Expected shoes off and skates on while seated on the bench')
     const stored=lockerSlots.find(s=>s.number===wallet.key)
     if(!stored?.taken||stored.shoes.length!==2||stored.hinge.rotation.y||!free(10,50)||wallet.cents!==375||lockers.use())
      throw Error('Locker did not store shoes, charge once and unlock rink access')
     return wallet.key
    })
    await page.keyboard.press('c');await page.keyboard.press('8')
    assert(await page.evaluate(()=>needsLocker()&&!needsRental()&&wallet.cents===400))
    await page.keyboard.press('c');await page.keyboard.press('4')
    assert(await page.evaluate(key=>wallet.key===key&&wallet.cents===375&&!needsLocker(),key))
    await page.waitForFunction(()=>cam.position.x!==x&&friends.actorFor(desk.skater()).group.visible)
    await page.keyboard.press('v')
    await page.waitForFunction(()=>cam.position.x===x&&!friends.actorFor(desk.skater()).group.visible)
    await page.keyboard.press('c');await page.keyboard.press('8')
   }
   await page.evaluate(()=>jump(5))
   assert.equal(await page.evaluate(()=>inStudio()),debug)
   if(debug)assert(await page.evaluate(()=>!needsLocker()&&!wallet.key&&wallet.cents===400))
   const doors=await page.evaluate(()=>{
    x=26.6;z=10;yaw=pi/2;seat=null;pulling=null
    const opened=openDoubleDoors()
    swingDoors(1)
    return {opened,travel:doorTravel,clear:free(25,10)}
   })
   assert.deepEqual(doors,{opened:debug,travel:debug?1:0,clear:debug})
   if(debug){
    assert.equal(await page.evaluate(()=>wallet.pass),true)
   }else{
    const admitted=await page.evaluate(()=>{
     jump(28)
     if(!givePass()||needsPass()||wallet.pass||free(23.5,3))return false
     for(let i=0;i<Math.ceil((admissionTime+1)/.05);i++)swingDoors(.05)
     if(rentalDoor.travel!==1||!free(23.5,3)||doorTravel||free(25,10))return false
     x=23.5;z=3
     for(let i=0;i<35;i++)swingDoors(.05)
     if(rentalDoor.travel!==1)return false
     z=4.5
     for(let i=0;i<35;i++)swingDoors(.05)
     return !rentalDoor.travel&&!free(23.5,3)&&!doorTravel
    })
    assert.equal(admitted,true)
   }
  }
  assert.deepEqual(errors,[])
  console.log('Normal ticket admission and debug door/room bypass passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
