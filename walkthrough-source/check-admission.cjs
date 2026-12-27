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
 await p.click('#startRink');await p.click('#cards button:last-child')
 const assert=require('assert')
 await snap('entry')
 console.log(await p.evaluate(()=>[wallet,house.value,free(25,1.5),free(23.5,3),free(25,10),ticketDesk.X]))
 assert(await p.evaluate(()=>{
  for(let n=0;n<=120;n++)if(!free(28.9-2.6*n/120,13.5-n*.1))return false
  for(let n=0;n<=23;n++)if(!free(26.3-.1*n,1.5))return false
  return !free(24.9,10)&&!free(23.5,3)
 }))
 await p.keyboard.press('4')
 await p.waitForTimeout(500);await snap('give')
 assert(await p.evaluate(()=>needsPass()&&nearKim()&&!free(23.5,3)))
 await p.keyboard.press('e')
 assert(await p.evaluate(()=>!needsPass()&&free(23.5,3)&&wallet.cents===400))
 assert(await p.evaluate(()=>{for(let n=0;n<42;n++)if(!free(23.5,1.5+n*.1))return false;return true}))
 await p.keyboard.press('b')
 for(const [i,name] of [[14,'moved'],[2,'games'],[2,'cockpit']]){
 await p.evaluate(i=>{jump(i);document.body.classList.add('lock');welcomeUntil=0;if(i===14){x=22.49;z=13.29;yaw=-Math.PI/2}},i)
 if(name==='cockpit')await p.evaluate(()=>{x=2.67;z=17.95;yaw=-.638;pitch=-.34})
 await p.waitForTimeout(500);await snap(name)
 }
 for(let j=0;j<4;j++){
 await p.keyboard.press('c');await p.keyboard.press(String(j+1))
 console.log(await p.evaluate(()=>[wallet,x,z,house.value]))
 if(j<3){
 assert(await p.evaluate(()=>needsPass()&&wallet.cents===400&&x===28.9))
 await p.click('#pass');await p.click('#pass')
 }
 assert(await p.evaluate(()=>!needsPass()&&house.value===.1))
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,750));process.exitCode=1})
