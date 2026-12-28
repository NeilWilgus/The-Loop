let ticketDesk
function staffMesh(x,z,angle){
 // Local +Z faces the ticket window, +X is Kim's left.
 const skin='#eeb18b',hair='#a67448',polo='#79442c',denim='#344665'
 const P=[],C=[],keyLight=new T.Vector3(.45,.78,.57).normalize()
 function part(g,color){
  const v=new T.Vector3(),c=new T.Color(color),{normal,position}=g.attributes
  for(let i=0;i<(g.index?.count||position.count);i++){
   const k=g.index?g.index.getX(i):i
   v.fromBufferAttribute(position,k)
   P.push(x+v.x*cos(angle)+v.z*sin(angle),v.y,z-v.x*sin(angle)+v.z*cos(angle))
   const n=v.fromBufferAttribute(normal,k)
   const l=.39+.55*Math.max(0,n.dot(keyLight))+.13*n.y+.18*Math.max(0,-n.x)
   C.push(c.r*l,c.g*l,c.b*l)
  }
 }
 function oval(c,u,h,d,a,b,e,r=0,t=0){
  part(new T.SphereGeometry(1,24,16).scale(a,b,e).rotateZ(r).rotateX(t).translate(u,h,d),c)
 }
 function cord(c,r,...p){
  part(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),16,r,10),c)
 }
 function panel(c,...points){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex(points[1][0]>0?[0,2,1,0,3,2]:[0,1,2,0,2,3]);g.computeVertexNormals();part(g,c)
 }
 function finish(name){
  const body=new T.BufferGeometry()
  body.setAttribute('position',new T.Float32BufferAttribute(P,3));body.setAttribute('color',new T.Float32BufferAttribute(C,3))
  const person=new T.Mesh(body,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  person.name=name;scene.add(person)
  P.length=C.length=0
  return person
 }
 return {oval,cord,panel,finish,skin,hair,polo,denim}
}
function staffPolo({oval,panel,polo},rise){
 oval(polo,0,1.071+rise,.023,.198,.304,.144)
 oval(polo,0,1.239+rise,.025,.223,.113,.132)
 for(const s of [-1,1])
  panel('#985b3b',[0,1.275+rise,.162],[s*.078,1.343+rise,.096],[s*.116,1.314+rise,.128],[s*.061,1.228+rise,.179])
 for(let j=0;j<3;j++)oval('#e5c9a6',0,1.251+rise-j*.036,.169,.005,.005,.005)
}
function embroiderPolo(torso,name,x,y,z,angle){
 function stitch(u,w,h,map){
  const g=new T.PlaneGeometry(w,h).rotateY(u*3).translate(u,0,.158).rotateY(angle).translate(x,y,z)
  torso.add(new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})))
 }
 stitch(-.09,.074,.036,texture(256,128,g=>staffName(g,name)))
 return map=>stitch(.09,.085,.053,map)
}
const poloLogos=[]
function seatKim(x,z){
 const mesh=staffMesh(x,z,pi/2)
 const {oval,cord,finish,skin,hair,polo,denim}=mesh
 oval(denim,0,.825,0,.197,.105,.145)
 staffPolo(mesh,0)
 oval(skin,0,1.355,.029,.074,.108,.075)
 for(const s of [-1,1]){
  oval(denim,s*.093,.814,.177,.086,.076,.224)
  oval(denim,s*.093,.551,.336,.067,.278,.069,0,.11)
  oval('#452d27',s*.093,.292,.359,.069,.05,.126)
 }
 const torso=finish('Kim C • Owner')
 for(const s of [-1,1]){
  oval(skin,s*.125,1.49,.043,.026,.043,.026)
  oval('#ffd281',s*.136,1.457,.058,.011,.013,.011)
 }
 oval(hair,0,1.555,-.007,.157,.169,.145)
 oval(skin,0,1.512,.046,.132,.155,.13)
 oval(skin,0,1.497,.174,.018,.021,.019)
 for(const s of [-1,1]){
  oval('#fff6e7',s*.052,1.522,.164,.023,.028,.012)
  oval('#493025',s*.051,1.52,.175,.013,.018,.006)
  oval('#24171a',s*.051,1.52,.18,.008,.012,.004)
  oval('#ffffff',s*.051+.004,1.527,.184,.0036,.004,.002)
  cord('#78462c',.005,[s*.026,1.559,.168],[s*.055,1.567,.158],[s*.081,1.558,.143])
  oval('#96643f',s*.128,1.574,.062,.031,.08,.055,s*.12)
  for(let j=0;j<3;j++)oval(hair,s*(.096+j*.017),1.63-j*.022,.07-j*.017,.045,.079,.065,s*.5)
 }
 for(let j=0;j<5;j++)oval(j%2?hair:'#af7950',-.097+j*.033,1.632+j*.01,.116,.045,.069,.055,-.86)
 oval(hair,.087,1.638,.11,.042,.074,.051,.61)
 cord('#933f39',.005,[-.045,1.46,.16],[0,1.445,.164],[.045,1.46,.16])
 const head=finish('Kim • head')
 head.geometry.translate(-x,-1.37,-z)
 head.position.set(x,1.37,z)
 torso.add(head)
 const mouth=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshBasicMaterial({color:0x672728}))
 mouth.position.set(.165,.079,0);mouth.visible=false;head.add(mouth)
 ticketDesk.talk=(line,t,duration)=>{
  const tail=(duration||3.16)-t
  mouth.visible=line===0?t<.38||t>1&&t<1.94:
   line===2?t>.04&&t<1.93:
   line===1&&(t<.48||t>.56&&tail>2.28||tail<1.98&&tail>1.14||tail<.83&&tail>.27)
  mouth.scale.set(.006,.003+.011*sin(t*17)**2,.027)
 }
 animateCashier(torso,head,x,z,skin,polo)
 poloLogos.push(embroiderPolo(torso,'Kim C',x,1.19,z,pi/2))
 ticketDesk.logo=art=>{
  const map=texture(512,320,g=>staffLogo(g,art))
  for(const stitch of poloLogos)stitch(map)
 }
}
// Positions below are in metres relative to the ticket slot.
function animateCashier(torso,head,x,z,skin,polo){
 const {X,Z,q}=ticketDesk,till=q-Z
 const booth=new T.Group()
 const pivot=new T.Group()
 scene.add(pivot);pivot.add(torso);torso.position.set(-x,0,-z)
 booth.position.set(X,0,Z);scene.add(booth)
 const v=(...a)=>new T.Vector3(...a)
 function part(parent,geometry,color,name){
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color}))
  mesh.name=name;parent.add(mesh);return mesh
 }
 function box(parent,u,h,d,w,b,l,color){
  const mesh=part(parent,new T.BoxGeometry(w,b,l),color,'Till')
  mesh.position.set(u,h,d);return mesh
 }
 const drawer=new T.Group()
 drawer.name='Kim • cash drawer';booth.add(drawer)
 box(drawer,.125,1.013,0,.25,.012,.42,0x24262b)
 box(drawer,0,1.048,0,.019,.085,.435,0x656167)
 box(drawer,-.012,1.048,0,.007,.058,.405,0xa29781)
 // Leave the near compartment empty for the pass.
 for(const d of [-.21,-.132,-.054,.026,.21])box(drawer,.125,1.043,d,.25,.051,.008,0x45403c)
 for(const d of [-.015,-.095,-.17])box(drawer,.11,1.031,d,.145,.012,.062,0x869775)
 const button=box(booth,-.61,.984,.03,.106,.028,.106,0x271a16)
 const push=part(booth,new T.CylinderGeometry(.034,.034,.026,24),0xb62417,'Door release')
 push.position.copy(button.position);push.position.y=1.01
 const pass=box(booth,0,0,0,.155,.004,.089,0xffdb52)
 pass.name='Kim • free pass'
 const print=new T.Mesh(new T.PlaneGeometry(.154,.088).rotateX(-pi/2),new T.MeshBasicMaterial())
 pass.add(print);print.position.y=.003
 function arm(side){
  const ball=(c,w,h,d)=>part(booth,new T.SphereGeometry(1,16,12).scale(w,h,d),c,'Kim • arm')
  const sleeve=ball(polo,.075,1,.074),upper=ball(skin,.051,1,.05),lower=ball(skin,.047,1,.045)
  const palm=ball(skin,.067,.035,.046)
  for(let j=0;j<4;j++){
   const digit=ball(skin,.044-j*.003,.012,.011)
   palm.add(digit);digit.position.set(.058,-.009,(j-1.5)*.02)
  }
  function span(mesh,a,b){
   mesh.position.lerpVectors(a,b,.5)
   mesh.scale.y=a.distanceTo(b)*.5+.028
   mesh.quaternion.setFromUnitVectors(v(0,1,0),b.clone().sub(a).normalize())
  }
  return (goal,file=0)=>{
   const start=v(.045,1.23,side*.19).applyQuaternion(pivot.quaternion)
     .add(pivot.position).sub(booth.position)
   const axis=goal.clone().sub(start),bend=v(-.35,-1,side*.62)
   bend.lerp(v(.95,-.38,.45),file)
   const amount=Math.sqrt(Math.max(.0004,.30**2-axis.lengthSq()*.25))
   axis.normalize();bend.addScaledVector(axis,-bend.dot(axis)).normalize()
   const elbow=start.clone().lerp(goal,.5).addScaledVector(bend,amount)
   span(upper,start,elbow);span(sleeve,start,start.clone().lerp(elbow,.56))
   span(lower,elbow,goal);palm.position.copy(goal)
   const yaw=Math.atan2(elbow.z-goal.z,goal.x-elbow.x)
   palm.rotation.y=yaw+file*Math.atan2(cos(yaw),sin(yaw))
  }
 }
 const take=arm(1),tap=arm(-1)
 ticketDesk.animate=(t,active)=>{
  const ease=(a,b)=>T.MathUtils.smoothstep(t,a,b)
  const reach=ease(.08,.84)-ease(.9,1.42),turn=ease(1.06,1.72)-ease(3.44,4.15)
  const file=ease(1.7,2.55)-ease(3.12,3.71)
  pivot.position.set(x+.18*reach-.032*turn,0,z-.14*turn)
  pivot.rotation.y=.46*turn+.35*file
  head.rotation.y=-.19*reach+.26*turn
  head.rotation.z=-.27*(ease(.13,.7)-ease(3.7,4.18))
  const open=ease(1.86,2.26)-ease(3.08,3.58)
  drawer.position.set(-.716-.236*open,0,till)
  const buzz=ease(3.55,4.19)
  push.position.y=1.01-.012*buzz
  pass.visible=active&&t<3.58
  if(active&&!print.material.map){
   const face=passButton.querySelector('img')
   if(face.naturalWidth){
    print.material.map=texture(512,288,g=>g.drawImage(face,0,0,512,288))
    print.material.needsUpdate=true
   }
  }
  const give=ease(0,.87),lift=ease(.87,1.35),carry=ease(1.48,2.62),drop=ease(2.62,2.94)
  pass.position.set(.35-.72*give-.26*lift,1.054-.06*give+.203*lift,0)
  pass.position.lerp(v(-.83,1.16,till+.119),carry)
  pass.position.x-=.122*sin(pi*carry)
  pass.position.y-=.136*drop
  if(t>=2.94)pass.position.x=drawer.position.x+.122
  pass.rotation.z=.35*(1-give)
  const hand=v(-.6,1.034,-.08)
  const grip=pass.position.clone().add(v(-.067*(1-carry),.041,.071*carry))
  grip.y+=.11*ease(2.93,3.11)
  hand.lerp(grip,ease(.26,.86)-ease(3.08,3.59))
  hand.lerp(v(-.64,1.045,.03),buzz)
  take(hand,file)
  const press=ease(1.05,1.54)-ease(1.85,2.26)
  const keys=v(-.59,1.04,-.44)
  keys.lerp(v(-1.08,1.14,till-.06),ease(1.7,2.27)-ease(3.55,4.14))
  keys.lerp(v(-.64,1.247-.05*sin(pi*ease(1.51,1.83)),till+.105),press)
  keys.lerp(v(drawer.position.x-.048,1.074,till-.11),ease(2.7,3.08)-ease(3.58,4.03))
  tap(keys)
 }
 ticketDesk.animate(0,false)
 ticketDesk.camera=t=>{
  if(renderer.xr.isPresenting||headsetMode)return
  if(t<1.3){
   cam.position.set(X+.48,1.28,Z+.29)
   cam.lookAt(X-.65,1.235,Z-.19)
  }else if(t<3.56){
   cam.position.set(X-1.51,1.86,Z+till-.33)
   cam.lookAt(X-.697,1.115,Z+till+.08)
  }else{
   cam.position.set(X-.88,1.49,Z+.58)
   cam.lookAt(X-.61,1.07,Z-.07)
  }
 }
}
function staffName(g,name){
 g.fillStyle='white';g.font='italic bold 98px Georgia';g.textAlign='center';g.fillText(name,128,97,250)
}
function staffLogo(g,art){
 g.drawImage(art,0,0,512,320)
 const pixels=g.getImageData(0,0,512,320),d=pixels.data
 for(let i=0;i<d.length;i+=4){d[i+3]=255-d[i];d[i]=d[i+1]=d[i+2]=255}
 g.putImageData(pixels,0,0)
}
