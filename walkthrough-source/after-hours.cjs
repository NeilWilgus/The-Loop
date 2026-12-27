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
const details=read('doors.js')+'\n'+read('shadows.js')+'\n'+read('lighting.js')+'\n'+read('details.js').replace('/*ASSET_DATA*/',()=>JSON.stringify(props).replaceAll('<','\\u003c'))
const roster=JSON.parse(read('../Unreal/Content/Skaters/roster.json'))
for(const skater of roster){
 const file='../Unreal/Content/Skaters/'+skater.name+'.png'
 if(fs.existsSync(file))skater.photo='data:image/png;base64,'+fs.readFileSync(file).toString('base64')
}
const page=read('after-hours.html').replace('/*BOOTH_GEOMETRY*/',()=>read('booths.js'))
 .replace('<!--FRONT_DESK-->',()=>read('front-desk.html'))
 .replace('/*FRONT_DESK*/',()=>read('front-desk.js').replace('/*ROSTER*/[]',()=>JSON.stringify(roster).replaceAll('<','\\u003c')))
 .replace('/*FRIENDS*/',()=>read('friends.js').replace('GUARD_CALL',fs.readFileSync('slow-down.wav').toString('base64')).replace('/*SKATERS*/',()=>read('skaters.json')))
 .replace('/*DEMO*/',()=>read('lockers.js')+'\n'+read('demo.js'))
 .replace('/*LIMBO*/',()=>read('limbo.js'))
 .replace('/*PLAN*/',()=>read('../JSON/The Loop - Ticket Booth.json').replaceAll('<','\\u003c'))
 .replace('<!--ADMISSION-->',()=>read('wallet.html'))
 .replace('/*CONCESSIONS*/',()=>read('concessions.js'))
 .replace('/*HOCKEY*/',()=>read('hockey.js'))
 .replace('<!--SNACKS-->',()=>read('snacks.html'))
 .replace('/*ADMIT*/',()=>read('admission.js'))
 .replace('/*TICKETS*/',()=>read('kim.js')+'\n'+read('tickets.js'))
 .replace('/*LIB*/',()=>read('package/build/three.min.js'))
 .replace('LOOP_ART',fs.readFileSync('../images/loop.png').toString('base64'))
 .replace('CARPET_DATA',fs.readFileSync('../images/carpet.png').toString('base64'))
 .replace('/*MUSIC*/',()=>read('music.js').replace('/*STUDIO*/',()=>read('studio.js')))
 .replace('/*DETAILS*/',()=>details)
fs.writeFileSync(process.argv.includes('--publish')?'../The Loop Walkthrough.html':'preview.html',page)
