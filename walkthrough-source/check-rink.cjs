// Run against a fresh, isolated room and the local music library, not the live LAN players.
const assert=require('node:assert/strict'),path=require('node:path')
const {spawn}=require('node:child_process')
const {chromium}=require(path.join(require('os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
;(async()=>{
 const server=spawn('python',['-B','-c',`
from serve import Page,ThreadingHTTPServer
class Browser(Page):
    def owns_library(self):
        return not self.headers.get('X-Test-Guest')
with ThreadingHTTPServer(('127.0.0.1',0),Browser) as server:
    print(server.server_port,flush=True)
    server.serve_forever()
`],{cwd:__dirname,stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const port=await new Promise((resolve,reject)=>{
   server.stdout.once('data',data=>resolve(Number(data)))
   server.once('error',reject)
   server.once('exit',()=>reject(Error('Test server stopped')))
  })
  const url='http://127.0.0.1:'+port
  const claim=key=>fetch(url+'/rink',{method:'POST',headers:{Origin:url},body:JSON.stringify({key:key.repeat(32),name:'Scott'})})
  assert.equal((await claim('a')).status,200)
  assert.equal((await claim('b')).status,409)
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-background-timer-throttling']})
  const errors=[]
  async function open(guest){
   const page=await browser.newPage({viewport:{width:960,height:540},extraHTTPHeaders:guest?{'X-Test-Guest':'1'}:{}})
   page.on('pageerror',error=>errors.push(error.message))
   page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('Rink connection'))console.log(m.text())})
   await page.goto(url)
   await page.waitForSelector('#rinkStatus',{state:'attached'})
   return page
  }
  async function choose(page,index){
   await page.click('#startRink')
   await page.locator('#cards button').nth(index).click()
   await page.waitForFunction(()=>!desk.visible()&&current&&!player.paused)
  }
  const a=await open(false)
  await choose(a,0)
  await a.waitForFunction(()=>player.currentTime>1&&hostCode)
  assert.deepEqual(await a.evaluate(()=>[current.category,musicCategory,house.value]),['JAM SKATE','ALL SKATE',.4])
  await a.waitForFunction(()=>player.currentTime>=30,null,{timeout:60000})
  assert.equal((await claim('b')).status,200)
  const b=await open(true)
  await b.waitForFunction(()=>locked)
  assert.equal(await b.evaluate(async()=>(await fetch('/music.json')).status),403)
  await b.click('#startRink')
  await b.waitForSelector('#cards button:first-child:disabled')
  await b.keyboard.press('1')
  assert(await b.evaluate(()=>desk.visible()&&!desk.skater()))
  await b.keyboard.press('6')
  await b.waitForFunction(()=>!desk.visible()&&desk.skater().name==='Michelle'&&player.currentTime>28&&!player.paused)
  await b.waitForFunction(()=>!locked&&catalog.length&&current&&!current.stream&&player.currentTime>28)
  assert.equal(await b.evaluate(()=>catalog.length),await a.evaluate(()=>catalog.length))
  const read=p=>p.evaluate(()=>[current.name,player.currentTime,performance.timeOrigin+performance.now()])
  async function audible(){
   await b.waitForFunction(()=>{
    if(context?.state!=='running'||player.muted||player.paused||!masterGain)return false
    if(!window.outputMeter){
     window.outputMeter=context.createAnalyser()
     masterGain.connect(window.outputMeter)
    }
    const samples=new Float32Array(window.outputMeter.fftSize)
    window.outputMeter.getFloatTimeDomainData(samples)
    return samples.some(v=>Math.abs(v)>.00001)
   })
  }
  async function synced(){
   const [u,v]=await Promise.all([read(a),read(b)])
   assert.equal(u[0],v[0])
   const drift=Math.abs(u[1]-v[1]-(u[2]-v[2])/1000)
   console.log('Playback seconds',u[1],v[1],'drift',drift)
   assert(drift<.55)
  }
  await synced()
  await audible()
  await b.click('#rinkStatus')
  assert(await b.evaluate(()=>player.muted&&!player.paused))
  assert(await a.evaluate(()=>!player.muted&&!player.paused))
  await b.click('#rinkStatus')
  await a.evaluate(()=>player.pause())
  await b.waitForFunction(()=>player.paused)
  await a.evaluate(()=>begin())
  await b.waitForFunction(()=>!player.paused)
  await synced()
  await a.evaluate(()=>jump(3))
  await b.evaluate(()=>jump(5))
  await Promise.all([a.waitForFunction(()=>scene.getObjectByName('Michelle')?.userData.online&&scene.getObjectByName('Michelle').position.z<25),
   b.waitForFunction(()=>scene.getObjectByName('Neil')?.userData.online&&scene.getObjectByName('Neil').position.z>26)])
  await a.evaluate(()=>shuffleCategory('JAM SKATE'))
  await b.waitForFunction(()=>playingCategory()==='JAM SKATE'&&house.value===.1&&player.currentTime>.8)
  await audible()
  await synced()
  await b.keyboard.press('r')
  async function game(roll){
   await b.evaluate(value=>{
    const random=Math.random
    try{
     Math.random=()=>value
     document.querySelector('[data-category="GAME"]').click()
    }finally{Math.random=random}
   },roll)
  }
  await game(.75)
  await a.waitForFunction(()=>playingCategory()==='GAME'&&house.value===1&&limbo.active&&djSpeaking?.currentTime>.1)
  if(await a.evaluate(()=>catalog.some(s=>s.name==='Beasty Boys- girls.mp3'&&s.category==='GAME'))){
   await a.waitForFunction(()=>player.currentTime>.2)
   assert.deepEqual(await a.evaluate(()=>[current.name,songLabel(current)]),['Beasty Boys- girls.mp3','Beastie Boys / Girls'])
  }
  await a.evaluate(()=>player.muted=true)
  await a.waitForFunction(()=>djSpeaking.muted)
  await a.evaluate(()=>player.muted=false)
  await a.waitForFunction(()=>!djSpeaking.muted)
  await b.click('#transport button:nth-child(3)')
  await a.waitForFunction(()=>player.paused&&djSpeaking.paused)
  await b.click('#transport button:nth-child(2)')
  await a.waitForFunction(()=>!player.paused&&!djSpeaking.paused)
  await game(.25)
  await a.waitForFunction(()=>!djSpeaking&&scene.getObjectByName('Limbo pole').visible)
  await b.click('[data-category="ALL SKATE"]')
  await a.waitForFunction(()=>musicCategory==='ALL SKATE'&&house.value===.4)
  const index=await b.evaluate(()=>catalog.findIndex(song=>song.category==='ALL SKATE'&&song!==current))
  const requested=await b.evaluate(i=>catalog[i].name,index)
  await b.locator('#records > div').nth(index).getByText('Request',{exact:true}).click()
  await a.waitForFunction(song=>requests[0]?.name===song,requested)
  await b.click('#transport button:nth-child(4)')
  await a.waitForFunction(song=>current.name===song&&!requests.length,requested)
  await b.click('[data-category="JAM SKATE"]')
  for(const page of [a,b])await page.waitForFunction(()=>playingCategory()==='JAM SKATE'&&house.value===.1&&player.currentTime>.8)
  await synced()
  await b.click('#djClose')
  await a.evaluate(()=>{jump(5);openStudio()})
  await a.click('[data-category="SLOW SKATE"]')
  await a.click('#djClose')
  await b.waitForFunction(()=>playingCategory()==='SLOW SKATE')
  await a.evaluate(()=>{x=21;z=43;yaw=0;pitch=0})
  await b.evaluate(()=>{x=21;z=35;yaw=0;pitch=0})
  await a.waitForFunction(()=>scene.getObjectByName('Michelle').position.z>34)
  assert(!await a.evaluate(()=>friends.slow.toggle()))
  await b.evaluate(()=>{z=41})
  await a.waitForFunction(()=>friends.slow.hint().includes('Ask Michelle'))
  await a.keyboard.press('e')
  await b.waitForFunction(()=>friends.slow.hint().includes('Neil wants to skate'))
  assert(await a.evaluate(()=>!scene.getObjectByName('Neil').userData.partner))
  await b.evaluate(()=>{yaw=Math.PI})
  await b.waitForFunction(()=>friends.slow.hint().includes('Accept'))
  await b.keyboard.press('e')
  await Promise.all([a,b].map(page=>page.waitForFunction(()=>{
   const neil=scene.getObjectByName('Neil'),michelle=scene.getObjectByName('Michelle')
   return neil.userData.activity==='Face to face'&&michelle.userData.activity==='Face to face'&&
    neil.userData.partner==='Michelle'&&michelle.userData.partner==='Neil'&&
    Math.cos(neil.rotation.y-michelle.rotation.y)<-.98&&neil.position.distanceTo(michelle.position)<.8
  },null,{timeout:65000})))
  await b.keyboard.press('e')
  for(const page of [a,b])await page.waitForFunction(()=>!friends.slow.joined&&level(x,z)>=0)
  await b.evaluate(()=>{jump(5);openStudio()})
  await b.click('[data-category="JAM SKATE"]')
  await a.waitForFunction(()=>playingCategory()==='JAM SKATE')
  await b.reload()
  await choose(b,5)
  await b.waitForFunction(()=>playingCategory()==='JAM SKATE'&&player.currentTime>1)
  await synced()
  await a.close()
  const before=await read(b)
  await b.waitForFunction(t=>player.currentTime>t+1,before[1])
  assert(await b.evaluate(()=>!locked&&list.length>1&&catalog.includes(current)))
  await b.evaluate(()=>next())
  assert.notEqual((await read(b))[0],before[0])
  await b.waitForFunction(name=>current.name!==name&&player.currentTime>.5&&!player.paused,before[0])
  assert.deepEqual(errors,[])
  console.log('Shared rink, reservations, live audio, no-code DJ controls, Limbo, requests and reload passed')
 }finally{
  if(browser)await browser.close()
  server.kill()
 }
})().catch(error=>{console.error(error);process.exitCode=1})
