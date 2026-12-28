const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.join(require('os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
const local=name=>pathToFileURL(path.resolve(__dirname,'../The Loop '+name+'.html')).href
const baseline=require('../JSON/The Loop - Ticket Booth.json').scene.speedCourse
async function edit(browser){
 const page=await browser.newPage({viewport:{width:1380,height:900}})
 page.setDefaultTimeout(8000)
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(local('Planner'))
 const markers=page.locator('[data-cone]')
 assert.equal(await markers.count(),4)
 assert(await markers.first().isVisible())
 assert(await page.evaluate(()=>state()===saved))
 assert.deepEqual(await page.evaluate(()=>course()),baseline)
 const tool='[data-mode="Speed lines"]'
 await page.click(tool)
 const get=()=>page.evaluate(()=>course())
 const initial=await get()
 assert.deepEqual(await markers.evaluateAll(nodes=>nodes.map(n=>{
  const m=n.transform.baseVal.getItem(0).matrix
  return [m.e,m.f].map(v=>+v.toFixed(3))
 })),initial.cones.map(p=>p.map(v=>+v.toFixed(3))))
 async function drag(handle,dx,dy){
  const box=await page.locator('[data-race="'+handle+'"]').boundingBox()
  const x=box.x+box.width/2,y=box.y+box.height/2
  await page.mouse.move(x,y);await page.mouse.down()
  await page.mouse.move(x+dx,y+dy,{steps:5});await page.mouse.up()
 }
 await drag('top',0,12)
 assert((await get()).advanced.n>initial.advanced.n)
 await page.click('#undo');assert.deepEqual(await get(),initial)
 await page.click('#redo')
 await page.click('#developing');await drag('right',-8,0)
 await drag('0',12,0)
 const plan=await get()
 assert(plan.developing.r<initial.developing.r&&plan.cones[0][0]>initial.cones[0][0])
 await page.click('#swapLines');assert.deepEqual((await get()).advanced,plan.developing)
 await page.click('#undo')
 const [file]=await Promise.all([page.waitForEvent('download'),page.click('#save')])
 const buffer=fs.readFileSync(await file.path())
 const input={name:'Race.json',mimeType:'application/json',buffer}
 await page.click('#clearLines')
 assert.equal(await markers.count(),4)
 await page.setInputFiles('#file',input)
 await page.waitForFunction(()=>!!course())
 assert.deepEqual(await get(),plan)
 const [preview]=await Promise.all([page.waitForEvent('popup'),page.click('#preview')])
 await preview.waitForFunction(()=>typeof scene!=='undefined'&&scene.children.filter(o=>o.isLineLoop).length>=2,null,{timeout:8000})
 await preview.close();await page.close()
 console.log('Planner handles, cones, undo, swap, JSON and 3D preview passed')
 return input
}
async function test(browser,url,input){
 const page=await browser.newPage()
 page.setDefaultTimeout(18000)
 const errors=[]
 page.on('dialog',async d=>{console.error(d.message());await d.dismiss()})
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.goto(url)
 await page.waitForFunction(()=>typeof speedCourse!=='undefined'&&!document.querySelector('#boot'))
 const expected=input?JSON.parse(input.buffer).scene.speedCourse:baseline
 if(input){
  await page.setInputFiles('#loadRink',input)
  await page.waitForFunction(c=>typeof racePlan!=='undefined'&&JSON.stringify(racePlan)===JSON.stringify(c),expected)
 }
 assert.deepEqual(await page.evaluate(()=>racePlan),expected)
 await page.click('#startRink')
 // The first session keeps its character reserved for 30 seconds on the shared rink.
 await page.locator('#cards button').nth(input?1:0).click()
 await page.waitForFunction(()=>!desk.visible()&&wallet)
 const dots=await page.evaluate(()=>{
  speedCourse.visible=true
  const tiers=new Set()
  for(const name of ['Neil','Mike']){
   const actor=friends.actorFor(desk.roster.find(p=>p.name===name)),lane=friends.demoLane(actor)
   const p=actor.profile,which=p.speed+p.style+p.smoothness>=racePlan.cutoff?'advanced':'developing'
   const t=racePlan[which]
   tiers.add(which)
   const sides=new Set()
   const pushes=[[0,0],[0,0]],raised=[false,false]
   const bones=actor.body.material.uniforms.bones.value
   const ankle=new T.Vector3()
   for(let i=0;i<3000;i++){
    friends.move(lane,.05)
    if(lane.laps<1)continue
    if(lane.laps>=2)break
    const dz=lane.z-T.MathUtils.clamp(lane.z,t.n,t.s)
    if(Math.abs(Math.hypot(lane.x-t.x,dz)-t.r)>.001)throw Error('Missed '+which+' line')
    sides.add(Math.sign(dz))
    if(dz)for(let foot=0;foot<2;foot++){
     const height=ankle.set(foot?.1:-.1,0,.13).applyMatrix4(bones[foot?17:12]).z
     if(height>.17&&!raised[foot])pushes[dz>0?1:0][foot]++
     raised[foot]=height>.17
    }
   }
   if(sides.size!==3)throw Error('Incomplete lap')
   if(pushes.flat().some(n=>n<2))throw Error(which+' missing corner pushes: '+JSON.stringify(pushes))
  }
  if(tiers.size!==2)throw Error('Missing skill tier')
  return speedCourse.children.map(o=>[o.position.x,o.position.z])
 })
 assert.deepEqual(dots,expected.cones)
 assert.deepEqual(errors,[])
 await page.close()
 console.log('Both lines and cone positions passed',url)
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 const server=require('node:child_process').spawn('python',['-B','-u','-c',"from serve import Page,ThreadingHTTPServer;s=ThreadingHTTPServer(('127.0.0.1',0),Page);print(s.server_port);s.serve_forever()"],{cwd:__dirname,windowsHide:true})
 try{
  const port=await new Promise((ok,no)=>{server.stdout.once('data',d=>ok(String(d).trim()));server.once('error',no);server.once('exit',()=>no(Error('Server failed')))})
  const input=await edit(browser)
  for(const url of ['http://127.0.0.1:'+port+'/',local('Walkthrough')]){
   if(baseline)await test(browser,url)
   await test(browser,url,input)
  }
 }finally{server.kill();await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
