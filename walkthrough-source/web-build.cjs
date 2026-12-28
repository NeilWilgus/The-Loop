// Static release builder. Only public assets referenced by the walkthrough go here.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto')
const {gzipSync}=require('node:zlib')
module.exports=function buildSite({read,props,roster,render,skateClips,kimClips,guardClips}){
 const out=path.resolve(__dirname,'../web-dist')
 const files=new Set()
 function emit(dir,name,ext,bytes){
  const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16)
  const url=dir+'/'+name+'-'+hash+'.'+ext
  if(Buffer.byteLength(bytes)>25*1024*1024)throw Error('Oversize asset: '+url)
  if(!files.has(url)){
   files.add(url)
   fs.mkdirSync(path.join(out,dir),{recursive:true})
   if(!fs.existsSync(path.join(out,url)))fs.writeFileSync(path.join(out,url),bytes)
   if(['js','json','bin','css'].includes(ext)&&!fs.existsSync(path.join(out,url+'.gz')))
    fs.writeFileSync(path.join(out,url+'.gz'),gzipSync(bytes,{level:4}))
  }
  return url
 }
 const json=(name,obj)=>emit('data',name,'json',JSON.stringify(obj))
 function image(uri){
  const m=/^data:image\/(png|jpeg|webp);base64,/.exec(uri)
  if(!m)throw Error('Expected embedded picture')
  return emit('images','texture',m[1],Buffer.from(uri.slice(m[0].length),'base64'))
 }
 const packs=[]
 let chunks=[],length=0
 function flush(){
  if(!length)return
  packs.push(emit('models','props','bin',Buffer.concat(chunks)))
  chunks=[];length=0
 }
 const images={}
 for(const modes of Object.values(props.geometry)){
  for(const [mode,encoded] of Object.entries(modes)){
   if(props.images[mode]&&!images[mode])images[mode]=image(props.images[mode])
   const bytes=Buffer.from(encoded,'base64')
   if(bytes.length%24)throw Error('Invalid prop stride')
   if(length+bytes.length>4*1024*1024)flush()
   modes[mode]=[packs.length,length,bytes.length]
   chunks.push(bytes);length+=bytes.length
  }
 }
 flush()
 props.images=images
 const snacks=props.concession
 snacks.pizza=image(snacks.pizza);snacks.oven=image(snacks.oven)
 for(const [id,src] of Object.entries(snacks.amy))
  snacks.amy[id]=emit('audio','amy-'+id,'mp3',Buffer.from(src.split(',')[1],'base64'))
 const models=JSON.parse(read('skaters.json'))
 for(const m of Object.values(models)){
  if(!m.vertices)continue
  const v=Buffer.from(m.vertices,'base64'),i=Buffer.from(m.indices,'base64')
  m.vertices=emit('models','skater','bin',Buffer.concat([v,i]));m.indices=v.length
  if(m.knit)m.knit=image(m.knit)
  if(m.tee)m.tee.art=image(m.tee.art)
 }
 for(const s of roster)if(s.photo)s.photo=image(s.photo)
 const config={
  plan:json('floorplan',JSON.parse(read('../JSON/The Loop - Ticket Booth.json'))),
  roster:json('roster',roster),props:json('props',props),packs,
  skaters:json('skaters',models),
  logo:emit('images','logo','png',fs.readFileSync('../images/loop.png')),
  carpet:emit('images','carpet','png',fs.readFileSync('../images/carpet.png')),
  wheels:Object.fromEntries(Object.entries(skateClips).map(([name,clip])=>[name,emit('audio',name.toLowerCase(),'wav',clip)])),
  guard:{default:emit('audio','guard','wav',fs.readFileSync('slow-down.wav')),
   ...Object.fromEntries(Object.entries(guardClips).map(([id,clip])=>[id,emit('audio','guard-'+id,'mp3',clip)]))},
  kim:Object.fromEntries(Object.entries(kimClips).map(([id,clip])=>[id,emit('audio','kim-'+id,'mp3',clip)])),
  vendor:emit('js','three','js',read('package/build/three.min.js'))
 }
 // Keep classic script semantics: the planner, headset and tests use these globals.
 const [markup,code]=render(true,emit).split('<script>/*VENDOR*/</script>')
 if(!code)throw Error('Missing engine split point')
 const headset=read('headset.html')
 const css=[]
 let html=(markup+headset.split('<script>')[0]).replace(/<style>([\s\S]*?)<\/style>/g,(_,s)=>{css.push(s);return ''})
 const parts=code.replace(/^\s*<script>/,'').replace(/<\/script>\s*$/,'').split('/*NEXT_FILE*/')
 const names=['world','sound','menu','skaters','game']
 if(parts.length!==names.length)throw Error('Unexpected game script count')
 config.scripts=parts.map((part,i)=>emit('js',names[i],'js',part))
 config.scripts.push(emit('js','headset','js',headset.split('<script>')[1].split('</script>')[0]))
 const style=emit('css','rink','css',css.join('\n'))
 const loader=emit('js','loader','js',read('loader.js'))
 const manifest=json('release',config)
 html=html.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="'+style+'">')
 html+=read('loading.html')+'<script src="'+loader+'" data-release="'+manifest+'"></script>'
 // Change the entry point last so an interrupted build never publishes a half-written page.
 fs.writeFileSync(path.join(out,'index.tmp'),html)
 fs.renameSync(path.join(out,'index.tmp'),path.join(out,'index.html'))
 console.log('Web release:',files.size,'assets,',Buffer.byteLength(html),'bytes HTML')
}
