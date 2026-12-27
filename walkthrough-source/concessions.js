// The service position follows the diagonal countertop.
function counterPoint(u,d){
 return [snackLine[0]+u*cos(counterAngle)-d*sin(counterAngle),snackLine[1]+u*sin(counterAngle)+d*cos(counterAngle)]
}
const snackView=[...counterPoint(2.56,1.56),-counterAngle]
const shop=document.querySelector('#snacks')
const snackMenu=[['Pizza',150],['Hot dog',100],['Chips',25],['Pop - Small',75],['Pop - Large',100],['Slushie',150],['Popcorn',50]]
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
 shopEl('reply').textContent=spendingCash()<Math.min(...snackMenu.map(([,cost])=>cost))?'Amy: “That’s all your cash for tonight!”':total?'Cash after purchase   '+priceText(wallet.cents-total):'Amy: “Hey, '+wallet.name+'! What’ll it be?”'
 shopEl('receipt').textContent=wallet.orders.length?'Your purchases tonight\n'+wallet.orders.join('\n'):''
}
function buySnacks(order,delivered){
 const due=orderCost(order)
 if(!attendant||attendant.busy||!due||due>spendingCash())return false
 const items=order.map((count,i)=>count?count+' × '+snackMenu[i][0]:'').filter(Boolean).join(', ')
 attendant.order(order,delivered)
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
function snackHint(){return inServiceArea()?attendant?.message||'E  ·  Order from Amy   /   '+priceText(wallet.cents):''}
function orderSnacks(e){
 if(!inServiceArea()||attendant?.busy)return false
 if(e&&!document.pointerLockElement&&Math.hypot(e.clientX-innerWidth*.5,e.clientY-innerHeight*.5)>innerHeight*.27)return false
 dragging=false;keys.clear();welcomeUntil=0
 if(document.pointerLockElement)document.exitPointerLock()
 cart.fill(0);updateOrder();shop.showModal();return true
}
msg.addEventListener('click',()=>orderSnacks())
