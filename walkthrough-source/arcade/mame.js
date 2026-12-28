class RomError extends Error{
 constructor(message){super(message);this.name='RomError'}
}
function crc32(bytes){
 let crc=-1
 for(const byte of bytes){
  crc^=byte
  for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
 }
 return ((~crc)>>>0).toString(16).padStart(8,'0')
}
async function romSet(game,files,win){
 const zip=win.fflate
 const entries=Object.entries(game.chips)
 if(files.length===1&&/\.7z$/i.test(files[0].name))
  throw new RomError('Extract the .7z first, then select all '+entries.length+' ROM files')
 if(Array.from(files).reduce((total,file)=>total+file.size,0)>8388608||files.length>entries.length+(game.extraFiles??0))
  throw new RomError('Choose only the '+game.name+' ROMs')
 const parts=new Map()
 if(files.length===1&&files[0].name.toLowerCase().endsWith('.zip')){
  const bytes=new win.Uint8Array(await files[0].arrayBuffer())
  let total=0
  try{
   const unpacked=zip.unzipSync(bytes,{filter:entry=>{
    total+=entry.originalSize
    return total<=8388608&&entry.originalSize>0
   }})
   for(const part of Object.values(unpacked))parts.set(crc32(part),part)
  }catch(error){throw new RomError('Invalid ZIP: '+error.message)}
 }else{
  for(const file of files){
   const part=new win.Uint8Array(await file.arrayBuffer())
   parts.set(crc32(part),part)
  }
 }
 const checked={}
 for(const [name,crc] of entries){
  if(!parts.has(crc))throw new RomError('Missing or invalid '+name+' · Check installation or Settings')
  checked[name]=parts.get(crc)
 }
 return zip.zipSync(checked,{level:0})
}
function script(doc,url){
 return new Promise((resolve,reject)=>{
  const tag=doc.createElement('script')
  tag.src=new URL(url,document.baseURI).href
  tag.onload=resolve
  tag.onerror=()=>reject(Error('Missing local MAME dependency'))
  doc.head.append(tag)
 })
}
export async function openBoard(game,files,glass,assets,volume,status,signal){
 if(game.core!=='mame2003_plus')throw Error('Unsupported arcade core')
 const frame=document.createElement('iframe')
 frame.tabIndex=-1;frame.title=game.name
 glass.replaceChildren(frame)
 const win=frame.contentWindow,doc=win.document
 const canvas=doc.createElement('canvas')
 doc.body.style.cssText='margin:0;background:black;overflow:hidden'
 canvas.style.cssText='display:block;width:100vw;height:100vh;image-rendering:pixelated'
 doc.body.append(canvas)
 let core
 signal.addEventListener('abort',()=>{
  core?.pauseMainLoop()
  const audio=core?.AL.currentCtx?.audioCtx
  if(audio&&audio.state!=='closed')audio.close()
  frame.remove()
 },{once:true})
 await script(doc,assets.zip)
 const rom=await romSet(game,files,win)
 signal.throwIfAborted()
 const [response]=await Promise.all([fetch(assets.wasm,{signal}),script(doc,assets.loader)])
 if(!response.ok)throw Error('Missing MAME core')
 const wasmBinary=win.fflate.gunzipSync(new win.Uint8Array(await response.arrayBuffer()))
 signal.throwIfAborted()
 let loaded=false,failed=false
 function log(line){
  if(line.endsWith('Matched game driver: '+game.rom.slice(0,-4)))loaded=true
  if(/Failed to load content|readroms failed|Required files are missing/.test(line)){
   console.warn(line)
   failed=true
  }
 }
 core=await win.EJS_Runtime({
  canvas,wasmBinary,noInitialRun:true,callbacks:{},parent:doc.body,
  print:log,printErr:log
 })
 signal.throwIfAborted()
 const fs=core.FS,dir='/home/web_user/.config/retroarch'
 fs.mkdirTree(dir)
 fs.mkdirTree('/data/saves')
 fs.writeFile(dir+'/retroarch.cfg','video_smooth = false\nvideo_vsync = true\naudio_latency = 64\nsavefile_directory = "/data/saves"\n')
 fs.writeFile('/'+game.rom,new win.Uint8Array(rom))
 status.textContent='MAME · Machine self-test…'
 core.callMain(['-v','/'+game.rom])
 if(!loaded||failed)throw new RomError('MAME could not load '+game.name)
 core.resumeMainLoop()
 const buttons={fire:0,action2:8,action3:1,start:3,up:4,down:5,left:6,right:7,coin:2}
 const send=(action,on)=>core._simulate_input(0,buttons[action],Number(on))
 const pressed=new Map()
 function release(){
  pressed.clear()
  for(const action of Object.keys(buttons))send(action,false)
 }
 function key(action,on){
  if(!(action in buttons)||action==='coin')return
  if(on){
   const token={until:core._get_current_frame_count()+3}
   pressed.set(action,token)
   send(action,true)
   if(action===game.keys.Enter)status.textContent='MAME · '+game.name
  }else{
   // Even a very quick tap must span an emulated input poll.
   const token=pressed.get(action)
   if(!token)return
   function lift(){
    if(signal.aborted||pressed.get(action)!==token)return
    if(core._get_current_frame_count()<token.until){win.requestAnimationFrame(lift);return}
    pressed.delete(action)
    send(action,false)
   }
   lift()
  }
 }
 async function until(count){
  while(core._get_current_frame_count()<count){
   await new Promise(resolve=>requestAnimationFrame(resolve))
   signal.throwIfAborted()
  }
 }
 await until(5)
 const audio=core.AL.currentCtx
 if(!audio)throw Error('MAME audio unavailable')
 audio.sources.forEach(source=>source.gain.gain.value=volume)
 await audio.audioCtx.resume()
 // MAME's native screenshot is unrotated. Verify the game's credit digit,
 // not just a running RetroArch frame counter (also active after load errors).
 async function creditPixels(){
  if(fs.analyzePath('/screenshot.png').exists)fs.unlink('/screenshot.png')
  core._cmd_take_screenshot()
  while(!fs.analyzePath('/screenshot.png').exists)await until(core._get_current_frame_count()+1)
  const bytes=fs.readFile('/screenshot.png')
  fs.unlink('/screenshot.png')
  const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}))
  const probe=document.createElement('canvas')
  probe.width=probe.height=8
  const ctx=probe.getContext('2d')
  const {x,y,green,color}=game.creditTile
  ctx.drawImage(bitmap,-x,-y);bitmap.close()
  signal.throwIfAborted()
  const pixels=ctx.getImageData(0,0,8,8).data
  let lit=0
  for(let i=0;i<pixels.length;i+=4){
   if(color?Math.max(pixels[i],pixels[i+1],pixels[i+2])>150:
      pixels[i+1]>180&&(green||(pixels[i]>180&&pixels[i+2]>180)))lit++
  }
  return lit
 }
 core._set_ff_ratio(4)
 core._toggle_fastforward(1)
 await until(game.bootFrames)
 core._toggle_fastforward(0)
 const empty=await creditPixels()
 if(empty!==game.creditTile.empty)throw Error(`MAME did not reach the coin screen (${empty})`)
 send('coin',true)
 await until(core._get_current_frame_count()+5)
 send('coin',false)
 await until(core._get_current_frame_count()+25)
 const paid=await creditPixels()
 if(paid!==game.creditTile.paid)throw Error(`Credit not acknowledged (${paid}) · No charge`)
 status.textContent='Credit 1 · Press Enter'
 return {key,release}
}
