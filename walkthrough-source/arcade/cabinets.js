const standardKeys={
 ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',
 Space:'fire',Enter:'start',NumpadEnter:'start'
}
const cabinets=[
 {id:'galaga',model:'Galaga',name:'Galaga',enabled:true,
  core:'mame2003_plus',rom:'galaga.zip',orientation:'vertical',aspect:[3,4],
  bootFrames:1000,creditTile:{x:280,y:152,empty:24,paid:19},
  // MAME 2003-Plus driver CRCs. Older dumps use underscores instead of hyphens.
  chips:{
   'gg1-1b.3p':'ab036c9f','gg1-2b.3m':'d9232240','gg1-3.2m':'753ce503','gg1-4b.2l':'499fcc76',
   'gg1-5b.3f':'bb5caae3','gg1-7b.2c':'d016686b','gg1-9.4l':'58b2f47c',
   'gg1-11.4d':'ad447c80','gg1-10.4f':'dd6f1afc','prom-5.5n':'54603c6b',
   'prom-4.2n':'59b6edab','prom-3.1c':'4a04bb6b','prom-1.1d':'7a2815b4','prom-2.5c':'77245b66'
  },
  cost:25,keys:standardKeys,artwork:null,crt:true},
 {id:'excitebk',model:'Excitebike',name:'Excitebike',enabled:true,
  core:'mame2003_plus',rom:'excitbkj.zip',orientation:'horizontal',aspect:[4,3],
  bootFrames:1200,creditTile:{x:224,y:224,empty:64,paid:19,color:true},
  help:'Arrows · Steer & tilt   Space / X · Throttles',extraFiles:1,
  chips:{
   'eb4-46da.bin':'6aa87037','eb4-46ca.bin':'bdb317db','eb4-46ba.bin':'d1afe2dd',
   'eb4-46aa.bin':'46711d0e','eb4-48ba.bin':'62a76c52','eb-2a':'a9b49a05'
  },
  cost:25,keys:{...standardKeys,KeyX:'action2'},artwork:null,crt:true},
 {id:'sinistar',model:'Sinistar',name:'Sinistar',enabled:true,
  core:'mame2003_plus',rom:'sinistar.zip',orientation:'vertical',aspect:[3,4],
  bootFrames:1200,creditTile:{x:25,y:136,empty:0,paid:8,color:true},
  help:'Arrows · Fly   Space · Fire   X · Sinibomb',extraFiles:2,
  chips:{
   'sinistar.01':'f6f3a22c','sinistar.02':'cab3185c','sinistar.03':'1ce1b3cc',
   'sinistar.04':'6da632ba','sinistar.05':'b662e8fc','sinistar.06':'2306183d',
   'sinistar.07':'e5dd918e','sinistar.08':'4785a787','sinistar.09':'50cb63ad',
   'sinistar.10':'3d670417','sinistar.11':'3162bc50','speech.ic7':'e1019568',
   'speech.ic5':'cf3b5ffd','speech.ic6':'ff8d2645','speech.ic4':'4b56a626','sinistar.snd':'b82f4ddb'
  },
  cost:25,keys:{...standardKeys,KeyX:'action2'},artwork:null,crt:true},
 {id:'starwars',model:'Star Wars',name:'Star Wars',enabled:true,
  core:'mame2003_plus',rom:'starwars.zip',orientation:'horizontal',aspect:[4,3],
  approach:1.8,bootFrames:500,creditTile:{x:410,y:76,empty:0,paid:16,color:true},
  help:'Arrows · Aim   Space · Fire',extraFiles:1,
  chips:{
   '136021.105':'538e7d2f','136021.214':'04f1876e','136021.102':'f725e344',
   '136021.203':'f6da0a00','136021.104':'7e406703','136021.206':'c7e51237',
   '136021.107':'dbf3aea2','136021.208':'e38070a8','136021.110':'810e040e',
   '136021.111':'ae69881c','136021.112':'ecf22628','136021.113':'83febfde'
  },
  cost:25,keys:{...standardKeys,Enter:'fire',NumpadEnter:'fire'},artwork:null,crt:true}
]
