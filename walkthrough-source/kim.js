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
 }
 return {oval,cord,panel,finish,skin,hair,polo,denim}
}
function seatKim(x,z){
 const {oval,cord,panel,finish,skin,hair,polo,denim}=staffMesh(x,z,pi/2)
 oval(denim,0,.825,0,.197,.105,.145)
 oval(polo,0,1.071,.023,.198,.304,.144)
 oval(polo,0,1.239,.025,.223,.113,.132)
 oval(skin,0,1.355,.029,.074,.108,.075)
 for(const s of [-1,1]){
  oval(denim,s*.093,.814,.177,.086,.076,.224)
  oval(denim,s*.093,.551,.336,.067,.278,.069,0,.11)
  oval('#452d27',s*.093,.292,.359,.069,.05,.126)
  oval(skin,s*.21,1.106,.086,.058,.162,.057,0,-.37)
  oval(polo,s*.204,1.204,.044,.08,.123,.09,s*.24,-.34)
  cord(skin,.044,[s*.211,1.02,.11],[s*.197,1.03,.211],[s*.155,1.016,.363])
  oval(skin,s*.15,1.011,.404,.052,.036,.074)
  for(let j=0;j<4;j++)oval(skin,s*(.117+j*.022),.994,.46,.012,.015,.045-j*.003)
  oval(skin,s*.104,1.01,.414,.023,.022,.046,-s*.3)
  panel('#985b3b',[0,1.275,.162],[s*.078,1.343,.096],[s*.116,1.314,.128],[s*.061,1.228,.179])
  oval(skin,s*.125,1.49,.043,.026,.043,.026)
  oval('#ffd281',s*.136,1.457,.058,.011,.013,.011)
 }
 for(let j=0;j<3;j++)oval('#e5c9a6',0,1.251-j*.036,.169,.005,.005,.005)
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
 finish('Kim Capron • Owner')
 function stitch(u,w,h,map){
  const g=new T.PlaneGeometry(w,h).rotateY(pi/2+u*3).translate(x+.158,1.19,z-u)
  scene.add(new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})))
 }
 stitch(-.09,.074,.036,texture(256,128,g=>staffName(g,'Kim')))
 ticketDesk.logo=art=>stitch(.09,.085,.053,texture(512,320,g=>staffLogo(g,art)))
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
