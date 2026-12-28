const heldCodes=new Set()
function intercept(event){
 const code=event.code
 if(!session){
  // The browser may continue repeating a held key after Escape.
  if(!heldCodes.has(code))return
  if(!event.repeat)heldCodes.delete(code)
  if(event.type==='keydown'&&!event.repeat)return
 }
 event.preventDefault()
 event.stopImmediatePropagation()
 if(!code||!session||event.type==='keypress')return
 const on=event.type==='keydown'
 if(on)heldCodes.add(code);else heldCodes.delete(code)
 if(event.repeat||session.leaving)return
 if(code==='Escape'&&on){exit();return}
 const action=session.config.keys[code]
 if(action)session.board?.key(action,on)
}
for(const type of ['keydown','keyup','keypress','mousedown','mouseup','mousemove','click','wheel','contextmenu','pointerdown','pointerup','pointermove'])
 window.addEventListener(type,intercept,{capture:true,passive:false})
window.addEventListener('blur',()=>{
 heldCodes.clear()
 session?.board?.release()
})
