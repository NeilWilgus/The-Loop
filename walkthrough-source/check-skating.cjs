const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const source=fs.readFileSync(path.join(__dirname,'skating.js'),'utf8')
const world={skateSpeedScale:1.2,glideX:0,glideZ:0,pi:Math.PI,sin:Math.sin,cos:Math.cos,
 speedCourse:{visible:false},T:{MathUtils:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))}}}
const skating=vm.runInNewContext(source+'\nskating',world)
for(const hz of [30,60,120]){
 const dt=1/hz
 const profile={skates:'Speed',speed:5,style:3,smoothness:4}
 function frame(f=0,brake='',shift=false){
  skating.step(dt,profile,0,-f*(shift?4.6:1.92)*dt,f<0,brake==='X',brake==='Z',0)
  return -world.glideZ
 }
 function distance(brake,rental=false){
  skating.reset()
  profile.skates=rental?'Rental':'Speed'
  world.glideZ=-4
  let d=0
  for(let i=0;i<hz*10;i++){
   const v=frame(0,brake)
   if(!v)return d
   d+=v*dt
  }
  assert.fail('did not stop')
 }
 const coast=distance(''),drag=distance('X'),toe=distance('Z')
 assert(coast>drag&&drag>toe&&toe>0)
 assert(distance('',true)<coast)
 profile.skates='Speed'
 assert(frame(1)<.3)
 for(let i=0;i<hz*2;i++)frame(1)
 const forward=frame(1)
 assert(Math.abs(forward-4.95*1.2)<.001)
 for(let i=0;i<hz;i++)frame(1,'',true)
 assert(Math.abs(frame(1,'',true)-forward*1.28)<.001)
 assert(frame(-1)>0)
 let min=Infinity
 for(let i=0;i<hz*2;i++)min=Math.min(min,Math.abs(frame(-1)))
 assert(min<.13&&frame(-1)<-3&&skating.state.back>.95)
 console.log(hz+' Hz, distances from 4 m/s in meters', {coast,drag,toe})
}
