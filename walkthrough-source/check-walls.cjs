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
 for(const [X,Z,A,name] of [[16.39,15.3,.42,'gap'],[11.8,12.55,.24,'snack'],[15.84,19.4,.77,'booths']]){
  await p.evaluate(([X,Z,A])=>{jump(1);x=X;z=Z;yaw=A;pitch=-.18;document.body.classList.add('lock')},[X,Z,A])
  await p.waitForTimeout(500);await snap('walls-'+name)
 }
 console.log(await p.evaluate(()=>[plan.length,counterLength,Array.from({length:26},(_,i)=>free(16.42,12.1+i*.1)),free(17.5,13),free(16.25,10.69),free(15,11.1),free(10.33,11.82)]))
 await p.goto(pathToFileURL(path.resolve(__dirname,'../The Loop Planner.html')).href)
 const tab=p.waitForEvent('popup')
 await p.click('#preview')
 const pop=await tab;pop.on('pageerror',e=>console.error(e.message));await pop.waitForLoadState()
 await pop.evaluate(()=>{x=24.18;z=1.59;pitch=.07;yaw=1.53})
 await pop.waitForTimeout(600)
 console.log('preview',await pop.evaluate(()=>[plan.length,counterLength,free(16.42,13),free(17.5,13)]))
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,750));process.exitCode=1})
