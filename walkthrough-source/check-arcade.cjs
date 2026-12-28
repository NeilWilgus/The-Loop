const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {spawn}=require('node:child_process')
const {chromium}=require(path.join(require('node:os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
;(async()=>{
 const folder=path.join(__dirname,'..','arcade-roms','galaga')
 const fixture=process.argv.includes('--homebrew')?require('./arcade/check-rom.cjs'):null
 const chips=fixture?Object.entries(fixture.parts).map(([name,buffer])=>({name,buffer,mimeType:'application/octet-stream'})):
  fs.readdirSync(folder).map(file=>path.join(folder,file))
 const server=spawn('python',['-B','-c',`
from serve import Page,ThreadingHTTPServer
with ThreadingHTTPServer(('127.0.0.1',0),Page) as server:
    print(server.server_port,flush=True)
    server.serve_forever()
`],{cwd:__dirname,stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const port=await new Promise((ok,no)=>{
   server.stdout.once('data',data=>ok(Number(data)))
   server.once('error',no)
   server.once('exit',()=>no(Error('Test server stopped')))
  })
  browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
  const page=await browser.newPage(),errors=[],assets=[]
  page.on('filechooser',()=>errors.push('Cabinet opened a file picker'))
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.text().includes('Arcade:'))console.log(m.text().split('\n')[0])})
  let polls=0
  page.on('response',r=>{if(r.url().endsWith('/rink')&&r.ok())polls++})
  page.on('request',r=>{if(/\/(arcade|mame|fflate)-/.test(r.url()))assets.push(r.url())})
  if(fixture)await page.route('**/world-*.js',async route=>{
   const response=await route.fetch()
   const body=(await response.text()).replace('for(const game of cabinets){',
    match=>`${match}\nif(game.id==='galaga')Object.assign(game,${JSON.stringify(fixture.config)})\n`)
   await route.fulfill({response,body})
  })
  await page.goto(`http://127.0.0.1:${port}/`)
  await page.click('#optionsRink')
  await page.locator('#arcadeVolume').fill('62')
  assert.equal(await page.evaluate(()=>localStorage.getItem('loop.arcadeVolume')),'62')
  await page.click('#deskBack')
  await page.click('#startRink');await page.click('#cards button:first-child')
  await page.waitForFunction(()=>wallet&&!desk.visible()&&!player.paused&&player.currentTime>.2)
  const approach=()=>page.selectOption('#look',{label:'Galaga'})
  await approach()
  await page.evaluate(()=>{
   yaw=-Math.PI/2
   if(!free(x,z))throw Error('Test point is obstructed')
   wallet.key=42
   window.account=()=>[x,z,yaw,pitch,wallet.name,wallet.key,wallet.carrying]
  })
  assert.equal(await page.evaluate(()=>arcade.hint()),'')
  await approach()
  await page.waitForFunction(()=>msg.textContent.includes('Play Galaga · 25¢'))
  const initial=await page.evaluate(()=>[account(),wallet.cents,masterGain.gain.value])
  const press=key=>page.keyboard.press(key)
  const ready=()=>page.waitForFunction(()=>{
   if(!arcade.active&&arcade.hint().includes('Arcade:'))throw Error(arcade.hint())
   return document.querySelector('#arcade.playing output')?.textContent.includes('Credit 1')
  },null,{timeout:50000})
  if(process.argv.includes('--cabinets')){
   for(const name of ['Excitebike','Sinistar','Star Wars']){
    await page.selectOption('#look',{label:name})
    await page.waitForFunction(name=>arcade.hint().includes('Play '+name+' · 25¢'),name)
    const [before,cash]=await page.evaluate(()=>[account(),wallet.cents])
    assert(await page.evaluate(()=>free(x,z)),name+' approach obstructed')
    await press('e')
    await ready()
    assert.equal(await page.evaluate(()=>wallet.cents),cash-25)
    const glass=page.locator('#arcadeGlass')
    const paid=await glass.screenshot()
    await press('Enter')
    await page.waitForTimeout(2700)
    assert(!paid.equals(await glass.screenshot()),name+' display did not advance')
    await page.keyboard.down('ArrowRight')
    await page.keyboard.down('Space')
    await page.waitForTimeout(600)
    await page.keyboard.up('ArrowRight')
    await page.keyboard.up('Space')
    await press('x')
    await press('Escape')
    await page.waitForFunction(()=>!arcade.active)
    assert.deepEqual(await page.evaluate(()=>account()),before)
    assert.equal(await page.evaluate(()=>wallet.cents),cash-25)
    assert.deepEqual(errors,[])
    console.log(name,'automatic launch, credit, display, input and return passed')
   }
   return
  }
  await page.evaluate(()=>wallet.cents=24)
  await press('e')
  await page.waitForFunction(()=>msg.textContent.includes('need 25'))
  assert.deepEqual(assets,[])
  await page.evaluate(c=>wallet.cents=c,initial[1])
  async function choose(files){
   await page.locator('#arcadeFiles input').first().setInputFiles(files)
   await press('e')
  }
  await choose({name:'test.7z',mimeType:'application/x-7z-compressed',buffer:Buffer.from('7z')})
  await page.waitForFunction(()=>msg.textContent.includes('Extract the .7z')&&!arcade.active)
  assert.equal(await page.evaluate(()=>wallet.cents),initial[1])
  await choose(chips.slice(1))
  await page.waitForFunction(()=>msg.textContent.includes('Missing or invalid')&&!arcade.active)
  assert.equal(await page.evaluate(()=>wallet.cents),initial[1])
  await page.evaluate(()=>{
   const glass=document.querySelector('#arcadeGlass')
   new MutationObserver(()=>{
    const win=glass.querySelector('iframe')?.contentWindow
    if(!win)return
    const connect=win.GainNode.prototype.connect
    win.GainNode.prototype.connect=function(target,...args){
     if(target===this.context.destination){
      window.meter=this.context.createAnalyser()
      connect.call(this,meter)
     }
     return connect.call(this,target,...args)
    }
   }).observe(glass,{childList:true})
  })
  const began=Date.now()
  await page.evaluate(()=>view.requestPointerLock())
  await page.waitForFunction(()=>document.pointerLockElement===view)
  if(fixture)await choose(chips)
  else{
   assert.equal(await page.locator('#arcadeFiles input').first().inputValue(),'')
   const installed=page.waitForResponse(r=>r.url().endsWith('/arcade/galaga'))
   await press('e')
   assert.equal((await installed).status(),200)
  }
  await ready()
  console.log('Credit acknowledged after',Date.now()-began,'ms')
  const baseline=polls
  assert.equal(await page.evaluate(()=>wallet.cents),initial[1]-25)
  assert(await page.locator('#wallet').isHidden())
  await page.waitForFunction(()=>Math.abs(masterGain.gain.value-Number(volumeKnob.value)*.006)<.001)
  const time=await page.evaluate(()=>player.currentTime)
  await press('Enter')
  if(fixture){
   const glass=page.locator('#arcadeGlass')
   const {width,height}=await glass.boundingBox()
   assert(Math.abs(width/height-4/3)<.01)
   // Let MAME poll each press and its deferred release, even under GPU load.
   const frames=()=>glass.evaluate(async element=>{
    const win=element.querySelector('iframe').contentWindow
    for(let i=0;i<6;i++)await new Promise(resolve=>win.requestAnimationFrame(resolve))
   })
   await frames()
   for(const key of ['ArrowUp','ArrowRight','ArrowDown','ArrowLeft']){
    await page.keyboard.down(key)
    await frames()
    await page.keyboard.up(key)
    await frames()
   }
   const bytes=await glass.screenshot()
   assert(await page.evaluate(async bytes=>{
    const image=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}))
    const ctx=document.createElement('canvas').getContext('2d')
    ctx.canvas.width=256;ctx.canvas.height=224
    ctx.drawImage(image,0,0,256,224);image.close()
    return [100,152].every(x=>ctx.getImageData(x,115,1,1).data[1]>100)
   },Array.from(bytes)),'Homebrew finish bar did not light')
   await press('Escape')
   await page.waitForFunction(()=>!arcade.active)
   assert.deepEqual(await page.evaluate(()=>account()),initial[0])
   assert.deepEqual(errors,[])
   console.log('MAME homebrew: horizontal screen, credit, Start, four directions and exit passed')
   return
  }
  await page.waitForFunction(()=>{
   const samples=new Float32Array(meter.fftSize)
   meter.getFloatTimeDomainData(samples)
   return samples.some(sample=>Math.abs(sample)>.001)
  })
  // Check the fighter's position in the composited display, without saving ROM artwork.
  async function fighter(){
   const bytes=await page.locator('#arcadeGlass').screenshot()
   return page.evaluate(async bytes=>{
    const image=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}))
    const canvas=document.createElement('canvas')
    canvas.width=224;canvas.height=288
    const ctx=canvas.getContext('2d')
    ctx.drawImage(image,0,0,224,288);image.close()
    const pixels=ctx.getImageData(0,257,224,17).data
    let count=0,sum=0
    for(let i=0;i<pixels.length;i+=4){
     if(Math.min(pixels[i],pixels[i+1],pixels[i+2])<150)continue
     count++;sum+=i/4%224
    }
    return count>10?sum/count:0
   },Array.from(bytes))
  }
  let center=0
  for(let i=0;i<24&&!center;i++){
   await page.waitForTimeout(500)
   center=await fighter()
  }
  assert(Math.abs(center-112)<10,'Enter did not start Galaga')
  await page.waitForTimeout(1600)
  await press('Home');await press('t');await press('4')
  await page.mouse.move(120,80);await page.mouse.down();await page.mouse.move(600,400);await page.mouse.up()
  assert(await page.evaluate(t=>!tricks.active&&!demo.active&&!desk.visible()&&!player.paused&&player.currentTime>t,time))
  assert.deepEqual(await page.evaluate(()=>account()),initial[0])
  assert(polls>baseline,'room polling stopped')
  await page.keyboard.down('ArrowRight')
  await page.waitForTimeout(370)
  await page.keyboard.up('ArrowRight')
  await page.keyboard.down('Space')
  await page.waitForTimeout(100)
  assert(await fighter()>center+10,'Fighter did not move right')
  await press('Escape')
  await page.waitForFunction(()=>!arcade.active)
  assert.deepEqual(await page.evaluate(()=>[account(),masterGain.gain.value,desk.visible(),keys.size]),[initial[0],initial[2],false,0])
  assert(await page.locator('#wallet').isVisible())
  assert(await page.evaluate(()=>document.pointerLockElement===view&&meter.context.state==='closed'))
  await page.evaluate(()=>document.exitPointerLock())
  await page.keyboard.up('ArrowRight');await page.keyboard.up('Space')
  await page.locator('#arcadeFiles input').first().setInputFiles(chips)
  await page.evaluate(()=>player.muted=true)
  await press('e')
  await ready()
  assert.equal(await page.evaluate(()=>wallet.cents),initial[1]-50)
  await press('Enter')
  await page.waitForTimeout(500)
  assert(await page.evaluate(()=>{
   const samples=new Float32Array(meter.fftSize)
   meter.getFloatTimeDomainData(samples)
   return samples.every(value=>value===0)
  }))
  await press('Escape')
  await page.waitForFunction(()=>!arcade.active)
  assert(await page.evaluate(()=>player.muted&&meter.context.state==='closed'&&!document.querySelector('#arcade iframe')))
  await page.selectOption('#look','25')
  await page.waitForFunction(()=>msg.textContent.includes('Play bubble hockey'))
  await press('e');await page.waitForFunction(()=>hockey.open)
  await press('Escape');await page.waitForFunction(()=>!hockey.open)
  assert.deepEqual(errors,[])
  console.log('MAME automatic host ZIP without picker, loose override, credit, fighter movement, sound, mute, mouse lock, exit and hockey passed')
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1})
