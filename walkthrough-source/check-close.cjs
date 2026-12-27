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
 for(const [i,name] of [[28,'kim'],[19,'display']]){
  await p.evaluate(i=>{jump(i);x=23.08;z=i===28?1.33:2.38;yaw=i===28?1.53:1.571;pitch=i===28?-.165:-.63;detailZoom(i===28?2.86:2.25);document.body.classList.add('lock')},i)
  await p.waitForTimeout(500);await snap('tickets-'+name);console.log(await p.evaluate(()=>[cam.position.toArray(),printTarget()?.name,printFaces.length]));if(i===19&&!await p.evaluate(()=>openPrint({clientX:480,clientY:270})&&printView.open))throw Error('Brochure did not open')
 }
 }finally{await b.close()}
})()
