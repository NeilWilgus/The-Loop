const {chromium}=require(require('os').homedir()+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const {pathToFileURL}=require('url'),path=require('path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 p.setDefaultTimeout(18000)
 p.on('pageerror',e=>console.log('ERROR',e.message,e.stack.slice(0,250)))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,350))})
 await p.goto(pathToFileURL(path.resolve(__dirname,'../The Loop Walkthrough.html')).href+'?admission=1',{timeout:60000})
 await p.waitForTimeout(2000)
 const snap=async n=>p.screenshot({path:path.join(__dirname,n+'.jpg'),quality:90,timeout:30000})
 await p.click('#startRink');await p.click('#cards button:last-child');await p.click('#pass');await p.keyboard.press('e');await p.evaluate(()=>welcomeUntil=0)
 for(const [i,name] of [[28,'customer'],[29,'clerk'],[14,'phone'],[2,'arcade']]){
  await p.evaluate(i=>{jump(i);document.body.classList.add('lock')},i)
  await p.waitForTimeout(500);await snap('tickets-'+name)
 }
 console.log(await p.evaluate(()=>[free(25,1.5),free(23.5,3),free(21,3),free(22,1.5),free(5,16),free(5,18),free(5,20),free(20.72,2.17),free(23.99,1.59)]))
 await p.goto(pathToFileURL(path.resolve(__dirname,'../The Loop Planner.html')).href)
 const tab=p.waitForEvent('popup')
 await p.click('#preview')
 const pop=await tab;pop.on('pageerror',e=>console.error(e.message));await pop.waitForLoadState()
 await pop.evaluate(()=>{x=24.18;z=1.59;pitch=.07;yaw=1.53})
 await pop.waitForTimeout(600)
 console.log('preview',await pop.evaluate(()=>[plan.length,typeof ticketWindow,free(23.5,3),free(22,1.5),free(5,16)]))
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,750));process.exitCode=1})
