const fs=require('fs')
process.chdir(__dirname)
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const props=JSON.parse(read('east-arcade.json')),phone=JSON.parse(read('gte.json'))
// The original Lobby export starts with the phone body and its separate lettering.
const board=props.objects.findIndex(([g,k])=>g==='Lobby'&&k==='Cork and oak notice board')
if(board<0||!phone.objects.length)throw Error('Check lobby export')
props.objects=props.objects.filter(([g],i)=>g!=='Lobby'||i>=board).concat(phone.objects)
Object.assign(props.geometry,phone.geometry)
Object.assign(props.images,phone.images)
props.images['Loop concession menu.png']='data:image/png;base64,'+fs.readFileSync('../images/Loop concession menu.png').toString('base64')
props.geometry['Backlit Coke menu']={'Loop concession menu.png':props.geometry['Backlit Coke menu']['Coke menu reference.jpg']}
delete props.images['Coke menu reference.jpg']
const amy=Object.fromEntries(fs.readdirSync('../Sounds/Amy').filter(f=>/^[a-z0-9]+\.mp3$/.test(f))
 .map(f=>[f.slice(0,-4),'data:audio/mpeg;base64,'+fs.readFileSync('../Sounds/Amy/'+f).toString('base64')]))
const photo=name=>'data:image/webp;base64,'+fs.readFileSync('../images/'+name+'.webp').toString('base64')
props.concession={amy,pizza:photo('amy-pizza'),oven:photo('tombstone-oven')}
// Keep the original stainless workbench and microwave. Replace the two old ovens.
const appliances=props.geometry['Pizza ovens and microwave']
for(const [mode,encoded] of Object.entries(appliances)){
 const buf=Buffer.from(encoded,'base64'),keep=[]
 for(let at=0;at<buf.length;at+=72){
  if(buf.readFloatLE(at+8)<.901||buf.readFloatLE(at)>.64)keep.push(buf.subarray(at,at+72))
 }
 if(keep.length)appliances[mode]=Buffer.concat(keep).toString('base64')
 else delete appliances[mode]
}
// Clear two pairs of top-shelf bays, retaining the central plate and outer wheel displays.
const tray=props.geometry['Counter showcase wheels, trucks and stops']
const stock=Buffer.from(tray.flat,'base64'),kept=[]
for(let i=0;i<stock.length;i+=72){
 const x=Math.abs(stock.readFloatLE(i)),height=stock.readFloatLE(i+8)
 if(height<.72||x<.18||x>.9)kept.push(stock.subarray(i,i+72))
}
tray.flat=Buffer.concat(kept).toString('base64')
const used=new Set(props.objects.map(o=>o[1]))
for(const key of Object.keys(props.geometry))if(!used.has(key))delete props.geometry[key]
const roster=JSON.parse(read('../Unreal/Content/Skaters/roster.json'))
const kimClips=Object.fromEntries(fs.readdirSync('.').filter(f=>/^kim-[a-z]+\.mp3$/.test(f))
 .map(f=>[f.slice(4,-4),fs.readFileSync(f)]))
const guardClips=Object.fromEntries(fs.readdirSync('../Sounds/Guard').filter(f=>/^[a-z]+\.mp3$/.test(f))
 .map(f=>[f.slice(0,-4),fs.readFileSync('../Sounds/Guard/'+f)]))
