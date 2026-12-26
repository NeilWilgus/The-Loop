const {chromium}=require(require('os').homedir()+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const {pathToFileURL}=require('url'),path=require('path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
 const p=await b.newPage({viewport:{width:1200,height:760}})
 p.setDefaultTimeout(18000)
 p.on('pageerror',e=>console.log('ERROR',e.message,e.stack.slice(0,250)))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,350))})
 await p.goto(pathToFileURL(path.resolve(__dirname,'../The Loop Walkthrough.html')).href,{timeout:60000})
 await p.waitForTimeout(2000)
 const snap=async n=>p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:90,timeout:30000})
 await p.click('#startRink');await p.waitForSelector('#cards button')
 const assert=require('assert')
 const cards=await p.locator('#cards button').allInnerTexts()
 console.log(cards)
 for(const [i,name] of ['Neil','Billy','Scott','Mike'].entries()){
  assert(cards[i].toLowerCase().includes(name.toLowerCase()))
  assert(cards[i].toLowerCase().includes(i===3?'rental':'speed'))
 }
 await snap('updated-roster')
 await p.keyboard.press('1');assert(await p.evaluate(()=>desk.skater().name==='Neil'&&wallet.name==='Neil'))
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,750));process.exitCode=1})
