function addBackgroundSkaters(models,guests,bytes){
 const black=0x050307,blue=0x042ebb,red=0xd90307,white=0xfffdfb
 const dark=0x160702,brown=0x381406,blond=0xcf8c32
 const band=new T.TextureLoader().load(/*BACH_SHIRT*/)
 band.name='Bach twins • front and back'
 band.colorSpace=T.SRGBColorSpace
 const stripes=texture(256,128,g=>{
  g.fillStyle='white'
  for(const x of [86,128,170]){
   g.beginPath();g.moveTo(x,0);g.lineTo(x+24,0);g.lineTo(x-22,128);g.lineTo(x-46,128);g.fill()
  }
 })
 const labeda=texture(256,128,g=>{
  g.fillStyle='#f22d28';g.fillRect(12,78,232,9)
  g.fillStyle='white';g.textAlign='center';g.font='italic bold 54px Arial'
  g.fillText('LABEDA',128,70,232)
 })
 const twin={bachTwin:true,female:true,height:1.09,hair:blond,shirt:white,boots:blue,print:band}
 const experienced={speed:5,smoothness:5,style:4}
 const profiles=[
  {name:'Aaron W',shirt:0x063577,height:1.02},
  {name:'Eric S',shirt:0xb80e07,height:1.04,print:stripes},
  {name:'Bren M',female:true,shirt:0x5810ad,wheels:white,jamLeader:true,style:5,smoothness:5},
  {name:'Robin Y',female:true,shirt:0x087854,wheels:0xff4100,jamLeader:true,style:5,smoothness:5},
  {name:'Shannon M',female:true,hair:brown,shirt:0x1264c2,boots:white,wheels:red,jamLeader:true,style:5,smoothness:5},
  {...twin,name:'Jamie B',trim:0xd61638},
  {...twin,name:'Jodie B',trim:0x1253ca},
  {name:'Debbie P',female:true,height:1.1,shirt:0xd11d61,boots:blue},
  {name:'Chris R',shirt:0xf09709,hair:brown,height:.98},
  {...experienced,name:'Scott L',shirt:0x092967,hair:brown,height:1.15,print:labeda},
  {...experienced,name:'Shannon C',age:12,female:true,height:.86,hair:blond,shirt:0x7433c8,boots:0xff2184,wheels:white},
  {...experienced,name:'Darcy C',age:8,female:true,height:.72,hair:blond,shirt:0xef384a,boots:white},
  {...experienced,name:'Bubba',age:10,height:.79,shirt:0x088d2e,wheels:0x09cf18}
 ]
 for(const spec of profiles){
  const {name,age,female,height=1,hair=dark,boots=black,wheels=red,shirt,trim=0xffea90,print}=spec
  const profile={name,age,bachTwin:spec.bachTwin,gender:female?'female':'male',skates:'Speed',speed:spec.speed??4,
   smoothness:spec.smoothness??4,style:spec.style??3,jamLeader:spec.jamLeader,color:new T.Color().setHex(shirt,T.LinearSRGBColorSpace).getHexString()}
  const source=models[female?'Crissy R':'Aaron H']
  // Share the animation clips, not the interleaved colors or UVs.
  const vertices=bytes(source.vertices).slice(0),v=new Uint8Array(vertices),p=new Float32Array(vertices)
  for(let i=0;i<v.length;i+=36){
   const color=v[i+15]<<16|v[i+16]<<8|v[i+17],joint=v[i+18]
   const j=i/4,x=p[j],y=p[j+1],z=p[j+2]
   let next
   if(color===(female?0x3d0b04:0x070202))next=hair
   else if(color===0xa8320f||color===0x240d05)next=hair===blond?0xffdc85:hair
   else if(color===(female?0x2ed7c9:0xffe79c))next=trim
   else if(color===(female?0xbe0f4e:0x033112)){
    next=shirt
    if(print===band&&joint<4){
     v[i+24]=9;p[j+7]=T.MathUtils.clamp(x/.66,-.245,.245);p[j+8]=(z-.765)/.37
    }
   }else if(color===red||color===white){
    // The original laces and wheel tires share red; only the wheels have axle joints.
    const wheel=joint===13||joint===14||joint===18||joint===19
    next=wheel?wheels:color===white?boots:trim
    if(color===white&&(print===stripes||print===labeda)){
     v[i+24]=4;p[j+7]=.5+(y+.046)*(joint===12?1:-1)/.32;p[j+8]=(z-.08)/.16
    }
   }
   if(next!==undefined)v.set([next>>16,next>>8,next],i+15)
  }
  models[name]={...source,vertices,scale:height,guest:profile,customPrint:print}
  guests.push(profile)
 }
}
