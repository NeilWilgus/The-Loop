const fs=require('fs'),{chromium}=require('playwright');
const src=fs.readFileSync('walkthrough-source/studio.js','utf8'),music=fs.readFileSync('walkthrough-source/music.js','utf8')
const tracks=JSON.parse(fs.readFileSync('Unreal/Content/LoopPlaylist.json'))
const extract=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const page=await b.newPage()
 try{
 const code=`const pi=Math.PI,catalog=${JSON.stringify(tracks)},songInfo=s=>({title:s.song,artist:s.artist})
 const texture=(w,h,paint)=>{let image=document.createElement("canvas");image.width=w;image.height=h;paint(image.getContext("2d"));return {image}}
 const transportLabels=['Previous','Play','Pause','Next']
 ${extract(src,'const controlsMap','const deckFace')}
 const sleeves=catalog.map(()=>({material:{map:texture(256,256,()=>{})}}))
 ${extract(src,'function paintSleeve','function studioTarget')}
 const readout=texture(1024,128,()=>{})
 ${extract(music,'function showTitle','function integer')}
 const results={Controls:controlsMap.image.toDataURL(),Idle:readout.image.toDataURL()}
 const atlas=texture(1536,1280,()=>{}).image
 catalog.forEach((t,i)=>{
   showTitle(t.song,t.artist);results['Track'+i]=readout.image.toDataURL()
   if(i<30){paintSleeve(i);atlas.getContext("2d").drawImage(sleeves[i].material.map.image,i%6*256,Math.floor(i/6)*256)}
 })
 results.Sleeves=atlas.toDataURL()
 window.output=results`
 page.on('pageerror',e=>console.log(e.stack));await page.addScriptTag({content:code})
 const out=await page.evaluate(()=>window.output)
 for(const [k,v] of Object.entries(out))fs.writeFileSync('Unreal/SourceArt/DJ_'+k+'.png',Buffer.from(v.split(',')[1],'base64'))
 console.log(Object.keys(out).length)
 }finally{await b.close()}
})()


