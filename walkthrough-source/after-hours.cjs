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
for(const skater of roster){
 const file='../Unreal/Content/Skaters/'+skater.name+'.png'
 if(fs.existsSync(file))skater.photo='data:image/png;base64,'+fs.readFileSync(file).toString('base64')
}
const skateClips=Object.fromEntries(['Medium','Fast','Coasting'].map(name=>[name,fs.readFileSync('../Sounds/Skates/'+name+'.wav')]))
function render(web=false){
const wheels=web?'loopAssets.wheels':JSON.stringify(Object.fromEntries(
 Object.entries(skateClips).map(([name,clip])=>[name,'data:audio/wav;base64,'+clip.toString('base64')])
))
const split=web?'/*NEXT_FILE*/':''
const [gear,locker]=read('lockers.js').split('const lockers=')
if(!locker)throw Error('Locker helpers missing')
const details=read('doors.js')+'\n'+read('shadows.js')+'\n'+read('lighting.js')+'\n'+read('details.js').replace('/*ASSET_DATA*/',()=>web?'loopAssets.props':JSON.stringify(props).replaceAll('<','\\u003c'))
return read('after-hours.html').replace('/*BOOTH_GEOMETRY*/',()=>read('booths.js'))
 .replace('<!--FRONT_DESK-->',()=>read('front-desk.html'))
 .replace('/*FRONT_DESK*/',()=>split+read('front-desk.js').replace('/*ROSTER*/[]',()=>web?'loopAssets.roster':JSON.stringify(roster).replaceAll('<','\\u003c')))
 .replace('/*FRIENDS*/',()=>split+read('friends.js').replace('/*SLOW_SKATE*/',()=>read('slow-skate.js')).replace("'data:audio/wav;base64,GUARD_CALL'",()=>web?'loopAssets.guard':"'data:audio/wav;base64,"+fs.readFileSync('slow-down.wav').toString('base64')+"'").replace('/*SKATERS*/',()=>web?'loopAssets.skaters':read('skaters.json')))
 .replace('/*DEMO*/',()=>split+'const lockers='+locker+'\n'+read('demo.js'))
 .replace('/*LIMBO*/',()=>read('limbo.js')+'\n'+read('performance.js'))
 .replace('/*PLAN*/',()=>web?'loopAssets.plan':read('../JSON/The Loop - Ticket Booth.json').replaceAll('<','\\u003c'))
 .replace('<!--ADMISSION-->',()=>read('wallet.html'))
 .replace('/*CONCESSIONS*/',()=>read('concessions.js')+'\n'+read('snack-service.js'))
 .replace('/*HOCKEY*/',()=>read('hockey.js'))
 .replace('<!--SNACKS-->',()=>read('snacks.html'))
 .replace('/*ADMIT*/',()=>read('admission.js'))
 .replace('/*TICKETS*/',()=>read('kim.js')+'\n'+read('tickets.js'))
 .replace('/*LIB*/',()=>web?'/*VENDOR*/':read('package/build/three.min.js'))
 .replace("'data:image/png;base64,LOOP_ART'",()=>web?'loopAssets.logo':"'data:image/png;base64,"+fs.readFileSync('../images/loop.png').toString('base64')+"'")
 .replace("'data:image/png;base64,CARPET_DATA'",()=>web?'loopAssets.carpet':"'data:image/png;base64,"+fs.readFileSync('../images/carpet.png').toString('base64')+"'")
 .replace('/*MUSIC*/',()=>split+read('music.js').replace('/*STUDIO*/',()=>read('studio.js'))+'\n'+read('skate-audio.js').replace('/*WHEELS*/',()=>wheels))
 .replace('/*DETAILS*/',()=>details+'\n'+gear)
}
const publish=process.argv.includes('--publish'),web=process.argv.includes('--web')
if(!web||publish)fs.writeFileSync(publish?'../The Loop Walkthrough.html':'preview.html',render())
if(web||publish)require('./web-build.cjs')({read,props,roster,render,skateClips})
