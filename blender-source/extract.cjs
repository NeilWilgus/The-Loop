const fs=require('fs'),path=require('path'),{chromium}=require('playwright')
process.chdir(__dirname)
let source=fs.readFileSync('../The Loop Walkthrough.html','utf8')
const revised=process.argv.includes('--revised')
if(revised){
 const plan=JSON.stringify(JSON.parse(fs.readFileSync('../JSON/The Loop - Revised Rink.json','utf8'))).replaceAll('<','\\u003c')
 if(!/^const original=.*$/m.test(source))throw Error('Missing baseline')
 source=source.replace(/^const original=.*$/m,()=> 'const original='+plan)
}
const mark=(key,n)=>{if(!source.includes(key))throw Error(key);source=source.replace(key,()=> 'tag='+JSON.stringify(n)+';\n'+key)}
source=source.replace("function add(geo,c,mode='lit'){",`const parts=[];let tag='Floor/Stage'
function add(geo,c,mode='lit'){
 parts.push({geo,c,mode,tag})`)
for(const [key,label] of [
 ['add(ground.rotateX','Floor/Carpet'],['add(rampSurface','Floor/Locker ramp'],['const points=loop','Floor/Step'],['block(16,H+.05','Ceiling/Tile grid'],['block(2.5,0,9.875','Floor/Bathrooms'],['for(let x=2.4384','Ceiling/Fixtures'],['for(let [x,z] of settings.blacklights','Ceiling/Blacklights'],['for(const center of centers)','Disco/Mounts'],['const doors=plan','Walls/Shell'],['for(let z of [7.5,12.375])','Service/Restrooms'],['block(28.5,1.15','Walls/Entry'],['for(let i=0;i<8;i++)for(let j=0;j<4;j++)','Service/Skate rental'],['const counter=local','Service/Concessions'],['block(...settings.djConsole','Service/DJ console'],['for(const [x,y,z] of settings.speakers)','Disco/Speakers']])mark(key,label)
source=source.replace('const {x,y:z,u,v,bulbs','tag="Disco/"+bar.name;const {x,y:z,u,v,bulbs').replace('let {x,y:z,u,v,kind:k}=s','tag="Walls/"+s.name;let {x,y:z,u,v,kind:k}=s').replace('let {x,y:z,u,v,kind}=t','tag=t.kind+"/"+t.name;let {x,y:z,u,v,kind}=t')
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage();p.on('pageerror',console.error)
await p.setContent(source);await p.waitForFunction(()=>logoArt.complete&&scene.children.some(m=>m.material?.uniforms?.art))
const data=await p.evaluate(()=>{
 const tex={},names=new Map([[brown,'Umber'],[tan,'Camel'],[pine,'Pine'],[ceil,'Ceiling'],[tile,'Ceramic'],[carpet,'Carpet']])
 scene.updateMatrixWorld(true)
 parts.push({tag:'Floor/Epoxy',geo:ice.geometry,c:'#fffcf7',mode:'ice'})
 for(let m of scene.children)if(m.material?.uniforms?.art){
 const c=m.material.uniforms.art.value;names.set(c,'Emblem')
 parts.push({tag:'Disco/Loop sign',geo:m.geometry.clone().applyMatrix4(m.matrixWorld),c,mode:'emblem'})
 }
 const meshes=parts.map(({tag,geo,c,mode})=>{
 let name=c
 if(c.isTexture){
 if(!names.has(c))names.set(c,'Graphic'+names.size)
 name=names.get(c)
 if(!tex[name]&&name!=='Carpet')tex[name]=c.image.toDataURL().split(',')[1]
 }
 return [tag,name,mode,Array.from(geo.attributes.position.array),Array.from(geo.attributes.uv.array),geo.index?Array.from(geo.index.array):null]
 })
 return {meshes,tex,bulbs:lamps.map(l=>[l.x,l.z,l.color.getHexString(),l.k,l.phase]),settings}
})
for(let [name,bytes] of Object.entries(data.tex))fs.writeFileSync(name+'.png',Buffer.from(bytes,'base64'))
delete data.tex
fs.writeFileSync(revised?'revised.json':'scene.json',JSON.stringify(data));console.log(data.meshes.length,data.bulbs.length,[...new Set(data.meshes.map(a=>a[0]))].slice(-26))
}finally{await b.close()}})()
