const {chromium}=require(require('os').homedir()+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const assert=require('node:assert/strict'),path=require('path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
 let srv
 try{
 const p=await b.newPage({viewport:{width:1040,height:620}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))})
 if(process.argv[2]==='local'){
  srv=require('child_process').spawn('python',['-u','-c',"from serve import Page,ThreadingHTTPServer;s=ThreadingHTTPServer(('127.0.0.1',0),Page);print(s.server_port);s.serve_forever()"],{cwd:__dirname,windowsHide:true})
  const port=await new Promise((ok,no)=>{srv.stdout.once('data',d=>ok(String(d).trim()));srv.once('error',no);srv.once('exit',()=>no(Error('Server failed')))})
  await p.goto('http://127.0.0.1:'+port+'/')
  await p.waitForFunction(()=>!document.querySelector('#boot'))
 }else await p.goto(require('url').pathToFileURL(path.resolve(__dirname,process.argv[2]||'../The Loop Walkthrough.html')).href)
 await p.click('#startRink');await p.click('#cards button:first-child')
 await p.waitForFunction(()=>!desk.visible()&&wallet&&!document.body.classList.contains('changing'))
 await p.evaluate(()=>{
  jump(10);welcomeUntil=0
  document.body.classList.add('lock')
  window.tickService=attendant.update
  attendant.update=()=>{}
  window.advanceService=(state,count=0)=>{
   let n=0
   while(attendant.state!==state&&n++<3000)tickService(.025)
   if(n>=3000)throw Error('Stuck '+attendant.state+' '+state)
   while(count-->0)tickService(.025)
  }
  advanceService('greet',15)
 })
 const snap=async name=>{await p.waitForTimeout(180);await p.screenshot({path:path.join(__dirname,'service-'+name+'.jpg')})}
 await snap('greet')
 await p.keyboard.press('e')
 assert.equal(await p.locator('#buy').textContent(),'Pay April')
 for(const name of ['Pizza','Popcorn','Pop - Small'])await p.click('[aria-label="Add '+name+'"]')
 await p.click('#buy')
 assert.deepEqual(await p.evaluate(()=>[wallet.cents,wallet.orders.length,shop.open]),[125,1,false])
 for(const i of [0,1,2]){
  await p.evaluate(()=>advanceService('fetch',18))
  await p.evaluate(()=>advanceService('give',2))
  if(i===1)await snap('soda')
  await p.evaluate(()=>{
   let n=0
   while(scene.getObjectByName('April').position.z<-.35&&n++<500)tickService(.025)
   for(let j=0;j<37;j++)tickService(.025)
  })
  await snap('serve'+i)
  await p.evaluate(()=>{for(let n=0;n<500&&attendant.state==='give';n++)tickService(.025)})
 }
 assert.equal(await p.evaluate(()=>attendant.busy),false)
 assert.equal(await p.evaluate(()=>{
  const visitor={activity:'Concessions',stop:4,snack:2}
  jump(1);attendant.request(visitor)
  for(let n=0;n<1200&&!visitor.carrying;n++)tickService(.025)
  return visitor.carrying
 }),true)
 await p.evaluate(()=>{jump(1);advanceService('wipe',20);advanceService('prep',20)})
 assert.deepEqual(errors,[])
 console.log('Walk-up, mixed order, three handoffs and cleanup passed')
 }finally{srv?.kill();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
