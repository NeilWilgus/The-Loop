// Exercise the actual offscreen UE browser, not a separate Chrome page.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {spawn}=require('node:child_process'),{once}=require('node:events')
const {setTimeout:wait}=require('node:timers/promises')
const home=require('node:os').homedir()
const {chromium}=require(path.join(home,'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
const project=path.resolve(__dirname,'..')
;(async()=>{
 const listener=require('node:net').createServer().listen(0,'127.0.0.1')
 await once(listener,'listening')
 const port=listener.address().port
 listener.close()
 const log=path.join(project,'Saved','LoopMusic.log')
 const start=fs.existsSync(log)?fs.statSync(log).size:0
 const engine=spawn(path.join(home,'Epic Games','UE_5.9','Engine','Binaries','Win64','UnrealEditor.exe'),[
  path.join(project,'TheLoop.uproject'),'/Game/Maps/TheLoop','-game','-LoopPreview','-SharedCheck',
  '-RenderOffscreen','-NoSplash','-windowed','-ResX=1280','-ResY=800','-sound','-Unattended','-NoCrashDialog','-cefdebug='+port
 ],{stdio:'ignore'})
 const exit=once(engine,'exit')
 try{
  const endpoint='http://127.0.0.1:'+port
  async function game(mode){
   for(let i=0;i<240&&engine.exitCode===null;i++){
    const tabs=await fetch(endpoint+'/json/list').then(r=>r.json()).catch(error=>{
     if(error.cause?.code!=='ECONNREFUSED')throw error
     return []
    })
    if(tabs.some(t=>t.url.endsWith('?unreal='+mode))){
     const browser=await chromium.connectOverCDP(endpoint)
     const page=browser.contexts()[0].pages().find(p=>p.url().endsWith('?unreal='+mode))
     await page.waitForFunction(()=>!document.getElementById('boot')&&document.querySelector('#cards button:not(:disabled)'))
     return page
    }
    await wait(250)
   }
   throw Error('Unreal did not open '+mode)
  }
  const page=await game('free')
  assert.equal(await page.locator('#cards button').count(),8)
  await page.locator('#cards button').first().click()
  await page.waitForFunction(()=>wallet&&!desk.visible()&&context?.state==='running'&&player.currentTime>.2)
  assert.deepEqual(await page.evaluate(()=>[wallet.name,friends.guests.length,demo.active,musicCategory]),['Neil',20,false,'ALL SKATE'])
  const before=await page.evaluate(()=>yaw)
  await page.evaluate(()=>document.body.dispatchEvent(new KeyboardEvent('keydown',{keyCode:39,bubbles:true})))
  await page.waitForFunction(y=>yaw!==y,before)
  await page.evaluate(()=>document.body.dispatchEvent(new KeyboardEvent('keyup',{keyCode:39,bubbles:true})))
  console.log('Free Roam: roster, All Skate, music and virtual-key input passed')
  const [cx,cy]=await page.evaluate(()=>[innerWidth/2,innerHeight/2])
  const angles=()=>page.evaluate(()=>[yaw,pitch])
  await page.mouse.move(cx,cy)
  const [y,p]=await angles()
  await page.mouse.move(cx+60,cy+30)
  const [turned,tilted]=await angles()
  assert(turned<y&&tilted<p,'Mouse movement without buttons must turn and tilt')
  await page.mouse.move(cx*1.8,cy)
  const edge=await angles()
  await page.mouse.move(cx,cy)
  assert.deepEqual(await angles(),edge,'Recentering must not reverse the turn')
  await page.keyboard.press('Escape')
  await page.mouse.move(cx+40,cy)
  assert.deepEqual(await angles(),edge,'Released cursor must not turn the camera')
  await page.mouse.click(cx,cy)
  await page.mouse.move(cx+10,cy)
  await page.mouse.move(cx+30,cy)
  assert((await angles())[0]<edge[0],'One click resumes look after release')
  console.log('Hands-free mouse look, recenter, Escape and resume passed')
  if(fs.existsSync(path.resolve(project,'..','arcade-roms','galaga'))){
   const cash=await page.evaluate(()=>{wallet.key=42;return wallet.cents})
   await page.keyboard.press('Escape')
   await page.selectOption('#look',{label:'Galaga'})
   await page.keyboard.press('e')
   await page.waitForFunction(c=>wallet.cents===c-25,cash,{timeout:50000})
   await page.keyboard.press('Enter')
   await page.keyboard.press('Escape')
   await page.waitForFunction(()=>!arcade.active)
   console.log('MAME: paid credit and return passed')
  }
  await page.keyboard.press('t')
  await page.waitForFunction(()=>demo.active)
  await page.keyboard.press('t')
  await page.waitForFunction(()=>!demo.active)
  await page.evaluate(()=>document.title='Loop check passed')
  const auto=await game('auto')
  await auto.keyboard.press('6')
  await auto.waitForFunction(()=>demo.active&&wallet?.name==='Michelle')
  await auto.evaluate(()=>document.title='Loop check passed')
  assert.equal((await exit)[0],0)
  assert(fs.readFileSync(log).subarray(start).toString().includes('SHARED COMPLETE'))
  console.log('Automatic Mode, takeover and native menu restoration passed')
 }finally{
  if(engine.exitCode===null)engine.kill()
 }
})().catch(error=>{console.error(error);process.exitCode=1})
