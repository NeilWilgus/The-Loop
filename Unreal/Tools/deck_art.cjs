const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage()
 const files=await page.evaluate(()=>{
 let result={}
 for(let [game,w,d] of [['Flight',.597,.319],['Circuit',.655,.319],['Dungeon',.93,.363],['Sword',.687,.319]]){
  const a=document.createElement('canvas');a.width=2048;a.height=1024
  const c=a.getContext('2d')
  c.scale(2048/(1000*w),1024/(1000*d))
  c.translate(w*500,game=='Dungeon'?-105:-149)
  function fill(k){c.fillStyle=k;c.fillRect(-500,90,1000,400)}
  function shape(k,...p){c.fillStyle=k;c.beginPath();for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fill()}
  function line(k,r,...p){c.lineWidth=r;c.strokeStyle=k;c.beginPath();for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.stroke()}
  function dot(x,y,r,k){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function text(x,y,s,k,h){c.textAlign='center';c.fillStyle=k;c.font='900 '+h+'px Arial';c.fillText(s,x,y)}
  function star(x,y,r,k){shape(k,x-r,y,x-r*.15,y-r*.15,x,y-r,x+r*.15,y-r*.15,x+r,y,x+r*.15,y+r*.15,x,y+r,x-r*.15,y+r*.15)}
  const ink='#101227',cream='#fff4cf',gold='#ffcb31',red='#f33729',sky='#38cdea'
  if(game=='Flight'){
   fill('#08cbe7')
   for(let s of [-1,1]){
    line(ink,14,s*303,184,s*206,184,s*173,161,s*74,161,s*44,184,0,184)
    line(red,10,s*303,184,s*206,184,s*173,161,s*74,161,s*44,184,0,184)
    line(gold,4,s*303,184,s*206,184,s*173,161,s*74,161,s*44,184,0,184)
    for(let x=0;x<6;x++)star(s*(20+x*51),193+x%2*12,5,cream)
    shape(ink,s*174,306,s*205,291,s*205,321);line(ink,7,s*162,306,s*188,306)
   }
   for(let [x,y,r,s] of [[-122,307,42,'MOVE'],[81,313,27,'FIRE'],[219,245,23,'1 PLAYER'],[219,354,23,'2 PLAYERS']]){
    dot(x,y,r+2,ink);dot(x,y,r,cream);dot(x,y,r-2,ink);text(x,y-r-9,s,ink,11)
   }
   text(-122,246,'◀    LEFT          RIGHT    ▶',ink,9)
   for(let i=0;i<3;i++){
    let x=-130+130*i
    c.fillStyle=ink;c.fillRect(x-61,387,122,65)
    for(let j=0;j<28;j++)dot(x-56+(j*37)%111,394+(j*17)%42,.7,cream)
    for(let j=-1;j<2;j++)star(x+j*24,400,5,[gold,red,sky][j+1])
    shape(cream,x-12,431,x,409,x+12,431,x,426)
    text(x,446,['DODGE','SHOOT','BONUS'][i],gold,8)
   }
  }else if(game=='Circuit'){
   fill('#a6afb6')
   for(let sign of [-1,1]) {
    c.save();c.translate(-19,0);c.scale(sign,1)
    for(let j=0;j<5;j++){
     line('#243455',9,15+j*34,143,15+j*34,170,80+j*34,230,80+j*34,301,271+j*34,434)
     line('#adf0ff',3,15+j*34,143,15+j*34,170,80+j*34,230,80+j*34,301,271+j*34,434)
    }c.restore()
    for(let [x,y,s] of [[118,205,'START'],[178,273,'FIRE'],[127,368,'BOMB']]){
     x=x*sign-19;dot(x,y,28,ink);dot(x,y,25,cream);dot(x,y,23,ink)
     text(x+sign*58,y+5,s,ink,13)
    }
   }
   dot(-19,287,78,ink);dot(-19,287,74,cream);dot(-19,287,71,'#303746')
   for(let j=0;j<40;j++){let t=j*Math.PI/20;line(cream,1,-19+43*Math.cos(t),287+43*Math.sin(t),-19+68*Math.cos(t),287+68*Math.sin(t))}
   text(-19,436,'SINISTAR',red,30)
  }else if(game=='Dungeon'){
   fill('#c1a678')
   for(let j=0;j<14;j++)for(let k=0;k<26;k++)line('#7f6449',1,k*40-520+j%2*20,112+j*27,k*40-480+j%2*20,112+j*27,k*40-480+j%2*20,139+j*27)
   let colors=['#d7322b','#216b94','#f1bf23','#438548']
   let pos=[[-294,212],[-90,344],[183,347],[313,185]]
   for(let i=0;i<4;i++){
    let [x,y]=pos[i],s=i==3?1:-1
    let pts=[[-476,99,-222,99,-145,236,-265,317,-476,317],[-260,317,-140,240,1,309,1,475,-251,475],[5,306,145,238,257,307,257,475,5,475],[156,234,222,99,474,99,474,309,266,309]][i]
    shape(colors[i],...pts);line(ink,6,...pts,pts[0],pts[1]);line(gold,2,...pts,pts[0],pts[1])
    for(let j=0;j<2;j++){dot(x+s*96,y+j*75,26,ink);dot(x+s*96,y+j*75,23,gold);text(x+s*96,y+j*75-29,j?'MAGIC':'FIRE',ink,10)}
    dot(x,y,42,ink);dot(x,y,38,gold)
    text(x,y+59,['RED','BLUE','YELLOW','GREEN'][i],cream,14)
   }
   shape('#20160d',-170,114,167,114,133,223,0,287,-133,223)
   text(0,156,'GAUNTLET II',gold,29);text(0,189,'JOIN AT ANY TIME',cream,13);text(0,216,'1 TO 4 PLAYERS',cream,12)
  }else{
   let gr=c.createLinearGradient(-340,0,340,0);gr.addColorStop(0,'#088fae');gr.addColorStop(.45,'#173758');gr.addColorStop(1,'#ef694c');fill(gr)
   for(let i=0;i<74;i++)star(i*79%660-330,i*59%340+148,1+i%4,cream)
   for(let s of [-1,1]){
    for(let j=0;j<4;j++)line(gold,1.5,s*(328-j*5),144,s*(328-j*5),455-j*5,s*10,455-j*5)
    dot(170*s,350,30,ink);dot(170*s,350,25,gold);text(170*s,303,'SWORD',cream,16)
   }
   for(let y of [345,415]){dot(-278,y,26,ink);text(-278,y-30,y==345?'1 PLAYER':'2 PLAYERS',cream,10)}
   text(0,214,"DRAGON’S LAIR",gold,33);text(0,237,'TIME YOUR MOVES',cream,12)
   for(let i=0;i<4;i++){c.save();c.translate(0,366);c.rotate(i*Math.PI/2);shape(gold,-11,-52,0,-71,11,-52);c.restore()}
  }
  result[game]=a.toDataURL().split(',')[1]
 }
 return result
 })
 for(let [k,v] of Object.entries(files))fs.writeFileSync('Unreal/SourceArt/Arcade'+k+'.png',Buffer.from(v,'base64'))
 }finally{await b.close()}
})()