for(const skater of roster){
 const file='../Unreal/Content/Skaters/'+skater.name+'.png'
 if(fs.existsSync(file))skater.photo='data:image/png;base64,'+fs.readFileSync(file).toString('base64')
}
const skateClips=Object.fromEntries(['Medium','Fast','Coasting'].map(name=>[name,fs.readFileSync('../Sounds/Skates/'+name+'.wav')]))
const bathrooms=require('./restrooms.cjs')()
// Pack repeated vertices losslessly to keep the standalone HTML within GitHub's file limit.
function offlineProps(){
 const geometry={}
 for(const [name,modes] of Object.entries(props.geometry)){
  geometry[name]={...modes}
  for(const [mode,encoded] of Object.entries(modes)){
   if(encoded.length<500000)continue
   const bytes=Buffer.from(encoded,'base64'),ids=new Map(),unique=[],indices=Buffer.alloc(bytes.length/6)
   for(let i=0;i<bytes.length;i+=24){
    const key=bytes.toString('latin1',i,i+24)
    if(!ids.has(key)){ids.set(key,ids.size);unique.push(bytes.subarray(i,i+24))}
    indices.writeUInt32LE(ids.get(key),i/6)
   }
   if(unique.length*24+indices.length<bytes.length)
    geometry[name][mode]={points:Buffer.concat(unique).toString('base64'),indices:indices.toString('base64')}
  }
 }
 return JSON.stringify({...props,geometry})
}
function render(web=false,emit){
const duckCall=fs.readFileSync('dj-shoot-the-duck.mp3')
const arcade=require('./arcade/build.cjs')(read,emit)
const ambienceFiles=Object.fromEntries(['till','drawer','unlock','latch'].map(id=>{
 const data=fs.readFileSync('../Sounds/Ambience/'+id+'.wav')
 return [id,web?emit('audio',id,'wav',data):'data:audio/wav;base64,'+data.toString('base64')]
}))
const wheels=web?'loopAssets.wheels':JSON.stringify(Object.fromEntries(
 Object.entries(skateClips).map(([name,clip])=>[name,'data:audio/wav;base64,'+clip.toString('base64')])
))
const split=web?'/*NEXT_FILE*/':''
const [gear,locker]=read('lockers.js').split('const lockers=')
if(!locker)throw Error('Locker helpers missing')
const details=read('doors.js')+'\n'+read('shadows.js')+'\n'+read('lighting.js')+'\n'+read('details.js').replace('/*ASSET_DATA*/',()=>web?'loopAssets.props':offlineProps().replaceAll('<','\\u003c'))
return read('after-hours.html').replace('/*BOOTH_GEOMETRY*/',()=>read('booths.js'))
 .replace('/*RESTROOMS*/',()=>read('restrooms.js').replace('/*FIXTURES*/',()=>JSON.stringify(bathrooms)))
 .replace('<!--FRONT_DESK-->',()=>read('front-desk.html')+read('arcade/display.html'))
 .replace('/*FRONT_DESK*/',()=>split+read('front-desk.js').replace('/*ROSTER*/[]',()=>web?'loopAssets.roster':JSON.stringify(roster).replaceAll('<','\\u003c')))
 .replace('/*FRIENDS*/',()=>split+read('background-skaters.js').replace('/*BACH_SHIRT*/',()=>JSON.stringify(
  web?emit('images','bach-twins','webp',fs.readFileSync('../images/bach-twins.webp')):photo('bach-twins')
 ))+'\n'+read('friends.js').replace('/*SLOW_SKATE*/',()=>read('slow-skate.js'))
  .replace('/*GUARD_CALLS*/{}',()=>web?'loopAssets.guard':JSON.stringify({
   default:'data:audio/wav;base64,'+fs.readFileSync('slow-down.wav').toString('base64'),
   ...Object.fromEntries(Object.entries(guardClips).map(([id,clip])=>[id,'data:audio/mpeg;base64,'+clip.toString('base64')]))
  })).replace('/*SKATERS*/',()=>web?'loopAssets.skaters':read('skaters.json')))
 .replace('/*TEMPO*/',()=>read('tempo.js').replace('/*BPM*/{}',JSON.stringify(JSON.parse(read('tempo.json')))))
 .replace('/*DEMO*/',()=>split+read('skating.js')+'\nconst lockers='+locker+'\n'+read('demo.js'))
 .replace('/*LIMBO*/',()=>read('shoot-the-duck.js').replace('/*DUCK_CALL*/',()=>JSON.stringify(
  web?emit('audio','dj-shoot-the-duck','mp3',duckCall):'data:audio/mpeg;base64,'+duckCall.toString('base64')
 ))+'\n'+read('limbo.js')+'\n'+read('performance.js'))
 .replace('/*PLAN*/',()=>web?'loopAssets.plan':read('../JSON/The Loop - Ticket Booth.json').replaceAll('<','\\u003c'))
 .replace('<!--ADMISSION-->',()=>read('wallet.html'))
 .replace('/*CONCESSIONS*/',()=>read('concessions.js')+'\n'+read('snack-service.js'))
 .replace('/*HOCKEY*/',()=>read('hockey.js'))
 .replace('<!--SNACKS-->',()=>read('snacks.html'))
 .replace('/*ADMIT*/',()=>read('admission.js').replace('/*KIM_AUDIO*/[]',()=>web?'loopAssets.kim':
  JSON.stringify(Object.fromEntries(Object.entries(kimClips).map(([id,clip])=>[id,'data:audio/mpeg;base64,'+clip.toString('base64')])))))
 .replace('/*TICKETS*/',()=>read('kim.js')+'\n'+read('tickets.js'))
 .replace('/*LIB*/',()=>web?'/*VENDOR*/':read('package/build/three.min.js'))
 .replace("'data:image/png;base64,LOOP_ART'",()=>web?'loopAssets.logo':"'data:image/png;base64,"+fs.readFileSync('../images/loop.png').toString('base64')+"'")
 .replace("'data:image/png;base64,CARPET_DATA'",()=>web?'loopAssets.carpet':"'data:image/png;base64,"+fs.readFileSync('../images/carpet.png').toString('base64')+"'")
 .replace('/*MUSIC*/',()=>split+read('music.js').replace('/*STUDIO*/',()=>read('studio.js'))+'\n'+read('skate-audio.js').replace('/*WHEELS*/',()=>wheels)+'\n'+read('ambience.js').replace('/*ROOM_AUDIO*/{}',()=>JSON.stringify(ambienceFiles)))
 .replace('/*OUTSIDE*/',()=>read('outside.js'))
 .replace('/*DETAILS*/',()=>details+'\n'+gear+'\n'+arcade)
}
const publish=process.argv.includes('--publish'),web=process.argv.includes('--web')
if(!web||publish)fs.writeFileSync(publish?'../The Loop Walkthrough.html':'preview.html',render())
if(web||publish)require('./web-build.cjs')({read,props,roster,render,skateClips,kimClips,guardClips})
