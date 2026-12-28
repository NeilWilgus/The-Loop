// Free-roam skating. Glide velocity remains shared with ramps, jumps and contacts.
const skating=(()=>{
 const state={phase:0,drive:0,back:0,brake:0,toe:0,fall:0,coasting:false,turning:false}
 const approach=(from,to,rate,dt)=>from+(to-from)*(1-Math.exp(-rate*dt))
 function reset(){
  state.drive=state.back=state.brake=state.toe=state.fall=0
  state.coasting=state.turning=false
 }
 function step(dt,profile,dx,dz,backwards,stop,toe,fall){
  const rental=profile.skates==='Rental'
  const input=Math.hypot(dx,dz),pace=Math.hypot(glideX,glideZ)
  const a=Math.atan2(dz,dx),b=Math.atan2(glideZ,glideX)
  const difference=Math.atan2(sin(a-b),cos(a-b))
  const reverse=input>0&&pace>.12&&cos(difference)<-.72
  const brake=stop||toe||reverse
  const push=input>0&&!brake&&!fall
  state.coasting=!push&&pace>.06
  state.fall=fall
  state.back=approach(state.back,push?Number(backwards):pace>.12?state.back:0,8,dt)
  state.drive=approach(state.drive,push?1:0,brake?13:7,dt)
  state.brake=approach(state.brake,stop||brake&&pace>.08?1:0,11,dt)
  state.toe=approach(state.toe,toe?1:0,14,dt)
  let heading=b,v=pace
  if(fall)v=pace*Math.exp(-10*dt)
  else if(brake)v=Math.max(0,pace-dt*(toe?10.4:reverse?7.6:5.9)*(rental?.85:1))
  else if(push){
   const normal=(1.85+.62*profile.speed)*skateSpeedScale
   const top=normal*(input>3*dt?1.28:1)*(backwards?.73:1)
   // Two pushes per cycle. Keep the original distance-based cadence at speed.
   const pulse=.76-.24*cos(4*pi*state.phase)
   const accel=(4.7+.65*profile.speed)*pulse*(rental?.84:1)*(backwards?.8:1)*skateSpeedScale
   v=pace+T.MathUtils.clamp(top-pace,-2.9*dt,accel*dt)
   const grip=(rental?6:8)+profile.style*1.15
   const turn=Math.min(8,grip/Math.max(1,pace))
   heading=pace<.12?a:b+T.MathUtils.clamp(difference,-turn*dt,turn*dt)
  }else v=Math.max(0,pace-dt*((rental?1.7:1.25)-.135*profile.smoothness+.034*pace*pace))
  state.phase=(state.phase+dt*v/4.9*state.drive)%1
  state.turning=speedCourse.visible&&v>=5&&Math.abs(heading-b)>dt*1.7&&
   speedCourse.children.some(({position:p})=>Math.hypot(p.x-x,p.z-z)<3.5)
  if(state.turning&&!hardTurn)wheelChatter(x,z,v,1)
  glideX=cos(heading)*v;glideZ=sin(heading)*v
 }
 return {step,state,reset}
})()
