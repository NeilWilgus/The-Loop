// SPDX-License-Identifier: CC0-1.0
// Original test-only 8080 game for MAME's horizontal "maze" board.
// Match the four arrows in order to light the finish bar.
const {crc32}=require('node:zlib')
const rom=Buffer.alloc(4096)
let pc=0
function emit(...bytes){rom.set(bytes,pc);pc+=bytes.length}
function wait(port,mask){
 // IN port; ANI mask; JZ back to the input poll.
 emit(0xdb,port,0xe6,mask,0xca,pc&255,pc>>8)
}
function draw(x,y,rows){
 for(const row of rows){
  const address=0x2400+y++*32+x/8
  emit(0x3e,row,0x32,address&255,address>>8)
 }
}
emit(0xf3) // DI: poll the input ports without interrupts.
draw(120,80,[0x81])
wait(1,8)
draw(120,80,[0xff])
wait(1,1)
const arrows=[
 [8,[24,60,126,255,24,24,24,24]],
 [2,[8,24,48,255,255,48,24,8]],
 [4,[24,24,24,24,255,126,60,24]],
 [1,[16,24,12,255,255,12,24,16]]
]
for(const [mask,rows] of arrows){
 draw(120,112,rows)
 wait(0,mask)
}
for(let x=96;x<160;x+=8)draw(x,112,Array(8).fill(255))
emit(0xc3,pc&255,pc>>8)
const parts={'invaders.h':rom.subarray(0,2048),'invaders.g':rom.subarray(2048)}
const chips=Object.fromEntries(Object.entries(parts).map(([name,data])=>[name,crc32(data).toString(16).padStart(8,'0')]))
module.exports={parts,config:{rom:'maze.zip',orientation:'horizontal',aspect:[4,3],
 bootFrames:1200,creditTile:{x:120,y:80,empty:2,paid:8,green:true},chips}}
