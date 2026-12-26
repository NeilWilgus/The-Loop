process.chdir(__dirname)
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const template=read('tour.html').replace('/*TICKETS*/',()=>read('tickets.js')).replace('/*BOOTH_GEOMETRY*/',()=>read('booths.js')).replace('/*LIB*/',()=>read('package/build/three.min.js')).replace('LOOP_ART',fs.readFileSync('../images/loop.png').toString('base64')).replace('CARPET_DATA',fs.readFileSync('../images/carpet.png').toString('base64'))
const data=JSON.stringify(JSON.parse(read('../JSON/The Loop - Ticket Booth.json'))).replaceAll('<','\\u003c')
const page=template.replace('/*PLAN*/',()=>data)
if(process.argv.includes('--classic'))fs.writeFileSync('classic-preview.html',page)
const editor='../The Loop Planner.html'
const planner=read(editor).replace(/^const baseline=.*$/m,()=> 'const baseline='+data)
 .replace(/^const previewSource=.*$/m,()=>"const previewSource='"+Buffer.from(template).toString('base64')+"'")
fs.writeFileSync(editor,planner)

