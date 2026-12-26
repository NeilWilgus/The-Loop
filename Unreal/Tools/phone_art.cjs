const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 const png=await p.evaluate(()=>{
 const a=document.createElement('canvas');a.width=1024;a.height=2048
 const c=a.getContext('2d'),navy='#0b2751',blue='#005391',ink='#101729',paper='#f5eed9',silver='#c0c5cb'
 function rect(x,y,w,h,k,r=0){c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function type(s,x,y,h,k=ink,align='center',weight=700){c.font=weight+' '+h+'px Arial';c.fillStyle=k;c.textAlign=align;c.fillText(s,x,y)}
 function logo(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  rect(0,0,290,156,blue,28);rect(7,7,276,142,paper,23);rect(15,15,260,126,blue,17)
  c.scale(.97,1.15);type('GTE',148,102,110,paper,'center',1000);c.restore()
 }
 rect(0,0,1024,2048,paper)
 logo(16,17,1)
 type('General Telephone Company',659,70,46,navy)
 rect(324,90,678,5,blue);type('LOCAL CALLS',482,147,41,navy)
 rect(677,100,323,74,blue,4);type('25¢',838,160,66,paper)
 rect(0,190,1024,52,navy);type('VALPARAISO   •   INDIANA                    AREA CODE   219',512,227,33,paper)
 rect(0,270,1024,38,navy);type('DIALING INSTRUCTIONS',512,299,29,paper)
 type('LOCAL CALLS',29,361,34,blue,'left')
 type('1   Lift receiver. Listen for dial tone.',29,409,26,ink,'left')
 type('2   Deposit 25¢. Dial the number.',29,450,26,ink,'left')
 type('3   Hang up to recover coins.',29,491,26,ink,'left')
 rect(521,322,3,202,navy);type('LONG DISTANCE',550,361,34,blue,'left')
 type('Dial 1 + area code + number.',550,409,26,ink,'left')
 type('For collect calls or assistance',550,450,26,ink,'left')
 type('dial 0 for the operator.',550,491,26,ink,'left')
 rect(18,529,987,4,blue);type('NICKELS    •    DIMES    •    QUARTERS',512,580,34,navy)
 type('Please check the coin return after each call.',512,626,28,ink,'center',500)
 rect(0,661,1024,154,blue);type('INCOMING',512,717,43,paper);type('CALLS',512,779,54,paper)
 rect(0,830,1024,120,silver);type('COIN RELEASE',512,922,97,ink)
 rect(0,966,1024,161,silver);type('U.S. COINS ONLY',512,1082,94,ink)
 rect(0,1140,1024,780,silver)
 let seed=54;const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 for(let j=0;j<4100;j++)rect(rand()*1024,1140+rand()*780,rand()*230,.7,'rgba(35,46,66,.045)')
 for(let j=0;j<12;j++){
  let x=128+256*(j%4),y=1140+Math.floor(j/4)*260
  type('123456789*0#'[j],x,y+144,145,ink)
  type(['','ABC','DEF','GHI','JKL','MNO','PRS','TUV','WXY','','OPER',''][j],x,y+211,44,ink)
 }
 rect(0,1930,1024,118,navy);type('COIN RETURN',512,2018,91,paper)
 for(let j=0;j<45000;j++)rect(rand()*1024,rand()*2048,rand()*3,rand()*2,'rgba(86,64,42,.09)')
 return a.toDataURL().split(',')[1]
 })
 fs.writeFileSync('Unreal/SourceArt/GTE_Decals.png',Buffer.from(png,'base64'))
 }finally{await b.close()}
})()
