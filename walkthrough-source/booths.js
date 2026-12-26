// Shared local geometry in metres. X crosses the table, Z runs along each seat.
function boothParts(){
 const pieces=[],pi=Math.PI
 function loft(rows,finish,cap){
  const v=rows.flat(),faces=[],n=rows[0].length
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
   const k=(j-1)*n,a=k+i,b=k+(i+1)%n
   faces.push([typeof finish==='function'?finish(i,j):finish,a,b,b+n,a+n])
  }
  const first=Array.from({length:n},(_,i)=>i)
  faces.push([cap,...first.slice().reverse()],[cap,...first.map(i=>v.length-n+i)])
  pieces.push({v,faces})
 }
 const enamel='#262120',rubber='#171519',edge='#d6995b',orange='#ff641d',back='#713c29'
 function tube(x,z,h0,h1,r,color){
  loft([h0,h1].map(y=>Array.from({length:16},(_,i)=>[x+r*Math.cos(i*pi/8),y,z-r*Math.sin(i*pi/8)])),color,color)
 }
 function foot(x,z,h,r){
  tube(x,z,.002,.023,r+.004,rubber)
  tube(x,z,.023,h,r,enamel)
  tube(x,z,h-.016,h,r+.002,'#514941')
  tube(x,z,h,h+.01,r*1.9,enamel)
 }
 function rect(w,d,r,y,x=0){
  const pts=[]
  for(let j=0;j<4;j++){
   const cx=(j===0||j===3?1:-1)*(w/2-r),cz=(j<2?-1:1)*(d/2-r)
   for(let k=0;k<=8;k++){
    const t=(j+k/8)*pi/2
    pts.push([x+cx+r*Math.cos(t),y,cz-r*Math.sin(t)])
   }
  }
  return pts
 }
 function brace(x,y,w,h,d){
  loft([y-h/2,y+h/2].map(v=>rect(w,d,.008,v,x)),enamel,enamel)
 }
 for(const side of [-1,1]){
  // Continuous bent laminate with a rolled nose and radiused upper corners.
  const path=[[.442,.432]]
  function curve(b,c,d,n){
   const a=path.at(-1)
   for(let i=1;i<=n;i++){
    const t=i/n,u=1-t
    path.push(a.map((v,j)=>v*u*u*u+3*b[j]*u*u*t+3*c[j]*u*t*t+d[j]*t*t*t))
   }
  }
  curve([.48,.452],[.55,.46],[.636,.451],16)
  curve([.711,.444],[.759,.439],[.797,.45],8)
  curve([.856,.463],[.868,.513],[.88,.587],16)
  curve([.899,.727],[.925,.892],[.961,.974],28)
  const arc=[0]
  for(let i=1;i<path.length;i++)arc.push(arc[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
  const rows=path.map(([x,y],i)=>{
   const a=path[Math.max(i-1,0)],b=path[Math.min(i+1,path.length-1)]
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
   const inset=Math.max(0,.066-Math.min(arc[i],arc.at(-1)-arc[i]))
   const end=.74-.066+Math.sqrt(Math.max(0,.066**2-inset**2))
   return [[0,-end+.003],[0,end-.003],[.003,end],[.014,end],[.017,end-.003],[.017,-end+.003],[.014,-end],[.003,-end]].map(([d,z])=>[side*(x+d*Math.sin(angle)),y-d*Math.cos(angle),z])
  })
  loft(rows,i=>i===0?orange:i===4?back:i===1||i===7?'#ff9141':edge,edge)
  brace(side*.665,.412,.067,.034,1.19)
  for(const z of [-.534,.534]){
   foot(side*.665,z,.385,.021)
   const plate=[.49,.79].map(x=>[[x*side,.429,z-.028],[x*side,.429,z+.028],[x*side,.409,z+.028],[x*side,.409,z-.028]])
   loft(plate,enamel,enamel)
  }
 }
 // Pale pine laminate and a thin matching band around the perimeter.
 for(const z of [-.455,.455]){
  foot(0,z,.692,.028)
  tube(0,z,.702,.728,.087,enamel)
 }
 brace(0,.716,.054,.026,1.12)
 loft([rect(.766,1.366,.088,.729),rect(.774,1.374,.092,.733),rect(.774,1.374,.092,.762),rect(.766,1.366,.088,.766)],
  (_,j)=>j===1?'#965632':j===2?'#db9f5f':'#f8c882','Pine')
 return pieces
}
const boothMeshes=boothParts()
function furnishBooth(X,Z,a){
 const groups=new Map()
 for(const {v,faces} of boothMeshes)for(const [finish,...ids] of faces){
  if(!groups.has(finish))groups.set(finish,{points:[],uv:[]})
  const {points,uv}=groups.get(finish)
  for(let j=1;j<ids.length-1;j++)for(const k of [ids[0],ids[j],ids[j+1]]){
   const [x,y,z]=v[k];points.push(x,y,z);uv.push(z/1.374+.5,x/.774+.5)
  }
 }
 for(const [finish,{points,uv}] of groups){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  add(geo.rotateY(-a).translate(X,0,Z),finish==='Pine'?pine:finish,'boothSet')
 }
 const c=cos(a),s=sin(a)
 for(const side of [-1,1]){
  seats.push({x:X+.68*side*c,z:Z+.68*side*s,yaw:-a+side*pi/2})
  solid.push({x:X+.705*side*c,z:Z+.705*side*s,w:.267,d:.74,radius:.058,feet:.534,c,s})
 }
 solid.push({x:X,z:Z,w:.387,d:.687,radius:.092,feet:.455,c,s})
}
