// Rebuild only wall geometry using the same geometry functions as the tour.
const fs=require('fs'),vm=require('vm'),assert=require('assert')
process.chdir(__dirname)
const T=require('../walkthrough-source/package/build/three.min.js')
const src=fs.readFileSync('../walkthrough-source/after-hours.html','utf8')
const project=JSON.parse(fs.readFileSync('../JSON/The Loop - Joined Walls.json','utf8'))
const plan=project.shapes,meshes=[]
function slice(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j)}
const lib=slice('function block(','function sign(')+src.match(/function segment\(.*$/m)[0]
const walls=slice('const doors=plan','for(let z of [7.5,12.375])').replace('let {x,y:z,u,v,kind:k}=s','tag="Walls/"+s.name;let {x,y:z,u,v,kind:k}=s')
const context={T,plan,cos:Math.cos,sin:Math.sin,pi:Math.PI,solid:[],H:project.scene.ceiling,scene:new T.Scene(),tag:'Walls/Shell'}
for(let [id,name] of Object.entries({brown:'Umber',tan:'Camel',pine:'Pine',tile:'Ceramic',ceil:'Ceiling',carpet:'Carpet'}))context[id]={name,isTexture:true}
context.add=(g,c,mode)=>meshes.push([context.tag,c.name||c,mode,Array.from(g.attributes.position.array),Array.from(g.attributes.uv.array),g.index?Array.from(g.index.array):null])
vm.runInNewContext(lib+'\n'+walls,context)
const expected=[[28.5,16],[29.5,16],[25,1],[25,2],[25,8.75],[25,11.25],[20.5,3],[21.5,3],[5,7.25],[5,8.25],[5,12],[5,13],[22,65],[23,65],[5,23],[5,24]]
for(const [tag,key,mode,v] of meshes){
 if(key!=='#38242a'||Math.min(...v.filter((_,i)=>i%3===1))>.01)continue
 const avg=k=>v.filter((_,i)=>i%3===k).reduce((a,b)=>a+b,0)/(v.length/3)
 const index=expected.findIndex(([x,z])=>Math.hypot(x-avg(0),z-avg(2))<.001)
 assert(index>=0,'Detached jamb on '+tag);expected.splice(index,1)
}
assert.equal(expected.length,0)
const spans=plan.filter(t=>['Wall','Half wall'].includes(t.kind))
const open=[]
for(const t of spans)for(const [x,z] of [[t.x,t.y],[t.u,t.v]]){
 if(x===0||z===0||z===70||x===25&&z>=16)continue
 if(spans.some(o=>{
  if(o===t)return false
  const dx=o.u-o.x,dz=o.v-o.y
  const f=Math.max(0,Math.min(1,((x-o.x)*dx+(z-o.y)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(o.x+f*dx-x,o.y+f*dz-z)<.001
 }))continue
 open.push([t.name,x,z])
}
console.log('Checked 16 door jambs and',spans.length*2,'wall endpoints. Free ends:',open)
assert.deepEqual(open.map(v=>v[0]).sort(),['3 ft wall 11','3 ft wall 27','3 ft wall 28','3 ft wall 42'])
fs.writeFileSync('joined-walls.json',JSON.stringify(meshes))
