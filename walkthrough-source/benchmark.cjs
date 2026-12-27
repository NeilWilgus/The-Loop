// Run against either the original file or a local web build. No music needed.
const {chromium}=require((()=>{try{return require.resolve('playwright')}catch{return require('os').homedir()+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'}})())
let url=process.argv[2]||require('url').pathToFileURL(require('path').resolve(__dirname,'../The Loop Walkthrough.html')).href
;(async()=>{
 let srv
 if(url==='local'){
  srv=require('child_process').spawn('python',['-u','-c',"from serve import Page,ThreadingHTTPServer;s=ThreadingHTTPServer(('127.0.0.1',0),Page);print(s.server_port);s.serve_forever()"],{cwd:__dirname,windowsHide:true})
  const port=await new Promise((ok,no)=>{srv.stdout.once('data',d=>ok(String(d).trim()));srv.once('error',no);srv.once('exit',()=>no(Error('Server failed')))})
  url='http://127.0.0.1:'+port+'/'
 }
 let browser
 try{
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 const page=await browser.newPage({viewport:{width:960,height:540}})
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,150))})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.stack.slice(0,500));errors.push(e.message)})
 page.on('response',r=>{if(r.status()>=400&&!r.url().includes('music.json'))errors.push(r.url().slice(0,90))})
 for(let run=1;run<=Number(process.argv[3]||1);run++){
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000})
 await page.waitForFunction(()=>document.querySelector('#cards button')&&typeof desk!=='undefined'&&!document.querySelector('#boot'),null,{timeout:30000})
 const result=await page.evaluate(async()=>{
 const now=()=>Math.round(performance.now()),raf=()=>new Promise(ok=>requestAnimationFrame(ok))
 const ready=now(),gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unknown'
 document.querySelector('#startRink').click()
 await new Promise(ok=>setTimeout(ok,1200))
 const times={}
 const wrap=(obj,k)=>{
  const f=obj[k]
  obj[k]=function(...args){const t=performance.now();const v=f.apply(this,args);times[k]=(times[k]||0)+performance.now()-t;return v}
 }
 wrap(friends,'update');wrap(lockers,'update');wrap(renderer,'render')
 let stats=[]
 renderer.info.autoReset=false;renderer.info.reset()
 const start=now()
 document.querySelector('#cards button').click()
 const frames=[]
 let last=start
 for(let i=0;i<36;i++){await raf();const t=now();if(i<3)stats.push([Math.round(times.update||0),Math.round(times.render||0),renderer.info.render.calls,renderer.info.render.triangles]);renderer.info.reset();frames.push(t-last);last=t}
 const sorted=frames.slice().sort((a,b)=>a-b)
 return {gpu,ready,menuTime:start-ready,first:frames.slice(0,8),median:sorted[18],p95:sorted[34],worst:sorted[35],stats,programs:renderer.info.programs.length,transferred:performance.getEntriesByType('resource').reduce((n,e)=>n+e.transferSize,0),skater:desk.skater()?.name,lobbyCulled:!interiorProps.visible}
 })
 console.log(JSON.stringify({run,...result}))
 if(run===Number(process.argv[3]||1)){
  await page.keyboard.press('F3')
  await page.waitForFunction(()=>[...document.querySelectorAll('output')].some(el=>!el.hidden&&el.textContent.includes(' fps')))
  await page.keyboard.press('F3')
  await page.evaluate(()=>jump(10))
  await page.waitForFunction(()=>interiorProps.visible)
 }
 if(errors.length||!result.skater||!result.lobbyCulled)throw Error(errors.slice(0,3).join(', ')||'Lobby failed')
 }
 }finally{srv?.kill();await browser?.close()}
})().catch(e=>{console.error(e.message.slice(0,420));process.exitCode=1})
