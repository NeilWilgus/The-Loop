// Exercise the same shader variants and vertex buffers that the first playable frame uses.
function prepareLobby(){
 if(desk.skater()||!desk.visible())return
 const actors=friends.prepare()
 const camera=cam.clone()
 camera.clearViewOffset();camera.zoom=1;camera.updateProjectionMatrix()
 const [X,Z,A]=places[0]
 camera.position.set(X+2.4*sin(A),1.83,Z+2.4*cos(A));camera.rotation.set(-.49,A,0,'YXZ')
 const buffer=new T.WebGLRenderTarget(96,54,{type:film?.texture.type||T.UnsignedByteType})
 const previous=renderer.getRenderTarget()
 try{
  for(const a of actors){
   a.group.position.set(X,0,Z)
   a.pose(0,1,0,0,0)
  }
  const gear=actors[0].streetGear()
  gear.dress(true)
  renderer.setRenderTarget(buffer)
  renderer.render(scene,camera)
  gear.wearSkates()
 }finally{
  renderer.setRenderTarget(previous)
  buffer.dispose()
  for(const {group} of actors){group.position.set(0,0,0);group.visible=false}
 }
}

const frameMeter=(()=>{
 const panel=document.createElement('output')
 panel.style.cssText='position:fixed;top:8px;right:8px;z-index:99999;background:#090818dc;color:white;padding:6px 10px;font:13px monospace;pointer-events:none'
 panel.hidden=true
 document.body.append(panel)
 let start=0,count=0,previousReset
 addEventListener('keydown',e=>{
  if(e.code!=='F3')return
  e.preventDefault()
  if(e.repeat)return
  panel.hidden=!panel.hidden
  if(panel.hidden){renderer.info.autoReset=previousReset;return}
  previousReset=renderer.info.autoReset
  renderer.info.autoReset=false
  renderer.info.reset()
  panel.textContent='Measuring…'
  start=performance.now();count=0
 })
 return ()=>{
  if(panel.hidden)return
  const now=performance.now(),elapsed=now-start
  count++
  if(elapsed>=500){
   const {calls,triangles}=renderer.info.render
   panel.textContent=Math.round(count*1000/elapsed)+' fps  '+(elapsed/count).toFixed(1)+' ms  '+calls+' draws  '+Math.round(triangles/1000)+'k triangles  ·  Skates '+skateAudio.status
   start=now;count=0
  }
  renderer.info.reset()
 }
})()
