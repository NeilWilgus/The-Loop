const assert=require('node:assert/strict'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.join(require('node:os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const page=await browser.newPage(),errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'..','The Loop Walkthrough.html')).href)
  const sign=require('node:fs').readFileSync(path.resolve(__dirname,'..','images','Loop concession menu.png'))
  await page.waitForFunction(src=>scene.getObjectsByProperty('isMesh',true).some(mesh=>mesh.material?.map?.image?.src===src),
   'data:image/png;base64,'+sign.toString('base64'))
  await page.click('#startRink');await page.click('#cards button:last-child')
  await page.evaluate(()=>{jump(10);orderSnacks()})
  for(const name of ['Pizza','Hot dog','Chips','Pop - Small'])await page.getByRole('button',{name:'Add '+name,exact:true}).click()
  assert.equal(await page.locator('#due').textContent(),'Total $3.50')
  await page.click('#buy')
  assert.deepEqual(await page.evaluate(()=>[wallet.cents,wallet.orders.length]),[50,1])
  assert.equal(await page.evaluate(()=>shop.open||orderSnacks()),false)
  await page.evaluate(()=>{for(let j=0;j<2000&&attendant.busy;j++)attendant.update(.05);orderSnacks()})
  assert.equal(await page.getByRole('button',{name:'Add Chips',exact:true}).isEnabled(),true)
  assert.equal(await page.getByRole('button',{name:'Add Slushie',exact:true}).isDisabled(),true)
  assert.deepEqual(errors,[])
  console.log('Original menu artwork, ordering prices and affordability passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
