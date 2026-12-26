const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
const b=await chromium.launch({channel:'chrome'});
try {
const p=await b.newPage();
const output=await p.evaluate(()=>{
let seed=8;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
let result={}
for(let game of ['Fleet','Castle','Maze','Orbit','Plate','Vs','Bike']){
 let panel=['Plate','Vs','Bike'].includes(game), W=panel?1024:game=='Fleet'||game=='Orbit'?224:320,H=panel?256:W==224?288:240
 let a=canvas(W,H),c=a.getContext('2d')
 function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(x|0,y|0,w,h)}
 function dot(x,y,r,k){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 function label(x,y,s,k,size){c.fillStyle=k;c.textAlign='center';c.font='bold '+size+'px monospace';c.fillText(s,x,y)}
 function poly(k,...pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=k;c.fill()}
 function grad(hi,lo){let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,hi);g.addColorStop(1,lo);return g}
 const red='#ff4130',yellow='#ffd848',cyan='#6aeaff',white='#edeffe',black='#030513'
 box(0,0,W,H,black)
 if(game=='Fleet'||game=='Orbit'){
  for(let i=0;i<155;i++)box(rnd()*W,rnd()*H,1,1,[red,cyan,'#565bae','#98acaa'][i%4])
  label(56,17,'1UP',red,10);label(133,17,'HIGH SCORE',red,10)
  label(53,28,'12480',white,10);label(133,28,'50000',white,10)
  function ship(x,y,k,r=1){
   for(let [j,row] of ['    a    ',' b  a  b ',' b aaa b ','bbbacabbb',' acabaca ','  b   b  ',' b     b '].entries())
    for(let i=0;i<9;i++)if(row[i]!=' ')box(x+(i-4)*r,y+j*r,r,r,{a:k,b:'#568aff',c:yellow}[row[i]])
  }
  if(game=='Fleet'){
   for(let j=0;j<6;j++)for(let i=0;i<9;i++){
    if((j===0&&(i<2||i>6))||rnd()<.13)continue
    ship(23+22*i,51+j*17,[cyan,red,red,yellow,yellow,red][j],2)
   }
   for(let i=0;i<3;i++)ship(138+i*17,175+11*i,red,2)
   for(let j=0;j<4;j++)box(93,228-j*23,2,6,yellow)
   for(let i=0;i<22;i++)box(93+rnd()*22-11,164+rnd()*22-11,2,2,i%2?red:white)
  }else{
   for(let i=0;i<17;i++){
    let x=rnd()*197+11,y=41+rnd()*171
    for(let j=0;j<13;j++)dot(x+rnd()*11,y+rnd()*10,2,['#a35522','#ee963a','#855428'][j%3])
   }
   for(let i=0;i<14;i++)ship(15+rnd()*181,45+rnd()*159,red)
   for(let i=0;i<24;i++)box(35+i*6,186-i*3,2,1,cyan)
   label(112,227,'WARNING',red,17)
  }
  ship(94,242,white,2)
  for(let i=0;i<3;i++)ship(17+i*13,267,white)
  label(149,275,'CREDIT  00',yellow,10)
 }else if(game=='Castle'){
  box(0,0,W,H,grad('#15053b','#ee664b'));dot(214,65,40,'#ffe7a6')
  for(let j=0;j<75;j++)box(rnd()*W,rnd()*110,1,1,white)
  for(let j=0;j<6;j++){let x=j*55;poly('#472967',x-90,163,x,89+rnd()*54,x+82,163)}
  for(let [x,y,w] of [[74,93,44],[185,72,40],[135,43,38],[106,85,98],[40,139,29],[224,117,40]]){
   box(x,y,w,180,'#161734');box(x+w-8,y,7,124,'#623269')
   if(w<60)poly('#131838',x-7,y,x+w*.5,y-38,x+w+6,y)
   for(let i=0;i<w;i+=9)box(x+i,y-5,5,7,'#131838')
   for(let k=0;k<4;k++)box(x+w/2,y+8+19*k,4,8,yellow)
  }
  poly('#08071d',0,240,0,185,58,148,149,177,255,147,320,180,320,240)
  dot(156,168,15,'#ff8435');box(141,168,30,32,'#ff8435')
  poly('#915659',90,240,146,188,168,188,218,240)
  label(157,221,'INSERT COIN',yellow,16)
 }else if(game=='Maze'){
  box(0,0,320,240,'#2a1827')
  for(let j=0;j<26;j++)for(let i=0;i<29;i++){
   let x=6+9*i,y=6+9*j
   if(j==0||i==0||j==25||i==28||((i%6==0||j%7==0)&&rnd()>.24)){
    box(x,y,9,9,'#613d31');box(x,y,8,7,'#ac6430');box(x,y,8,1,'#f79d49')
   }else if(rnd()<.16){dot(x+4,y+4,3,white);box(x+3,y+3,3,2,black)}
  }
  ;[red,cyan,yellow,'#42ed85'].forEach((k,i)=>{box(271,8+55*i,44,48,k);box(273,10+55*i,40,44,black);label(293,25+55*i,'P'+(i+1),k,12);label(293,42+55*i,'1200',yellow,10);dot(113+i*17,104+i%2*13,6,k)})
 }else if(game=='Plate'){
  box(0,0,W,H,'#16161a')
  for(let x of [105,919]){box(x-43,38,86,94,'#48140c');label(x,99,'25¢','#ffad62',38)}
  label(512,118,'INSERT COIN',white,38);label(512,167,'ONE PLAY   25¢',white,20)
 }else if(game=='Vs'){
  box(0,0,W,H,'#121119')
  for(let i=0;i<2;i++){
   let x=25+i*510;box(x,17,465,222,'#b3afa9')
   for(let j=0;j<56;j++)box(x+7+j*8,19,1,217,'#807b71')
   for(let j=0;j<27;j++)box(x,21+j*8,465,1,'#807b71')
   label(x+70,55,'PLAYER '+(i+1),black,21)
   label(x+345,189,'B       A',black,26)
  }
 }else{
  box(0,0,W,H,grad('#102899','#105dda'))
  for(let j of [0,1,8,9])for(let i=0;i<40;i++)box(i*26,j*26,26,26,(j+i)%2?white:'#ffac21')
  label(511,170,'EXCITEBIKE',cyan,128)
 }
 if(!panel){
  for(let y=0;y<H;y+=2)box(0,y,W,1,'rgba(0,0,0,.18)')
  let g=c.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.71);g.addColorStop(0,'#0000');g.addColorStop(1,'#0009');box(0,0,W,H,g)
 }
 result[game]=a.toDataURL().split(',')[1]
}
return result
})
for(let [k,v] of Object.entries(output))fs.writeFileSync('Unreal/SourceArt/Arcade'+k+'.png',Buffer.from(v,'base64'))
}finally{await b.close()}
})()
