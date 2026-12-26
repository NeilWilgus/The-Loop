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
 if(needsPass()||doorTravel>0||seat||x<=25||x>26.28||Math.abs(z-10)>1.16||sin(yaw)<.48)return 0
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
 return !needsPass()&&!seat&&!pulling&&Math.abs(x-25)<=4&&Math.abs(z-10)<1.55&&
  (Math.abs(x-25)<1.35||(x>25?sin(yaw):-sin(yaw))>.55)
}
function openDoubleDoors(){
 if(!nearDoubleDoors())return false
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
 return 'E · Open double doors'+(bottomEdge()?'   /   Shift + E · Pull bottom edge':'')
}
function swingDoors(dt){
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
