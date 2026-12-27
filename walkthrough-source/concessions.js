// The service position follows the diagonal countertop.
function counterPoint(u,d){
 return [snackLine[0]+u*cos(counterAngle)-d*sin(counterAngle),snackLine[1]+u*sin(counterAngle)+d*cos(counterAngle)]
}
const snackView=[...counterPoint(2.56,1.56),-counterAngle]
function staffCounter(){
 const [X,Z]=counterPoint(2.56,-.52)
 const {oval,cord,finish}=staffMesh(X,Z,-counterAngle)
 const red='#c92e28',ivory='#fff0c9',skin='#c58259',hair='#352122',navy='#233551'
 oval(navy,0,.876,0,.191,.134,.122)
 oval(ivory,0,1.184,.013,.206,.33,.142)
 oval(ivory,0,1.365,0,.236,.12,.138)
 oval(skin,0,1.468,.01,.072,.1,.07)
 oval(red,0,1.139,.076,.178,.228,.09)
 oval(red,0,.907,.091,.197,.16,.07)
 for(const s of [-1,1]){
  oval(navy,s*.092,.476,0,.089,.458,.1)
  oval('#231c21',s*.098,.054,.045,.088,.054,.153)
  cord(red,.016,[s*.09,1.31,.143],[s*.082,1.436,.085],[s*.091,1.465,-.05])
  oval(skin,s*.22,1.216,.06,.059,.188,.06,s*.12,-.46)
  oval(ivory,s*.214,1.327,.016,.081,.139,.091,s*.21,-.4)
  oval(red,s*.233,1.247,.063,.074,.026,.084,s*.18,-.4)
  cord(skin,.046,[s*.232,1.082,.126],[s*.209,1.06,.257],[s*.15,1.042,.39])
  oval(skin,s*.142,1.032,.435,.054,.035,.079)
  for(let j=0;j<4;j++)oval(skin,s*(.105+j*.024),1.016,.486,.013,.014,.049-j*.004)
  oval(skin,s*.1,1.036,.438,.021,.019,.047)
  oval(skin,s*.131,1.592,.012,.026,.043,.029)
 }
 oval(hair,0,1.653,-.021,.151,.159,.14)
 oval(skin,0,1.615,.027,.137,.159,.132)
 oval(skin,0,1.588,.158,.023,.02,.023)
 for(const s of [-1,1]){
  oval(ivory,s*.052,1.617,.147,.025,.029,.013)
  oval(hair,s*.05,1.615,.158,.014,.02,.007)
  oval('#ffffff',s*.05+.004,1.622,.164,.004,.004,.002)
  cord(hair,.006,[s*.028,1.661,.147],[s*.055,1.667,.137],[s*.082,1.659,.124])
  for(let i=0;i<4;i++)oval(hair,s*.124,1.65+i*.015,.05-i*.042,.029,.058,.037)
 }
 cord('#692f2a',.005,[-.042,1.559,.143],[0,1.545,.145],[.043,1.56,.143])
 oval(red,0,1.746,-.001,.16,.105,.153)
 oval('#941c1b',0,1.713,.124,.157,.015,.126)
 oval(ivory,0,1.762,.148,.047,.037,.007)
 oval(red,0,1.85,0,.016,.009,.016)
 finish('Eddie | Snack bar')
 const badge=new T.Mesh(new T.PlaneGeometry(.137,.051),new T.MeshBasicMaterial({map:texture(320,120,g=>{
  g.fillStyle=ivory;g.fillRect(0,0,320,120);g.fillStyle='#8f211d';g.textAlign='center';g.font='900 87px Arial';g.fillText('EDDIE',160,93)
 })}))
 badge.rotation.y=-counterAngle;badge.position.set(X-.167*sin(counterAngle),1.278,Z+.167*cos(counterAngle));scene.add(badge)
 solid.push({x:X,z:Z,c:cos(counterAngle),s:sin(counterAngle),w:.266,d:.2,radius:.15})
}
if(snackWall)staffCounter()
const shop=document.querySelector('#snacks')
const snackMenu=[['Pizza',150],['Hot dog',100],['Chips',25],['Pop - Small',75],['Pop - Large',100],['Slushie',150]]
const priceText=cents=>'$'+(cents/100).toFixed(2)
const cart=snackMenu.map(()=>0)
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
 shopEl('reply').textContent=spendingCash()<Math.min(...snackMenu.map(([,cost])=>cost))?'Eddie: “That’s all your cash for tonight!”':total?'Cash after purchase   '+priceText(wallet.cents-total):'Eddie: “Hey, '+wallet.name+'! What’ll it be?”'
 shopEl('receipt').textContent=wallet.orders.length?'Your purchases tonight\n'+wallet.orders.join('\n'):''
}
function buySnacks(order){
 const due=orderCost(order)
 if(!due||due>spendingCash())return false
 const items=order.map((count,i)=>count?count+' × '+snackMenu[i][0]:'').filter(Boolean).join(', ')
 wallet.cents-=due;wallet.orders.push(items+'  ·  '+priceText(due))
 document.querySelector('#balance').textContent=priceText(wallet.cents)
 return true
}
shopEl('buy').onclick=()=>{
 if(!shop.open||!buySnacks(cart))return
 cart.fill(0);updateOrder()
 shopEl('reply').textContent='Eddie: “Here you go, '+wallet.name+'! Enjoy!”'
}
shopEl('done').onclick=shopEl('leave').onclick=()=>shop.close()
shop.onclose=()=>{keys.clear();cart.fill(0)}
function inServiceArea(){
 if(!snackWall||!wallet||needsPass()||seat||shop.open)return false
 const dx=x-snackLine[0],dz=z-snackLine[1],u=dx*cos(counterAngle)+dz*sin(counterAngle),d=dz*cos(counterAngle)-dx*sin(counterAngle)
 return u>0&&u<counterLength&&d>.25&&d<2.15&&cos(yaw+counterAngle)>.42
}
function snackHint(){return inServiceArea()?'E  ·  Order from Eddie   /   '+priceText(wallet.cents):''}
function orderSnacks(e){
 if(!inServiceArea())return false
 if(e&&!document.pointerLockElement&&Math.hypot(e.clientX-innerWidth*.5,e.clientY-innerHeight*.5)>innerHeight*.27)return false
 dragging=false;keys.clear();welcomeUntil=0
 if(document.pointerLockElement)document.exitPointerLock()
 cart.fill(0);updateOrder();shop.showModal();return true
}
msg.addEventListener('click',()=>orderSnacks())
