const assert=require('node:assert/strict'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.join(require('node:os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
  await page.goto(pathToFileURL(path.resolve(__dirname,'..','The Loop Walkthrough.html')).href)
  const points=[
   [1.8,18.4],[.05,18.4],[.2,18.4],
   [2.5,14.7],[2.5,14.75],[2.5,10],
   [2.5,22],[2.5,22.05],[2.5,24.5],
   [5,18.4],[5.05,18.4],[6,18.4],[-.05,18.4]
  ]
  const levels=await page.evaluate(points=>{
   const testScene=new T.Scene(),testCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
   const material=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,uniforms:{point:{value:new T.Vector2()}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:arcadeUVShader+'uniform vec2 point;void main(){gl_FragColor=vec4(arcadeUV(point),0.,0.,1.);}'
   })
   const geometry=new T.PlaneGeometry(2,2),output=new T.WebGLRenderTarget(1,1)
   testScene.add(new T.Mesh(geometry,material))
   const previous=renderer.getRenderTarget(),pixel=new Uint8Array(4)
   try{
    return points.map(([x,z])=>{
     material.uniforms.point.value.set(x,z)
     renderer.setRenderTarget(output);renderer.render(testScene,testCam)
     renderer.readRenderTargetPixels(output,0,0,1,1,pixel)
     return pixel[0]
    })
   }finally{
    renderer.setRenderTarget(previous);output.dispose();geometry.dispose();material.dispose()
   }
  },points)
  assert(levels[0]>=165&&levels[0]<=166,'Arcade peak must be 65% of its previous strength')
  assert(levels[1]>0&&levels[1]<levels[2],'The arcade side of walls must fade inward')
  assert.deepEqual(levels.slice(3),Array(points.length-3).fill(0),'No UV contribution outside the arcade')
  assert.deepEqual(errors,[])
  console.log('GPU-verified arcade UV strength, wall fade and room isolation passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
