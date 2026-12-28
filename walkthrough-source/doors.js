const rentalDoor=(()=>{
 const opening=doors.find(d=>d.name==='Door 80')
 const X=opening?(opening.x+opening.u)/2:23.5,Z=opening?.y??3
 const width=opening?opening.u-opening.x-.08:.92
 const hinge=new T.Group()
 hinge.name='Skate rental admission door'
 hinge.position.set(X-width/2,0,Z)
 const hit={x:X,z:Z,w:width/2,d:.04,c:1,s:0}
 if(opening&&ticketDesk){
  const panel=(w,h,d,y,finish)=>{
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material(finish,'furniture'))
   mesh.position.set(width/2,y,0)
   hinge.add(mesh)
  }
  panel(width,2.08,.05,1.06,pine)
  panel(width-.1,.2,.057,.14,'#968568')
  panel(width-.15,.065,.09,.98,'#c79554')
  const label=new T.Mesh(new T.PlaneGeometry(width-.14,.19),material(sign('SKATE RENTAL'),'glow'))
  label.position.set(width/2,1.56,-.03);label.rotation.y=pi
  hinge.add(label);scene.add(hinge);solid.push(hit)
 }
 let travel=0
 function swing(dt){
  hinge.visible=!bypassAdmission||!!wallet?.checkIn
  const occupied=Math.abs(x-X)<width/2+.2&&z>Z-.25&&z<Z+width+.25
  const open=wallet?.buzz===0||travel>0&&occupied
  travel=hinge.visible?clamp01(travel+(open?dt/.85:-dt/1.2)):0
  hinge.rotation.y=-pi/2*T.MathUtils.smoothstep(travel,0,1)
  hit.c=cos(hinge.rotation.y);hit.s=-sin(hinge.rotation.y)
  hit.x=hinge.visible?hinge.position.x+hit.w*hit.c:-10
  hit.z=Z+hit.w*hit.s
 }
 return {x:X,z:Z,swing,get travel(){return travel}}
})()
// The two slabs swing onto the lobby tile. The carpet side is the normal exit.
const doorLeaves=[]
let doorTravel=0,doorHold=0,openedSide=0
const hingeRotation=new T.Matrix4()
function registerDoor(item,matrix,key){
 const side=key.includes('north')?1:-1
 const hit={x:25,z:10-side*.601,w:.595,d:.055,c:0,s:side}
 doorLeaves.push({item,matrix,side,hit})
 solid.push(hit)
}
function bottomEdge(){
 if(needsPass()||wallet?.buzz!=null||doorTravel>0||seat||x<=25||x>26.28||Math.abs(z-10)>1.16||sin(yaw)<.48)return 0
 const d=(x-25)/sin(yaw),target=z-d*cos(yaw)
 if(Math.abs(target-10)>1.19||pitch> -Math.min(1.16,Math.atan2(eye-.46,d)))return 0
 return target<=10?1:-1
}
function pullBottom(){
 const side=bottomEdge()
 if(!side)return false
 openedSide=side
 pulling={x,z,pitch,yaw,elapsed:0}
 doorHold=3.6
 return true
}
function nearDoubleDoors(){
 return !needsPass()&&wallet?.buzz==null&&!seat&&!pulling&&Math.abs(x-25)<=4&&Math.abs(z-10)<1.55&&
  (Math.abs(x-25)<1.35||(x>25?sin(yaw):-sin(yaw))>.55)
}
function openDoubleDoors(){
 if(!nearDoubleDoors())return false
 if(x>25&&outside.returning&&!demo.active&&!doorTravel)return pullBottom()
 if(doorTravel===0){
  openedSide=0
  // Stand clear of the outward swing when opening from the tiled lobby.
  if(x>25&&x<26.54)pulling={both:true,x,z,elapsed:0}
 }
 doorHold=4
 return true
}
function doorHint(){
 if(!nearDoubleDoors()||doorTravel>=1||doorHold>0)return ''
 if(bottomEdge())return 'E · Pull the bottom edge'
 if(x>25&&outside.returning)return x>26.28?'Move closer to the wooden doors':'Look down at the bottom of one door · E to pull'
 return 'E · Open double doors'
}
function swingDoors(dt){
 updateAdmission(dt)
 rentalDoor.swing(dt)
 const approach=x>23.74&&x<25&&Math.abs(z-10)<1.28
 const occupied=x>24.35&&x<26.63&&Math.abs(z-10)<1.52
 if(!doorTravel&&!pulling&&approach)openedSide=0
 if(pulling?.both){
  pulling.elapsed+=dt
  const f=Math.min(1,pulling.elapsed/.38),a=f*f*(3-2*f)
  x=pulling.x+(26.54-pulling.x)*a
  z=pulling.z+(10-pulling.z)*a
  if(f<1)return
  pulling=null
 }else if(pulling){
  pulling.elapsed+=dt
  const f=Math.min(1,pulling.elapsed/.98),a=f*f*(3-2*f)
  x=pulling.x+(26.54-pulling.x)*Math.min(1,1.33*a)
  z=pulling.z+(10-openedSide*.53-pulling.z)*a
  pitch=pulling.pitch+(-.17-pulling.pitch)*a
  yaw=pulling.yaw+Math.atan2(cos(pulling.yaw),sin(pulling.yaw))*a
  if(f>=1)pulling=null
 }
 if(approach||doorTravel>0&&occupied)doorHold=Math.max(doorHold,1.05)
 doorHold=Math.max(0,doorHold-dt)
 const previous=doorTravel
 doorTravel=Math.max(0,Math.min(1,doorTravel+(doorHold>0?dt/.96:-dt/1.65)))
 if(previous===doorTravel)return
 const angle=doorTravel*doorTravel*(3-2*doorTravel)*91*pi/180
 for(const {item,matrix,side,hit} of doorLeaves){
  const rotation=openedSide&&openedSide!==side?0:angle
  item.matrix.multiplyMatrices(matrix,hingeRotation.makeRotationZ(side*rotation))
  item.matrixWorldNeedsUpdate=true
  hit.c=sin(rotation);hit.s=side*cos(rotation)
  hit.x=25+.595*hit.c;hit.z=10-1.196*side+.595*hit.s
 }
 if(!doorTravel)openedSide=0
}
function sweepClear(X,Z){
 if(!doorTravel||doorTravel>=.95)return true
 const inPath=(a,b)=>a>24.73&&a<26.46&&Math.abs(b-10)<1.47
 return !inPath(X,Z)||inPath(x,z)
}
