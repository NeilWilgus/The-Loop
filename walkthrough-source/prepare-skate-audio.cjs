// Run after replacing a source recording. The game ships the resulting PCM WAV files.
const fs=require('node:fs'),path=require('node:path')
const {chromium}=require((()=>{try{return require.resolve('playwright')}catch{return require('os').homedir()+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'}})())
const dir=path.resolve(__dirname,'../Sounds/Skates')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  for(const [name,start,end,target] of [['Medium',.68,7.99,-17],['Fast',.98,6.95,-17],['Coasting',0,7,-22]]){
   const data=fs.readFileSync(path.join(dir,name+'.m4a'),'base64')
   const rate=24000
   const raw=await page.evaluate(async({data,start,end,rate})=>{
    const ctx=new OfflineAudioContext(1,Math.round(rate*(end-start)),rate)
    const source=ctx.createBufferSource()
    source.buffer=await ctx.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)
    const cut=ctx.createBiquadFilter()
    cut.type='highpass';cut.frequency.value=90
    source.connect(cut).connect(ctx.destination);source.start(0,start)
    const v=(await ctx.startRendering()).getChannelData(0)
    let bytes=''
    const buf=new Uint8Array(v.buffer)
    for(let i=0;i<buf.length;i+=8192)bytes+=String.fromCharCode(...buf.subarray(i,i+8192))
    return btoa(bytes)
   },{data,start,end,rate})
   const buf=Buffer.from(raw,'base64'),samples=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4)
   const db=()=>10*Math.log10(samples.reduce((sum,n)=>sum+n*n,0)/samples.length)
   const before=db(),gain=10**((target-before)/20)
   const wave=Buffer.alloc(44+samples.length*2)
   wave.write('RIFF');wave.writeUInt32LE(wave.length-8,4);wave.write('WAVEfmt ',8)
   wave.writeUInt32LE(16,16);wave.writeUInt16LE(1,20);wave.writeUInt16LE(1,22)
   wave.writeUInt32LE(rate,24);wave.writeUInt32LE(rate*2,28);wave.writeUInt16LE(2,32);wave.writeUInt16LE(16,34)
   wave.write('data',36);wave.writeUInt32LE(wave.length-44,40)
   for(let i=0;i<samples.length;i++){
    const taper=Math.min(1,i/(rate*.012),(samples.length-i-1)/(rate*.018))
    samples[i]=.78*Math.tanh(samples[i]*gain/.78)*taper
    wave.writeInt16LE(Math.round(32767*samples[i]),44+2*i)
   }
   console.log(name,before.toFixed(1),'->',db().toFixed(1),'dBFS')
   fs.writeFileSync(path.join(dir,name+'.wav'),wave)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
