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
  page.setDefaultTimeout(20000)
  page.on('console',m=>{if(m.text().includes('skate sound'))console.log(m.text().slice(0,150))})
  // Meter the final browser mix, including only nodes actually connected to the output.
  await page.addInitScript(()=>{
   localStorage.setItem('loop.skateVolume','100')
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(dest,...args){
    if(dest!==this.context.destination)return connect.call(this,dest,...args)
    if(!window.meter){
     window.meter=this.context.createAnalyser()
     connect.call(meter,dest)
    }
    connect.call(this,meter,...args)
    return dest
   }
   window.wheelPeak=()=>{
    const samples=new Float32Array(meter.fftSize)
    meter.getFloatTimeDomainData(samples)
    return samples.reduce((peak,v)=>Math.max(peak,Math.abs(v)),0)
   }
  })
  await page.goto(url)
  await page.waitForFunction(()=>!document.querySelector('#boot'))
  await page.click('#optionsRink')
  assert.equal(await page.inputValue('#skateVolume'),'20')
  await page.locator('#deskVolume').fill('0')
  await page.locator('#skateVolume').fill('100')
  await page.click('#testSkates')
  await page.waitForFunction(()=>skateAudio.loaded===3)
  const peaks=await page.evaluate(async()=>{
   const values={}
   while(document.querySelector('#testSkates').textContent==='Stop test'){
    const status=document.querySelector('#skateStatus').textContent
    values[status]=Math.max(values[status]||0,wheelPeak())
    await new Promise(ok=>setTimeout(ok,25))
   }
   return values
  })
  console.log('Final mix peaks',peaks)
  for(const name of ['medium','fast','coasting'])assert(peaks['Playing '+name]>.08,name)
  // Use a real pointer drag during playback, starting from the previous maximum.
  await page.click('#testSkates')
  const box=await page.locator('#skateVolume').boundingBox()
  await page.mouse.move(box.x+box.width-8,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(box.x+8+.25*(box.width-16),box.y+box.height/2,{steps:7})
  await page.mouse.up()
  const reduced=Number(await page.inputValue('#skateVolume'))
  assert(reduced>=23&&reduced<=27,'Pointer drag failed '+reduced)
  await page.click('#skateDown')
  assert.equal(await page.textContent('#skatePercent'),(reduced-5)+'%')
  await page.click('#skateUp')
  await page.waitForFunction(n=>Math.abs(skateAudio.output.gain.value-n/100)<.001,reduced)
  await page.click('#deskBack')
  await page.click('#optionsRink')
  assert.equal(await page.inputValue('#skateVolume'),String(reduced))
  await page.reload()
  await page.waitForFunction(()=>!document.querySelector('#boot'))
  await page.click('#optionsRink')
  assert.equal(await page.inputValue('#skateVolume'),String(reduced))
  await page.locator('#deskVolume').fill('0')
  await page.click('#testSkates')
  await page.waitForFunction(()=>skateAudio.loaded===3)
  const quietPeak=await page.evaluate(async()=>{
   let peak=0
   while(skateStatus.textContent==='Playing medium'){
    peak=Math.max(peak,wheelPeak())
    await new Promise(ok=>setTimeout(ok,25))
   }
   return peak
  })
  console.log('Saved volume',reduced,'%, medium peak',quietPeak)
  assert(quietPeak>.06&&quietPeak<.24)
  await page.click('#deskBack')
  await page.click('#startRink')
  await page.click('#cards button:first-child')
  // The shared rink reserves the character asynchronously before enabling movement.
  await page.waitForFunction(()=>!desk.visible()&&wallet&&skateAudio.loaded===3&&context.state==='running')
  const master=await page.evaluate(()=>{
   friends.stumble=()=>0
   jump(3)
   return masterGain.gain.value
  })
  async function hear(name){
   await page.waitForFunction(want=>skateAudio.playing===want&&wheelPeak()>.02,name)
   console.log('Signal detected',name)
  }
  await page.keyboard.down('w')
  await hear('Medium')
  await page.keyboard.down('Shift')
  await hear('Fast')
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  await hear('Coasting')
  await page.waitForFunction(()=>!skateAudio.playing&&wheelPeak()===0)
  await page.keyboard.press('t')
  await hear('Medium')
  await page.keyboard.press('Home')
  await page.click('#optionsRink')
  await page.locator('#skateVolume').fill('0')
  await page.evaluate(()=>{
   const signal=context.createConstantSource()
   signal.offset.value=.05
   signal.connect(skateAudio.output);signal.start();signal.stop(context.currentTime+1)
  })
  await page.waitForTimeout(500)
  console.log(await page.evaluate(()=>[skateAudio.output.gain.value,context.state,wheelPeak(),document.querySelector('#skateVolume').value]))
  assert(await page.evaluate(()=>wheelPeak()<.00001))
  assert.equal(await page.evaluate(()=>masterGain.gain.value),master)
  assert.equal(await page.textContent('#skatePercent'),'0%')
  await page.click('#deskBack')
  await page.click('#automaticRink')
  await page.waitForTimeout(600)
  assert(await page.evaluate(()=>!skateAudio.playing&&wheelPeak()===0))
  await page.reload()
  await page.waitForFunction(()=>!document.querySelector('#boot'))
  await page.click('#optionsRink')
  assert.equal(await page.inputValue('#skateVolume'),'0')
  assert.deepEqual(errors,[])
  console.log('Skating, automatic mode, stopping, independent mute and persistence passed')
 }finally{server?.kill();await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
