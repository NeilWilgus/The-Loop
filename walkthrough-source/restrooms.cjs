// Read the two triangulated Blender exports already used by Unreal.
const fs=require('node:fs'),zlib=require('node:zlib')
const source=name=>fs.readFileSync(__dirname+'/../Unreal/SourceArt/'+name)
function readNodes(name){
 const b=source(name+'.fbx')
 if(b.readUInt32LE(23)!==7400)throw Error('Expected Blender FBX 7400')
 let at=27
 function property(){
  const type=String.fromCharCode(b[at++]),i=at
  if(type==='L'){at+=8;return b.readBigInt64LE(i)}
  if(type==='I'){at+=4;return b.readInt32LE(i)}
  if(type==='D'){at+=8;return b.readDoubleLE(i)}
  if(type==='F'){at+=4;return b.readFloatLE(i)}
  if(type==='C')return b[at++]
  if(type==='Y'){at+=2;return b.readInt16LE(i)}
  const n=b.readUInt32LE(i)
  if(type==='S'||type==='R'){at+=4+n;return b.toString('utf8',i+4,at).split('\0')[0]}
  const ctor={i:Int32Array,d:Float64Array,f:Float32Array,l:BigInt64Array,b:Uint8Array}[type]
  if(!ctor)throw Error('Unknown FBX property '+type)
  at+=12+b.readUInt32LE(i+8)
  const raw=b.subarray(i+12,at),data=b.readUInt32LE(i+4)?zlib.inflateSync(raw):raw
  return new ctor(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),0,n)
 }
 function nodes(end){
  const list=[]
  while(at+13<=end){
   const stop=b.readUInt32LE(at),count=b.readUInt32LE(at+4),len=b[at+12]
   if(!stop)break
   if(stop<=at||stop>end)throw Error('Invalid FBX node')
   at+=13
   const key=b.toString('ascii',at,at+len);at+=len
   const values=Array.from({length:count},property)
   const children=nodes(stop)
   list.push({key,values,children,get:k=>children.find(o=>o.key===k)})
   at=stop
  }
  return list
 }
 return nodes(b.length)
}

module.exports=function restroomAssets(){
 const palette=JSON.parse(source('restrooms.json')),hinges=JSON.parse(source('stalls.json'))
 const meshes=[],chunks=[]
 for(const name of ['SM_RestroomFixed','SM_StallDoor']){
  const file=readNodes(name),objects=file.find(o=>o.key==='Objects').children
  const links=file.find(o=>o.key==='Connections').children.map(o=>o.values)
  const materials=new Map(objects.filter(o=>o.key==='Material').map(o=>[o.values[0],o.values[1]]))
  for(const g of objects.filter(o=>o.key==='Geometry')){
   const label=g.values[1].split('.')[0]
   // Reuse the same fixture geometry at each matching location.
   if(/toilet [23]|Women toilet|Women vanity|Urinal 2/.test(label))continue
   const model=links.find(l=>l[1]===g.values[0])[2]
   const slots=links.filter(l=>l[2]===model&&materials.has(l[1])).map(l=>materials.get(l[1]))
   const positions=g.get('Vertices').values[0],points=g.get('PolygonVertexIndex').values[0]
   const layer=g.get('LayerElementNormal'),normals=layer.get('Normals').values[0],indices=layer.get('NormalsIndex')?.values[0]
   const surfaces=g.get('LayerElementMaterial').get('Materials').values[0]
   const groups=slots.map(()=>[]),vertices=new Map(),xyz=[],directions=[]
   for(let i=0;i<points.length;i++){
    const v=points[i],p=3*(v<0?~v:v),n=3*(indices?indices[i]:i)
    if((v<0)!==(i%3===2))throw Error('Expected triangles in '+label)
    const dx=Math.round(127*normals[n]),dy=Math.round(127*normals[n+2]),dz=Math.round(-127*normals[n+1])
    // Shade the original grout backing with a filtered 16 cm grid instead of
    // drawing thousands of separate tile boxes with subpixel gaps.
    const slot=surfaces.length===1?surfaces[0]:surfaces[Math.floor(i/3)]
    if(label.includes('tilework')&&['M_WC_Glaze','M_WC_Enamel'].includes(slots[slot]))continue
    const key=[p,dx,dy,dz].join(',')
    if(!vertices.has(key)){
     vertices.set(key,vertices.size)
     xyz.push(Math.round(4000*positions[p]),Math.round(4000*positions[p+2]),Math.round(-4000*positions[p+1]))
     directions.push(dx,dy,dz)
    }
    groups[slot].push(vertices.get(key))
   }
   if(vertices.size>65535||xyz.some(v=>v< -4096||v>61439)||groups.some(a=>a.length%3))throw Error('Mesh out of range: '+label)
   chunks.push(Buffer.from(Uint16Array.from(xyz,v=>v+4096).buffer),Buffer.from(directions))
   const parts=[]
   groups.forEach((group,i)=>{
    if(!group.length)return
    if(!palette[slots[i]])throw Error('Missing bathroom material '+slots[i])
    parts.push([slots[i],group.length])
    chunks.push(Buffer.from(Uint16Array.from(group).buffer))
   })
   meshes.push({label,count:vertices.size,parts})
  }
 }
 return {meshes,hinges,palette,bytes:zlib.deflateSync(Buffer.concat(chunks),{level:9}).toString('base64')}
}
