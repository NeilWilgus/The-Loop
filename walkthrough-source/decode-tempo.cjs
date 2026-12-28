const {chromium}=require(require('path').join(require('os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
  const p=await browser.newPage()
  await p.setContent('<input type=file>')
  for await (const line of require('readline').createInterface({input:process.stdin})){
   await p.setInputFiles('input',JSON.parse(line))
   const data=await p.evaluate(async()=>{
    const ctx=new OfflineAudioContext(1,1,8000)
    const decoded=await ctx.decodeAudioData(await document.querySelector('input').files[0].arrayBuffer())
    const samples=decoded.getChannelData(0).subarray(0,2400000)
    if(decoded.numberOfChannels>1){
     const right=decoded.getChannelData(1)
     for(let i=0;i<samples.length;i++)samples[i]=(samples[i]+right[i])*.5
    }
    const bytes=new Uint8Array(samples.buffer,0,samples.byteLength)
    let s=''
    for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768))
    return btoa(s)
   })
   const bytes=Buffer.from(data,'base64')
   process.stdout.write(bytes.length+'\n')
   process.stdout.write(bytes)
  }
 }finally{await browser.close()}
})()
