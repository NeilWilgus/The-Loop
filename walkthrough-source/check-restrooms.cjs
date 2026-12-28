// Check Blender imports and stall interaction in both published walkthroughs.
const assert=require('node:assert/strict'), path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.join(require('os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
async function test(browser,url,label){
 const page=await browser.newPage({viewport:{width:960,height:540}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(20000)
 await page.goto(url)
 await page.click('#startRink')
 await page.locator('#cards button').first().click()
 await page.waitForFunction(()=>!desk.visible()&&wallet)
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))errors.push(m.text().slice(0,400))})
 await page.keyboard.press('5')
 await page.waitForFunction(()=>scene.getObjectByName('Restroom interiors')?.userData.ready)
 const hinges=require('../Unreal/SourceArt/stalls.json')
 assert(await page.evaluate(()=>[7.75,12.5].every(v=>Array.from({length:28},(_,i)=>clearFloor(3.1+i*.1,v)).every(Boolean))))
 async function stand(u,v,a,p=-.24){
  await page.evaluate(([u,v,a,p])=>{x=u;z=v;yaw=a;pitch=p;eye=1.62;glideX=glideZ=0},[u,v,a,p])
 }
 for(const v of [6.55,11.55]){
  await stand(3.415,v,0,0)
  const sample=await page.evaluate(async()=>{
   const {body,group}=friends.actorFor(desk.skater()),previous=body.onBeforeRender
   let reflections=0,main=0
   body.onBeforeRender=function(r,s,c,...args){
    if(c===cam)main++
    else if(r.getRenderTarget())reflections++
    previous.call(this,r,s,c,...args)
   }
   const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()))
   await frame();await frame()
   const head=body.material.uniforms.bones.value[3],before=head.clone()
   pitch=-.14;yaw=.18
   await frame();await frame()
   body.onBeforeRender=previous
   return {reflections,main,hidden:!group.visible,moved:!head.equals(before)}
  })
  assert(sample.reflections>0&&sample.main===0&&sample.hidden&&sample.moved,JSON.stringify(sample))
 }
 console.log(label,'both mirrors show the moving player only in the reflection')
 if(process.env.WC_SHOTS&&label==='Web'){
  const style=await page.addStyleTag({content:'body > :not(canvas){visibility:hidden!important}'})
  for(const [shot,...coords] of [['men',4.38,7.55,1.68],['women',4.34,12.51,1.4],['sink',3.18,6.98,-.095],['urinals',2.35,7.87,2.78,-.42]]){
   await stand(...coords)
   await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
   await page.screenshot({path:path.join(process.env.WC_SHOTS,shot+'.jpg'),quality:88})
  }
  await style.evaluate(el=>el.remove())
 }
 for(const d of hinges){
  const mid=d.y-.425
  await stand(2.95,mid,Math.PI/2)
  const toggle=async(open)=>{
   await page.keyboard.press('e')
   await page.waitForFunction(([name,angle])=>Math.abs(scene.getObjectByName(name).rotation.y-angle)<.001,[d.name,(open?177:90)*Math.PI/180],{timeout:5000})
   assert.equal(await page.evaluate(v=>clearFloor(1.828,v),mid),open)
  }
  if(d.yaw< -150)await toggle(false)
  await toggle(true)
  assert(await page.evaluate(v=>Array.from({length:16},(_,i)=>clearFloor(2.65-i*.1,v)).every(Boolean),mid))
  await stand(1.06,mid-.36,-Math.PI/2)
  await toggle(false)
  await toggle(true)
  console.log(label,d.name,'passed')
 }
 assert.deepEqual(errors,[])
 await page.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 const server=require('node:child_process').spawn('python',['-B','-u','-c',"from serve import Page,ThreadingHTTPServer;s=ThreadingHTTPServer(('127.0.0.1',0),Page);print(s.server_port);s.serve_forever()"],{cwd:__dirname,windowsHide:true})
 try{
  const port=await new Promise((ok,no)=>{server.stdout.once('data',d=>ok(String(d).trim()));server.once('error',no);server.once('exit',()=>no(Error('Server failed')))})
  await test(browser,'http://127.0.0.1:'+port+'/','Web')
  await test(browser,pathToFileURL(path.resolve(__dirname,'../The Loop Walkthrough.html')).href,'Offline')
 }finally{server.kill();await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
