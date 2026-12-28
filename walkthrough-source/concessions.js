// The service position follows the diagonal countertop.
function counterPoint(u,d){
 return [snackLine[0]+u*cos(counterAngle)-d*sin(counterAngle),snackLine[1]+u*sin(counterAngle)+d*cos(counterAngle)]
}
const snackView=[...counterPoint(2.56,1.56),-counterAngle]
const shop=document.querySelector('#snacks')
const snackMenu=[['Pizza',150],['Hot dog',100],['Chips',25],['Pop - Small',75],['Pop - Large',100],['Slushie',150],['Popcorn',50]]
const priceText=cents=>'$'+(cents/100).toFixed(2)
const cart=snackMenu.map(()=>0)
let concessionAssets
// Map the four corners of the photographed surface to a subdivided mesh.
function snackPhoto(map,w,h,points,relief=false){
 const grid=new T.PlaneGeometry(w,h,relief?40:12,relief?28:8)
 const {position,uv}=grid.attributes
 for(let i=0;i<uv.count;i++){
  const u=uv.getX(i),v=1-uv.getY(i)
  const coord=k=>T.MathUtils.lerp(T.MathUtils.lerp(points[0][k],points[1][k],u),
   T.MathUtils.lerp(points[3][k],points[2][k],u),v)
  uv.setXY(i,coord(0),1-coord(1))
  if(relief){
   const edge=Math.min(u,v,1-u,1-v)
   const browning=.0012*sin(u*28+v*14)*cos(v*34-u*6)+.00065*sin(i*29)
   position.setZ(i,.004*Math.exp(-edge*24)+browning)
  }
 }
 grid.computeVertexNormals()
 return new T.Mesh(grid,new T.MeshBasicMaterial({map,side:T.DoubleSide}))
}
function snackTexture(src){
 const map=new T.TextureLoader().load(src)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
function makePanPizza(){
 const slice=new T.Group()
 const map=snackTexture(concessionAssets.pizza)
 const top=snackPhoto(map,.183,.131,[[.024,.514],[.582,.118],[.924,.513],[.271,.944]],true)
 const p=top.geometry.attributes.position
 const rim=[]
 for(let row=0;row<=28;row++)for(let col=0;col<=40;col++){
  const i=row*41+col,x=p.getX(i),y=p.getY(i)
  const corner=Math.max(0,1-Math.hypot(20-Math.abs(col-20),14-Math.abs(row-14))/2)
  p.setXYZ(i,x*(1-.036*corner)+.0008*sin(160*y+50*x),y*(1-.049*corner)+.001*sin(130*x-27*y),p.getZ(i)+.011)
 }
 // Wrap the exposed crust from the near edge of the photo around the cut sides.
 for(let i=0;i<40;i++)rim.push(i)
 for(let i=0;i<28;i++)rim.push(40+i*41)
 for(let i=40;i>0;i--)rim.push(28*41+i)
 for(let i=28;i>0;i--)rim.push(i*41)
 const pos=[],uv=[],indices=[]
 for(let i=0;i<=rim.length;i++){
  const j=rim[i%rim.length],u=i/rim.length*4,f=Math.abs((u%2)-1)
  const px=.316+f*.54,py=.876-.355*f
  for(const [k,scale] of [1,1.008,.993,.956].entries()){
   pos.push(p.getX(j)*scale,p.getY(j)*scale,[p.getZ(j),.008+.001*sin(i*7),-.006,-.009][k])
   uv.push(px,1-py-[0,.022,.047,.053][k])
   const a=i*4+k
   if(i&&k)indices.push(a-5,a-4,a,a-5,a,a-1)
  }
 }
 const edge=new T.BufferGeometry()
 edge.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 edge.setAttribute('uv',new T.Float32BufferAttribute(uv,2));edge.setIndex(indices)
 const crust=new T.Mesh(edge,new T.MeshBasicMaterial({map,color:0xe8c49a,side:T.DoubleSide}))
 const base=new T.Mesh(new T.PlaneGeometry(.173,.124).rotateX(pi),new T.MeshBasicMaterial({color:0xb9672e}))
 base.position.z=-.009
 slice.add(top,crust,base)
 return slice
}
let servingOven
function installPizzaOvens(matrix){
 const face=snackTexture(concessionAssets.oven)
 const rack=new T.Group()
 rack.name='Tombstone pizza ovens'
 rack.applyMatrix4(matrix)
 interiorProps.add(rack)
 for(const x of [-.92,.12]){
  const oven=new T.Group()
  oven.position.set(x,-.063,1.131);rack.add(oven)
  const box=(a,b,c,w,d,h,color,parent=oven)=>{
   const mesh=new T.Mesh(new T.BoxGeometry(w,d,h),new T.MeshBasicMaterial({color}))
   mesh.position.set(a,b,c);parent.add(mesh)
  }
  box(0,.15,0,.866,.33,.383,0x2a1710)
  box(0,-.164,-.109,.866,.31,.165,0x625751)
  box(0,-.164,.165,.866,.31,.052,0x514539)
  box(.345,-.164,.056,.174,.31,.167,0x4e4942)
  box(-.411,-.164,.056,.043,.31,.167,0x4e4942)
  for(const h of [.027,.068,.109])box(-.067,-.017,h,.635,.009,.008,0xff7424)
  box(0,0,.193,.88,.652,.01,0xb3b4b0)
  box(0,0,-.197,.88,.652,.013,0x484a50)
  for(const side of [-1,1]){
   box(side*.436,0,0,.009,.65,.39,0x969799)
   box(side*.436,-.327,0,.01,.009,.396,0xd3d2c9)
   for(const rear of [-1,1])box(side*.37,rear*.246,-.216,.06,.045,.03,0x221f1f)
  }
  const drawer=new T.Group()
  drawer.name='Tombstone pull-out rack';oven.add(drawer)
  if(x>0)servingOven={oven,drawer}
  // Split the photographed face at the actual drawer seams.
  function panel(parent,left,right,low,high){
   function point(a,h){
    const u=a/.864+.5,v=.5-h/.384
    return [.062+.872*u+v*(.011-.031*u),.136-.04*u+v*(.678+.112*u)]
   }
   const front=snackPhoto(face,right-left,high-low,[point(left,high),point(right,high),point(right,low),point(left,low)])
   front.rotation.x=pi/2;front.position.set((left+right)/2,-.319,(low+high)/2);parent.add(front)
  }
  panel(oven,-.432,.432,.132,.192)
  panel(oven,-.432,.432,-.192,-.019)
  panel(oven,-.432,-.4,-.019,.132)
  panel(oven,.257,.432,-.019,.132)
  panel(drawer,-.4,.257,-.019,.132)
  box(-.071,-.311,.056,.656,.014,.151,0x8d857a,drawer)
  for(let j=0;j<18;j++)box(-.378+j*.036,-.163,0,.008,.296,.009,0xc4b39e,drawer)
  box(-.071,-.022,0,.638,.013,.013,0x908b83,drawer)
  // Raised door lip, insulated pull, vent louvers and rotary timer.
  box(-.069,-.326,.132,.677,.016,.005,0xd7d4c7,drawer)
  box(-.069,-.328,-.019,.661,.018,.005,0x282525,drawer)
  box(-.113,-.348,.031,.071,.062,.052,0x292726,drawer)
  box(-.113,-.426,.044,.069,.137,.029,0x19191c,drawer)
  box(-.113,-.426,.059,.065,.131,.003,0x404143,drawer)
  for(const [base,count] of [[.08,5],[-.092,3]]){
   for(let i=0;i<count;i++)box(.337,-.323,base+i*.015,.12,.012,.004,0x4b515c)
  }
  const dial=new T.Mesh(new T.CylinderGeometry(.025,.026,.026,28),new T.MeshBasicMaterial({color:0x25232a}))
  dial.position.set(.337,-.336,.003);oven.add(dial)
  box(.337,-.356,.003,.011,.019,.07,0x16151a)
  box(.337,-.366,.027,.003,.002,.014,0xf2ecde)
 }
}
const counterSpeech=(()=>{
 let visitor,away=0,current,pending
 function say(id){
  const src=concessionAssets.amy[id]
  if(!src)return
  const clip=new Audio(src)
  current=clip
  clip.volume=Number(volumeKnob.value)/100
  const next=()=>{
   if(current!==clip)return
   current=null
   if(pending){const total=pending;pending=null;say(total)}
  }
  clip.onended=clip.onerror=next
  clip.play().catch(next)
 }
 function greet(){
  away=0
  if(visitor===wallet)return
  current?.pause();pending=null
  visitor=wallet
  const id=wallet.name.split(' ')[0].toLowerCase()
  say(Object.hasOwn(concessionAssets.amy,id)?id:'hello')
 }
 function update(dt){
  if(current)current.volume=Number(volumeKnob.value)/100
  if(visitor&&(wallet!==visitor||desk.visible())){
   current?.pause();current=pending=visitor=null
  }
  if(!wallet||desk.visible())return
  if(shop.open||inServiceArea())greet()
  else if(visitor&&(away+=dt)>2&&!current)visitor=null
 }
 function total(due){
  greet()
  if(current)pending=due
  else say(due)
 }
 return {greet,total,update}
})()
const shopEl=id=>shop.querySelector('#'+id)
const choices=snackMenu.map(([name,cost],i)=>{
 const row=document.createElement('div')
 row.className='choice'
 row.innerHTML='<span>'+name+'</span>'+priceText(cost)+'<button aria-label="Remove '+name+'">−</button><output>0</output><button aria-label="Add '+name+'">+</button>'
 const [minus,plus]=row.querySelectorAll('button')
 minus.onclick=()=>{if(cart[i])cart[i]--;updateOrder()}
 plus.onclick=()=>{if(orderCost()+cost<=spendingCash())cart[i]++;updateOrder()}
 shopEl('choices').append(row)
 return {minus,plus,count:row.querySelector('output')}
})
function orderCost(order=cart){return order.reduce((total,n,i)=>total+n*snackMenu[i][1],0)}
function updateOrder(){
 const total=orderCost(),left=spendingCash()-total
 choices.forEach(({minus,plus,count},i)=>{
  count.value=cart[i];minus.disabled=!cart[i];plus.disabled=snackMenu[i][1]>left
 })
 shopEl('cash').textContent='Cash '+priceText(wallet.cents)+(needsLocker()?' · 25¢ reserved for locker':'')
 shopEl('due').textContent='Total '+priceText(total)
 shopEl('buy').disabled=!total||left<0
 shopEl('reply').textContent=spendingCash()<Math.min(...snackMenu.map(([,cost])=>cost))?'April: “That’s all your cash for tonight!”':total?'Cash after purchase   '+priceText(wallet.cents-total):'April: “Hey, '+wallet.name+'! What’ll it be?”'
 shopEl('receipt').textContent=wallet.orders.length?'Your purchases tonight\n'+wallet.orders.join('\n'):''
}
function buySnacks(order,delivered){
 const due=orderCost(order)
 if(!attendant||attendant.busy||!due||due>spendingCash())return false
 const items=order.map((count,i)=>count?count+' × '+snackMenu[i][0]:'').filter(Boolean).join(', ')
 attendant.order(order,delivered)
 counterSpeech.total(due)
 wallet.cents-=due;wallet.orders.push(items+'  ·  '+priceText(due))
 document.querySelector('#balance').textContent=priceText(wallet.cents)
 return true
}
shopEl('buy').onclick=()=>{
 if(!shop.open||!buySnacks(cart))return
 cart.fill(0);updateOrder()
 shop.close()
}
shopEl('done').onclick=shopEl('leave').onclick=()=>shop.close()
shop.onclose=()=>{keys.clear();cart.fill(0)}
function inServiceArea(){
 if(!snackWall||!wallet||needsPass()||seat||shop.open)return false
 const dx=x-snackLine[0],dz=z-snackLine[1],u=dx*cos(counterAngle)+dz*sin(counterAngle),d=dz*cos(counterAngle)-dx*sin(counterAngle)
 return u>0&&u<counterLength&&d>.25&&d<2.15&&cos(yaw+counterAngle)>.42
}
function snackHint(){return inServiceArea()?attendant?.message||'E  ·  Order from April   /   '+priceText(wallet.cents):''}
function orderSnacks(e){
 if(!inServiceArea()||attendant?.busy)return false
 if(e&&!document.pointerLockElement&&Math.hypot(e.clientX-innerWidth*.5,e.clientY-innerHeight*.5)>innerHeight*.27)return false
 dragging=false;keys.clear();welcomeUntil=0
 if(document.pointerLockElement)document.exitPointerLock()
 counterSpeech.greet()
 cart.fill(0);updateOrder();shop.showModal();return true
}
msg.addEventListener('click',()=>orderSnacks())
