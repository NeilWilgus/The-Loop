const assert=require('node:assert/strict'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.join(require('node:os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const page=await browser.newPage(),errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(process.argv[2]||pathToFileURL(path.resolve(__dirname,'..','The Loop Walkthrough.html')).href)
  await page.click('#startRink');await page.click('#cards button:last-child')
  assert.equal(await page.evaluate(()=>hockey.start()),false)
  await page.selectOption('#look','25')
  await page.waitForFunction(()=>msg.textContent.includes('Play bubble hockey'))
  const position=await page.evaluate(()=>[x,z,yaw])
  const match=await page.evaluate(()=>{
   const panel=document.querySelector('#hockey')
   const press=code=>panel.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}))
   const puck=scene.getObjectByName('Hockey puck'),skater=scene.getObjectByName('Hockey skater 10')
   const grip=scene.getObjectByName('Hockey grip 1:2')
   document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',bubbles:true}))
   hockey.update(.3)
   const before=puck.position.y
   press('Space');hockey.update(.1)
   const spin=skater.rotation.z,moved=puck.position.y<before
   hockey.update(.9)
   return {score:panel.querySelector('#hockeyScore').textContent,spin:spin!==0,moved,
    onTable:skater.parent===puck.parent&&grip.parent===puck.parent&&!panel.querySelector('canvas')}
  })
  assert.deepEqual(match,{score:'1 : 0',spin:true,moved:true,onTable:true})
  await page.keyboard.press('Escape')
  await page.locator('#hockey').waitFor({state:'hidden'})
  await page.keyboard.press('e')
  await page.locator('#hockey').waitFor({state:'visible'})
  await page.keyboard.press('4')
  await page.keyboard.down('ArrowUp')
  assert.equal(await page.evaluate(()=>{
   const skater=scene.getObjectByName('Hockey skater 7'),grip=scene.getObjectByName('Hockey grip 1:3')
   const start=skater.position.y,handle=grip.position.y
   hockey.update(.1)
   return skater.position.y<start&&grip.position.y<handle
  }),true)
  await page.keyboard.up('ArrowUp')
  assert.equal(await page.textContent('#hockeyScore'),'0 : 0')
  await page.click('#hockey button')
  assert.deepEqual(await page.evaluate(()=>[x,z,yaw]),position)
  assert.deepEqual(errors,[])
  console.log('Hockey proximity, serve, goal, exit and fresh match passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
