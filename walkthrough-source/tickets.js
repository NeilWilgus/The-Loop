// The lobby approaches from +X. The cashier works behind the glazing on the -X side.
function ticketWindow(wallPlan){
 const X=wallPlan.x,first=Math.min(wallPlan.y,wallPlan.v),last=Math.max(wallPlan.y,wallPlan.v)
 const end=plan.find(o=>o.kind==='Wall'&&o.y===o.v&&o.y>=last&&o.y-last<.3&&X>Math.min(o.x,o.u)&&X<Math.max(o.x,o.u))
 const A=first+.08,B=end?end.y-.07:last,Z=(A+B)/2
 if(B-A<2.3)return
 const walnut='#532f24',brass='#c79554',steel='#adb3ae',black='#241f24',cream='#f3e6cc',red='#a12f2a'
 const box=(x,y,z,w,h,d,c,mode='furniture',hit=false)=>block(X+x,y,z,w,h,d,c,0,mode,hit)
 function drum(x,y,z,r,h,c,axis='y',top=r){
  const g=new T.CylinderGeometry(top,r,h,36)
  if(axis==='x')g.rotateZ(-pi/2)
  if(axis==='z')g.rotateX(pi/2)
  add(g.translate(X+x,y,z),c,'furniture')
 }
 function print(x,y,z,w,h,art,axis='x',mode='furniture'){
  const g=new T.PlaneGeometry(w,h)
  if(axis==='x'||axis==='-x')g.rotateY(axis==='x'?pi/2:-pi/2)
  if(axis==='y')g.rotateX(-pi/2)
  add(g.translate(X+x,y,z),art,mode)
 }
 // Finish the short return against the existing doorway wall.
 if(B>last)box(0,.446,(B+last)/2,.155,.892,B-last,brown,'lit',true)
 box(-.24,.93,Z,1.04,.082,B-A,pine,'furniture',true)
 box(-.24,.89,Z,1.05,.026,B-A,walnut)
 for(const x of [-.76,.28]){
  box(x,.936,Z,.009,.068,B-A,walnut)
  box(x,.948,Z,.011,.006,B-A,brass)
 }
 for(const z of [A+.14,B-.14])box(-.4,.446,z,.63,.892,.045,walnut)
 const lo=Z-.44,hi=Z+.44
 box(0,(H+2.32)/2,Z,.15,H-2.32,B-A,tan)
 for(const y of [2.295,2.36])box(0,y,Z,.165,.068,B-A,walnut)
 for(const z of [A+.027,lo,hi,B-.027]){
  box(0,1.635,z,.098,1.33,.056,walnut)
  box(.05,1.63,z,.005,1.30,.012,brass)
 }
 const glass=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec3 wp;void main(){wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:`varying vec3 wp;void main(){
   vec3 v=normalize(cameraPosition-wp);
   float a=v.z+.41*v.y;
   float gleam=.12*exp(-75.*pow(abs(a-.42),2.))+.07*exp(-1800.*pow(abs(a-.31),2.));
   gl_FragColor=vec4(.46,.68,.74,.052+.28*pow(1.-abs(v.x),2.)+gleam);
  }`})
 for(const [a,b,h] of [[A,lo,.99],[lo,hi,1.125],[hi,B,.99]]){
  const pane=new T.Mesh(new T.PlaneGeometry(b-a,2.29-h).rotateY(pi/2).translate(X,(h+2.29)/2,(a+b)/2),glass)
  scene.add(pane)
  box(0,h,(a+b)/2,.04,.029,b-a,brass)
 }
 // Bronze voice grille above the clear pass-through.
 for(const side of [-1,1]){
  drum(.013*side,1.548,Z,.086,.025,brass,'x')
  drum(.027*side,1.548,Z,.074,.006,black,'x')
  for(let i=-5;i<=5;i++)box(side*.032,1.548+.011*i,Z,.005,.005,2*Math.sqrt(.069**2-(i*.011)**2),brass)
 }
 const marquee=texture(1024,196,g=>{
  g.fillStyle='#ffedba';g.fillRect(0,0,1024,196)
  g.strokeStyle='#7f2e20';g.lineWidth=5;g.strokeRect(12,12,1000,172)
  g.textAlign='center';g.fillStyle='#952724';g.font='900 112px Arial';g.fillText('T I C K E T S',512,140,736)
  for(const i of [81,943]){g.font='66px Arial';g.fillText('★',i,120)}
 })
 box(.102,2.586,Z,.108,.342,1.64,walnut)
 print(.158,2.586,Z,1.568,.29,marquee,'x','glow')
 box(-.24,2.29,Z,.31,.062,2.15,walnut)
 box(-.24,2.255,Z,.23,.018,2.06,'#fff0b9','glow')
 if(typeof installProps==='function'){
  ticketDesk={X,Z,q:A+.526}
  seatKim(X-1.01,Z-.256)
 }else{
 // Lightweight register for planner previews without Blender assets.
 const q=A+.526
 box(-.431,.987,q,.515,.032,.476,black)
 box(-.431,1.054,q,.51,.112,.469,cream)
 box(-.69,1.049,q,.013,.078,.447,black)
 box(-.698,1.049,q,.01,.063,.428,steel)
 drum(-.711,1.047,q,.016,.022,black,'x')
 box(-.434,1.123,q,.48,.053,.441,'#a19a88')
 box(-.316,1.225,q,.243,.178,.442,cream)
 box(-.312,1.319,q,.218,.021,.405,black)
 box(-.28,1.347,q,.132,.063,.404,cream)
 box(-.26,1.4,q,.121,.095,.359,black)
 const readout=texture(512,128,g=>{
  g.fillStyle='#0b201e';g.fillRect(0,0,512,128);g.textAlign='right'
  g.fillStyle='#75ffbf';g.shadowColor='#1dff91';g.shadowBlur=11;g.font='bold 105px monospace';g.fillText('0.00',480,100)
 })
 for(const s of [-1,1])print(-.26+s*.061,1.4,q,.32,.074,readout,s===1?'x':'-x','glow')
 for(let j=0;j<6;j++)box(-.193,1.18+j*.013,q,.005,.005,.31,'#665d50')
 const badge=sign('LOOP   •   01','#372e32','#e8d8a7')
 print(-.192,1.275,q,.142,.031,badge)
 const slope=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d).rotateZ(.31).translate(X+x,y,z),c,'furniture')
 slope(-.552,1.171,q,.232,.05,.423,black)
 const legends=texture(1024,512,g=>{
  g.textAlign='center';g.font='bold 47px Arial'
  const lines=['ABCD1234EF','TX789+-XRS','CT456+-ABC','NO123+-ABC','ST000+-ABC']
  lines.forEach((line,i)=>[...line].forEach((ch,j)=>{
   g.fillStyle=j===9?'#8c211f':j<2?'#50858f':i===0?'#eeae58':'#f7eada'
   g.fillRect(j*102.4,i*102.4,103,103)
   g.fillStyle=j===9||j<2?'#fff6d8':'#3c302b'
   g.fillText(ch,51+j*102.4,69+i*102.4)
  }))
 })
 for(let i=0;i<5;i++)for(let j=0;j<10;j++){
  const x=-.637+.039*i
  const y=1.209+(x+.552)*.32,z=q+(j-4.5)*.04
  slope(x,y,z,.031,.022,.033,j===9?red:j<2?'#6099a2':i===4?'#e39643':cream)
  const cap=new T.PlaneGeometry(.031,.029).rotateY(-pi/2).rotateZ(.31-pi/2).translate(X+x-.0036,y+.0115,z)
  const uv=cap.attributes.uv
  for(let n=0;n<4;n++)uv.setXY(n,(j+uv.getX(n))/10,(i+uv.getY(n))/5)
  add(cap,legends,'furniture')
 }
 box(-.441,1.257,q-.098,.016,.014,.15,black)
 box(-.44,1.297,q-.098,.003,.083,.11,cream)
 for(let i=0;i<6;i++)box(-.442,1.268+i*.01,q-.098,.003,.003,.068,'#716359')
 }
 // Date grid uses Sunday first. June 1, 1988 was a Wednesday.
 const calendar=texture(1024,1320,g=>{
  g.fillStyle='#fff6dc';g.fillRect(0,0,1024,1320)
  const sky=g.createLinearGradient(0,0,0,402)
  ;['#352557','#cf447e','#ff9846','#ffde71'].forEach((c,i)=>sky.addColorStop(i/3,c))
  g.fillStyle=sky;g.fillRect(0,0,1024,402)
  g.fillStyle='#ffea9b';g.beginPath();g.arc(770,233,120,0,pi*2);g.fill()
  for(let j=0;j<3;j++){
   g.fillStyle=['#89415b','#532e56','#2d2245'][j]
   g.beginPath();g.moveTo(0,402)
   for(let x=0;x<=1024;x+=8)g.lineTo(x,220+j*69+47*sin(x*.008+j*.67)+10*sin(x*.023+j))
   g.lineTo(1024,402);g.fill()
  }
  g.fillStyle='#fff7d7';g.font='italic 900 98px Arial';g.fillText('The Loop',48,137)
  g.font='bold 31px Arial';g.fillText('VALPARAISO   •   INDIANA',54,191)
  g.fillStyle='#992834';g.font='900 108px Arial';g.fillText('JUNE',42,530);g.textAlign='right';g.fillText('1988',982,530)
  g.textAlign='center'
  for(let col=0;col<7;col++){
   g.fillStyle=col?'#312b42':'#a1282b';g.font='bold 39px Arial';g.fillText(['SUN','MON','TUE','WED','THU','FRI','SAT'][col],113+col*133,618)
   for(let row=0;row<5;row++){
    let day=row*7+col-2
    g.strokeStyle='#b8a28d';g.lineWidth=2;g.strokeRect(46+col*133,640+row*126,133,126)
    if(day>0&&day<=30){g.font='bold 65px Arial';g.fillText(day,113+col*133,722+row*126)}
   }
  }
 })
 box(-1.2,1.684,.092,.625,.821,.027,walnut)
 print(-1.2,1.684,.108,.598,.77,calendar,'z')
 box(-1.2,2.08,.115,.62,.026,.018,steel)
 // Colored admission stock with paper cores, brass change dish and loose coins.
 for(let i=0;i<3;i++){
  const h=1.009+i*.074
  drum(-.154,h,B-.36,.107,.073,['#ed645f','#57bada','#f6b458'][i])
  drum(-.154,h+.037,B-.36,.037,.003,cream)
  drum(-.154,h+.039,B-.36,.029,.003,walnut)
 }
 const ticket=texture(512,240,g=>{
  g.fillStyle='#ffb454';g.fillRect(0,0,512,240);g.lineWidth=7;g.strokeStyle='#512331';g.strokeRect(14,14,484,212)
  g.textAlign='center';g.fillStyle='#512331';g.font='bold 39px Arial';g.fillText('THE LOOP',256,69)
  g.font='900 63px Arial';g.fillText('ADMIT ONE',256,149);g.font='bold 35px monospace';g.fillText('No.  008861',256,200)
 })
 for(let i=0;i<3;i++)print(.135,.973,Z+.19+i*.069,.135,.065,ticket,'y')
 drum(.134,.978,Z-.16,.094,.014,brass,'y',.102)
 drum(.134,.986,Z-.16,.088,.003,walnut)
 for(let [u,v] of [[0,0],[.031,.02],[-.038,-.014],[.013,-.03]])drum(.134+u,.99,Z-.16+v,.013,.004,steel)
 const pad=texture(512,700,g=>{
  g.fillStyle='#fcecb8';g.fillRect(0,0,512,700)
  g.fillStyle='#262135';g.font='bold 37px monospace';g.fillText('SESSION  /  SALES',50,75)
  for(let i=0;i<16;i++)g.fillRect(22,108+35*i,470,1)
  for(let x of [58,320,400])g.fillRect(x,109,1,526)
 })
 box(-.51,.978,B-.58,.326,.014,.235,walnut)
 add(new T.PlaneGeometry(.218,.304).rotateX(-pi/2).rotateY(-pi/2).translate(X-.51,.986,B-.58),pad,'furniture')
 drum(-.34,1.035,B-.246,.046,.128,'#82332a')
 for(let i=-1;i<=1;i++)drum(-.34+i*.019,1.129+i*.013,B-.246,.006,.16,i?'#ffb62d':'#273669')
 // Stamped wood stool with chrome footrest.
 const seat=Z-.256
 for(let i=0;i<4;i++){
  const a=i*pi/2+pi*.25
  drum(-1.01+.156*cos(a),.331,seat+.156*sin(a),.018,.662,steel)
 }
 add(new T.TorusGeometry(.18,.012,10,40).rotateX(pi/2).translate(X-1.01,.235,seat),steel,'furniture')
 drum(-1.01,.656,seat,.216,.04,steel);drum(-1.01,.704,seat,.22,.064,'#982f24')
 solid.push({x:X-1.01,z:seat,w:.22,d:.24,c:1,s:0,radius:.24})
}

