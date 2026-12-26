def bubble_hockey():
 parent=link(bpy.data.objects.new('USA vs USSR Hockey',None),'Arcade')
 parent.location=(24.25,-19,0);parent.empty_display_size=.1
 p=Prop();B=p.box;R=p.rod
 red='#df121b';blue='#103c98';black='#101119';white='#fcfbff';brown=white
 pics=['Miracle on Ice reference.png']
 atlas={}
 def projection(pts):
  a,b,c,d=[Vector((u,v)) for u,v in pts]
  q=a-b+c-d;one=b-c;two=d-c
  g,h=Matrix(((one.x,two.x),(one.y,two.y))).inverted()@q
  e=b*(1+g)-a;f=d*(1+h)-a
  return Matrix(((e.x,f.x,a.x),(e.y,f.y,a.y),(g,h,1)))
 def xy(M,u,v):
  a,b,t=M@Vector((u,v,1))
  return a/t,b/t
 def photo(verts,quad,source=0,div=5):
  M=projection(quad)
  tl,tr,br,bl=map(Vector,verts)
  start=len(p.v);coords=[]
  for j in range(div+1):
   v=j/div
   for i in range(div+1):
    u=i/div;k=len(p.v)
    p.v.append(tl.lerp(tr,u).lerp(bl.lerp(br,u),v))
    coords.append(xy(M,u,v))
    if j and i:
     ids=[k-div-2,k-1,k,k-div-1]
     atlas[len(p.f)]=(source,[coords[t-start] for t in ids])
     p.face(ids,brown)
 def rounded(x,y,z,r=.025):
  return [(i*(x-r)+r*cos(t),j*(y-r)+r*sin(t),z)
   for k,(i,j) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))) for t in [(k+h/5)*pi/2 for h in range(6)]]
 # Flared molded shell, shadow line and luminous apron
 p.loft([rounded(x,y,z) for z,x,y in [(0,.37,.48),(.012,.39,.5),(.034,.39,.5),(.046,.38,.49),(.068,.325,.426),(.098,.274,.37),(.126,.258,.35),(.19,.255,.311),(.28,.255,.274),(.37,.255,.26),(.45,.255,.26),(.54,.255,.278),(.63,.255,.31),(.71,.255,.372),(.76,.264,.428),(.772,.275,.44)]],red)
 for z,h,x,y,c in [(.76,.021,.45,.68,'!08e9ff'),(.781,.119,.455,.685,white),(.9,.01,.457,.687,black),(.91,.006,.453,.683,white)]:
  p.loft([rounded(x,y,t,.014) for t in (z,z+h)],c,False)
 # Suspended clock
 B(0,0,1.291,.158,.158,.114,black)
 B(0,0,1.231,.146,.146,.009,black)
 R((0,0,1.343),(0,0,1.39),.018,black)
 R((0,0,1.219),(0,0,1.23),.013,'!12bbff')
 for s in (-1,1):
  def banner(x,y,t,b,q):
   photo([(-s*x,s*y,t),(-s*x,-s*y,t),(-s*x,-s*y,b),(-s*x,s*y,b)],q)
  banner(.456,.666,.894,.789,[(521,691),(1357,502),(1353,563),(524,757)])
  B(-s*.26,0,.429,.015,.303,.646,black)
  banner(.268,.147,.749,.111,[(825,710),(998,668),(999,1080),(832,1139)])
  banner(.08,.057,1.338,1.245,[(754,164),(812,157),(812,216),(756,224)])
  photo([(s*x,s*.08,z) for x,z in [(.063,1.336),(-.063,1.336),(-.063,1.246),(.063,1.246)]],[(670,157),(724,172),(724,220),(670,208)])
  # The round end badge and speaker follow the curved end panel.
  R((0,s*.256,.333),(0,s*.31,.333),.144,black,48)
  for i in range(48):
   k=len(p.v);coords=[]
   for u,v in [(0,0)]+[(cos(j*pi/24),sin(j*pi/24)) for j in (i,i+1)]:
    p.v.append((-s*.142*u,s*.311,.333+.142*v))
    coords.append((616+93*u,1021+43*u-119*v))
   atlas[len(p.f)]=(0,coords);p.face([k,k+1,k+2],white)
  B(0,s*.307,.604,.19,.07,.117,black)
  for i in range(9):B(0,s*.343,.556+i*.012,.176,.003,.003,'#363139')
  for i in range(-2,3):
   def shaft(a,b,r,c):R((i*.151,s*a,.84),(i*.151,s*b,.84),r,c,16)
   shaft(.682,.706,.036,black);shaft(.706,.831,.011,chrome)
   shaft(.822,.835,.032,black);shaft(.835,.964,.019,black);shaft(.958,.968,.022,black)
  R((-.393*s,.685*s,.839),(-.393*s,.696*s,.839),.019,red)
  # Goal nets and board graphics
  for x in (-.091,.091):
   R((x,s*.49,.917),(x,s*.49,1.011),.0035,red)
   R((x,s*.49,1.011),(x,s*.552,.917),.002,steel)
  R((-.091,s*.49,1.011),(.091,s*.49,1.011),.0035,red)
  for i in range(13):
   x=(i-6)*.015
   R((x,s*.49,1.011),(x,s*.552,.917),.0008,steel,5)
  for i in range(7):
   y=s*(.49+i*.009);z=1.011-i*.0136
   R((-.09,y,z),(.09,y,z),.0008,steel,5)
  B(0,s*.491,.9165,.68,.006,.001,red)
  B(0,s*.215,.9165,.714,.014,.001,blue)
  B(s*.367,0,.942,.01,1.04,.052,white)
  B(s*.36,0,.922,.004,1.04,.009,'#efa908')
  for i in range(-3,4):
   photo([(s*.361,s*(i*.142+y),z) for y,z in [(.057,.965),(-.057,.965),(-.057,.93),(.057,.93)]],[(782,579),(852,563),(852,587),(782,603)] if i%2 else [(648,599),(695,588),(695,615),(648,626)])
   photo([(s*.373,-s*(i*.142+y),z) for y,z in [(.057,.965),(-.057,.965),(-.057,.93),(.057,.93)]],[(782,579),(852,563),(852,587),(782,603)] if i%2 else [(648,599),(695,588),(695,615),(648,626)])
  for x in (-.34,.34):
   for i in range(-2,3):R((x,i*.29,.916),(x,i*.29,.92),.006,chrome)
 B(0,0,.917,.725,.011,.001,red)
 photo([(.07,.089,.918),(.07,-.089,.918),(-.07,-.089,.918),(-.07,.089,.918)],[(652,473),(765,450),(810,493),(696,518)])
 for x in (-.19,.19):
  for y in (-.356,.356):
   R((x,y,.916),(x,y,.918),.009,red)
   for i in range(36):
    t=pi*i/18
    B(x+.082*cos(t),y+.082*sin(t),.917,.003,.015,.001,red,(0,0,t))
 # Miniature teams, each on its own sliding track
 R((-.052,.154,.917),(-.052,.154,.927),.015,black,18)
 for s in (-1,1):
  shirt=white if s==1 else red;stripe=blue if s==1 else white
  for j,(x,y,a,b) in enumerate([(0,.475,.475,.475),(-.19,.235,.14,.461),(.128,.33,.13,.46),(.288,-.14,-.46,.12),(-.099,-.117,-.31,.13),(-.264,-.387,-.48,.1)]):
   def pt(u,v,h):return (s*(x+u),s*(y+v),.919+h)
   if j:B(x*s,(a+b)*s/2,.9185,.006,b-a,.001,'#535461')
   else:B(0,s*y,.9185,.132,.006,.001,'#535461')
   for k in (-1,1):
    xx=.021*k
    B(*pt(xx,.013*k,.006),.012,.032,.012,black)
    R(pt(xx,.013*k,.011),pt(.016*k,-.01,.036),.008,shirt,7)
    R(pt(.016*k,-.01,.036),pt(.009*k,0,.062),.011,red,7)
    R(pt(.021*k,-.007,.09),pt(.032*k,-.018,.071),.009,shirt,7)
    R(pt(.032*k,-.018,.071),pt(.021*k,-.04,.065-.01*k),.008,red,7)
    R(pt(.021*k,-.04,.061-.01*k),pt(.021*k,-.04,.072-.01*k),.009,black,7)
   R(pt(0,0,.05),pt(0,-.004,.064),.018,red)
   R(pt(0,-.004,.064),pt(0,-.013,.097),.018,shirt,10,1.29)
   R(pt(0,-.005,.068),pt(0,-.006,.073),.02,stripe)
   R(pt(0,-.016,.096),pt(0,-.016,.115),.012,'#d29573')
   R(pt(0,-.016,.11),pt(0,-.016,.12),.014,shirt,10,.82)
   R(pt(-.026,-.04,.079),pt(.072,-.04,.005),.0026,chrome,6)
   B(*pt(.072,-.053,.005),.005,.029,.01,black)
 o=p.mesh('Miracle on Ice','Arcade',(0,0,0),0,0);o.parent=parent
 me=o.data;slot=len(me.materials);uv=me.uv_layers.new()
 for file in pics:
  mat=bpy.data.materials.new(file);mat.use_nodes=True;nodes=mat.node_tree.nodes
  tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(root.parent/'images'/file))
  bs=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
  mat.node_tree.links.new(tex.outputs[0],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.36
  me.materials.append(mat)
 for idx,(source,coords) in atlas.items():
  width,height=1500,1500
  face=me.polygons[idx];face.material_index=slot+source
  for li,(u,v) in zip(face.loop_indices,coords):uv.data[li].uv=(u/width,1-v/height)
 me.update()
 # Open-bottom acrylic dome
 p=Prop()
 def curve(v):return (1 if v>=0 else -1)*abs(v)**.43
 def ring(t):
  return [(.43*cos(t)**.86*curve(cos(i*pi/48)),.655*cos(t)**.86*curve(sin(i*pi/48)),.918+.471*sin(t)) for i in range(96)]
 p.loft([ring(i*pi/64) for i in range(32)]+[ring(1.569)],white)
 for attr in (p.f,p.indices,p.smooth):del attr[-2]
 o=p.mesh('Miracle acrylic','Arcade',(0,0,0),0,0);o.parent=parent
 glass=bpy.data.materials.new('Clear hockey dome');glass.use_nodes=True
 o.data.materials[0]=glass;o.visible_shadow=False
 tree=glass.node_tree;output=next(n for n in tree.nodes if n.type=='OUTPUT_MATERIAL')
 mix=tree.nodes.new('ShaderNodeMixShader');mix.inputs[0].default_value=.055
 for i,kind in enumerate(['ShaderNodeBsdfTransparent','ShaderNodeBsdfGlass']):
  n=tree.nodes.new(kind);tree.links.new(n.outputs[0],mix.inputs[i+1])
 rim=tree.nodes.new('ShaderNodeFresnel');rim.inputs[0].default_value=1.34
 shade=tree.nodes.new('ShaderNodeEmission');shade.inputs[0].default_value=(.22,.28,.39,1);shade.inputs[1].default_value=.6
 gloss=tree.nodes.new('ShaderNodeMixShader')
 for i,n in enumerate([rim,mix,shade]):tree.links.new(n.outputs[0],gloss.inputs[i])
 tree.links.new(gloss.outputs[0],output.inputs[0])
 ca=bpy.data.cameras.new('Hockey close-up');ca.lens=26
 cam=link(bpy.data.objects.new('Hockey close-up',ca),'Cameras');cam.location=(22.12,-17.78,1.60)
 aim(cam,(24.25,-19,.659))
 lamp('Hockey fill','area',(22.9,-18.7,2.45),'#fff6f2',48,1.05,(24.25,-19,.9))
bubble_hockey()
