// Simulate the headset boundary, keeping Three's actual stereo camera and WebGL renderer.
const assert=require('node:assert/strict'),path=require('node:path')
const {spawn}=require('node:child_process')
const {chromium}=require(path.join(require('node:os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
;(async()=>{
 const server=spawn('python',['-B','-c',`
from serve import Page,ThreadingHTTPServer
with ThreadingHTTPServer(('127.0.0.1',0),Page) as server:
    print(server.server_port,flush=True)
    server.serve_forever()
`],{cwd:__dirname,stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const port=await new Promise((ok,no)=>{
   server.stdout.once('data',data=>ok(Number(data)))
   server.once('error',no)
   server.once('exit',()=>no(Error('Test server stopped')))
  })
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader','--disable-webgl2']})
  const page=await browser.newPage({hasTouch:true}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.text().includes('Shader Error')&&!errors.length)errors.push(m.text().slice(0,350))})
  page.on('dialog',async d=>{errors.push(d.message());await d.dismiss()})
  await page.addInitScript(()=>{
   delete AbortSignal.timeout
   delete Object.hasOwn
   delete Array.prototype.at
   delete Array.prototype.findLastIndex
   delete CanvasRenderingContext2D.prototype.roundRect
   for(const type of [WebGLRenderingContext,WebGL2RenderingContext])type.prototype.makeXRCompatible=async()=>{}
   window.XRWebGLLayer=class{
    constructor(session,gl,options){
     this.framebufferWidth=512;this.framebufferHeight=256;this.framebuffer=null
     window.scale=options.framebufferScaleFactor
    }
    getViewport(view){return {x:view.eye==='left'?0:256,y:0,width:256,height:256}}
   }
   class Session extends EventTarget{
    constructor(){super();this.renderState={};this.inputSources=[]}
    async requestReferenceSpace(type){window.reference=type;return {}}
    updateRenderState(state){Object.assign(this.renderState,state)}
    requestAnimationFrame(callback){
     return requestAnimationFrame(time=>callback(time,{getViewerPose:()=>({views:['left','right'].map((eye,i)=>({
      eye,projectionMatrix:new T.PerspectiveCamera(80,1,.05,110).projectionMatrix.elements,
      transform:{matrix:new T.Matrix4().makeRotationY(window.turn).setPosition(i?.032:-.032,0,0).elements}
     }))})}))
    }
    cancelAnimationFrame(id){cancelAnimationFrame(id)}
    async end(){this.dispatchEvent(new Event('end'))}
   }
   window.turn=0
   Object.defineProperty(navigator,'xr',{value:{
    isSessionSupported:async type=>type==='immersive-vr',
    requestSession:async type=>{
     if(type!=='immersive-vr'||!navigator.userActivation.isActive)throw Error('Missing VR gesture')
     return new Session()
    }
   }})
  })
  await page.goto('http://127.0.0.1:'+port)
  await page.waitForSelector('#rinkStatus',{state:'attached'})
  assert(!await page.evaluate(()=>renderer.capabilities.isWebGL2))
  assert(await page.isHidden('#enterVR'))
  await page.click('#automaticRink')
  const reservation=page.waitForResponse(r=>r.url().endsWith('/rink')&&r.request().postDataJSON().name==='Neil')
  await page.click('#cards button:first-child')
  assert.equal((await reservation).status(),200)
  await page.waitForFunction(()=>!desk.visible()&&desk.skater().name==='Neil'&&demo.active)
  const cost=await page.evaluate(()=>{
   const camera=new T.PerspectiveCamera(90,1.2,.05,110)
   const previous=[x,z,interiorProps.visible]
   interiorProps.visible=true
   function sample(){
    return [[24.92,1.5,Math.PI/2],[12,50,0]].map(([u,v,angle])=>{
     x=u;z=v;camera.position.set(u,1.62,v);camera.rotation.y=angle
     tour?.update()
     renderer.render(scene,camera)
     return renderer.info.render.triangles
    })
   }
   let tour
   const before=sample()
   tour=headsetTour()
   const during=sample()
   tour.restore();tour=null
   const after=sample()
   ;[x,z,interiorProps.visible]=previous
   return {before,during,after}
  })
  console.log('Triangles per eye at admission and on rink:',cost)
  assert.deepEqual(cost.after,cost.before)
  assert(cost.during.every((n,i)=>n>0&&n<cost.before[i]*.2))
  await page.waitForFunction(()=>current&&!player.paused&&player.currentTime>.5)
  await page.evaluate(()=>{
   window.seeks=0
   player.addEventListener('seeking',()=>window.seeks++)
   window.meter=context.createAnalyser()
   masterGain.connect(window.meter)
  })
  await page.click('#enterVR')
  await page.waitForFunction(()=>renderer.xr.isPresenting&&renderer.xr.getCamera().cameras.length===2)
  assert.equal(await page.evaluate(()=>window.reference),'local')
  assert(await page.evaluate(()=>window.scale<=.5))
  const start=await page.evaluate(()=>[x,z])
  await page.evaluate(()=>{window.turn=.65})
  await page.waitForFunction(([a,b])=>{
   const [left,right]=renderer.xr.getCamera().cameras
   // Three composes the rig into each eye's matrixWorld without parenting the eye cameras.
   const p=new T.Vector3().setFromMatrixPosition(left.matrixWorld)
   const q=new T.Vector3().setFromMatrixPosition(right.matrixWorld)
   const forward=new T.Vector3(0,0,-1).transformDirection(left.matrixWorld)
   return demo.active&&Math.hypot(x-a,z-b)>.15&&Math.abs(p.distanceTo(q)-.064)<.001&&
    Math.abs(p.y-eye)<.001&&Math.abs(p.x-x)<.04&&Math.abs(p.z-z)<.04&&
    forward.dot(new T.Vector3(-sin(yaw+.65),0,-cos(yaw+.65)))>.999
  },start)
  const audio=await page.evaluate(async()=>{
   const samples=new Float32Array(window.meter.fftSize)
   let audible=0
   const start=player.currentTime
   for(let i=0;i<20;i++){
    await new Promise(ok=>setTimeout(ok,100))
    window.meter.getFloatTimeDomainData(samples)
    if(samples.some(v=>Math.abs(v)>.00001))audible++
   }
   return {audible,seconds:player.currentTime-start,seeks:window.seeks}
  })
  console.log('VR audio:',audio)
  assert(audio.audible>=16&&audio.seconds>1.8&&audio.seeks<3)
  await page.evaluate(()=>renderer.xr.getSession().end())
  await page.waitForFunction(()=>!renderer.xr.enabled&&!document.querySelector('#enterVR').disabled)
  assert.match(await page.textContent('#enterVR'),/Last tour: [\d.]+ FPS/)
  await page.waitForFunction(()=>{
   const samples=new Float32Array(window.meter.fftSize)
   window.meter.getFloatTimeDomainData(samples)
   return samples.some(v=>Math.abs(v)>.00001)
  })
  const time=await page.evaluate(()=>clock.elapsedTime)
  await page.waitForFunction(t=>clock.elapsedTime>t+.1,time)
  assert.deepEqual(errors,[])
  console.log('Automatic VR tour, stereo separation, head rotation and desktop resume passed')
 }finally{await browser?.close();server.kill()}
})().catch(error=>{console.error(error);process.exitCode=1})
