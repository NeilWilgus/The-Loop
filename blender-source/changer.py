# Brown floor-standing changer. Project each photographed panel separately
# so that neither the wall behind it nor the perspective gets baked into the mesh.
def add_changer():
 parent=link(bpy.data.objects.new('Dollar changer',None),'Arcade')
 parent.location=(24.42,-23.32,0);parent.rotation_euler.z=-pi/2
 parent.empty_display_size=.12
 p=Prop();B=p.box;R=p.rod
 brown='#573a2a';dark='#231b1a';black='#0a0909';silver='#bcbec1';brushed='#a8afb6'
 pics=['Change machine reference.png','Change machine front.png']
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
 def panel(left,right,top,bottom,y,quad,source=0,div=5):
  photo([(left,y,top),(right,y,top),(right,y,bottom),(left,y,bottom)],quad,source,div)
 def solid_side(x):
  profile=[(.335,.047),(-.248,.047),(-.391,.688),(-.391,1.563),(.335,1.563)]
  p.loft([[(xx,y,z) for y,z in profile] for xx in (x-.012,x+.012)],dark,False)
 B(0,.036,.039,.816,.544,.078,black)
 B(0,.047,.362,.848,.568,.614,dark)
 B(0,.055,1.207,.842,.554,.714,brown)
 B(0,.021,.756,.836,.492,.161,dark)
 for side in (-1,1):
  solid_side(side*.429)
  B(.427*side,-.394,1.127,.027,.017,.874,silver)
  B(.425*side,-.309,.787,.009,.165,.128,steel)
  # Photographic brown enamel side panels.
  x=side*.442
  photo([(x,.33,1.559),(x,-.389,1.559),(x,-.389,.696),(x,.33,.696)],[(72,267),(202,313),(239,866),(73,667)])
  photo([(x,.33,.682),(x,-.387,.682),(x,-.246,.062),(x,.33,.062)],[(74,698),(228,899),(199,1252),(84,1067)])
 # Inset bronze service panel and original silk-screened branding.
 face=[(241,314),(750,301),(719,661),(263,749)]
 panel(-.418,.418,1.554,.852,-.223,face,div=16)
 B(0,-.302,1.557,.854,.175,.017,brown)
 B(0,-.021,1.567,.877,.719,.012,'#442f23')
 photo([(-.435,.33,1.574),(.435,.33,1.574),(.435,-.378,1.574),(-.435,-.378,1.574)],[(99,266),(658,263),(754,291),(237,305)])
 # Raised bill acceptor. Derive its edges from the front panel's inverse projection.
 inv=projection(face).inverted()
 def position(u,v):
  s,t=xy(inv,u,v)
  return -.418+.836*s,1.554-.702*t
 left,top=position(557,355);right,bottom=position(738,456)
 right=min(.413,right);cx=(left+right)/2;cz=(top+bottom)/2
 B(cx,-.259,cz,right-left,.073,top-bottom,black)
 B(cx,-.302,cz,right-left-.014,.024,top-bottom-.009,brushed)
 panel(left+.009,right-.009,top-.006,bottom+.006,-.315,[(575,360),(755,352),(752,453),(578,470)])
 # Recessed mechanism, slot, return plunger and polished surround.
 w=right-left
 for xx in (left+.011,left+.35*w,right-.01):B(xx,-.321,cz,.009,.017,top-bottom-.014,silver)
 for zz in (top-.011,bottom+.01):B(cx,-.323,zz,w-.015,.02,.009,silver)
 B(left+.672*w,-.319,cz+.008,.067,.012,.008,black)
 B(left+.672*w,-.324,cz+.014,.071,.015,.003,silver)
 B(left+.172*w,-.318,cz+.042,.007,.01,.031,black)
 xk,zk=position(505,668)
 B(xk,-.232,zk,.12,.026,.054,brown)
 panel(xk-.054,xk+.054,zk+.022,zk-.023,-.246,[(475,660),(534,650),(534,675),(475,687)],0,2)
 for dx in (-.031,0,.032):R((xk+dx,-.245,zk),(xk+dx,-.251,zk),.009,steel,14)
 # Brushed steel ledge, two payout apertures, rolled front lip.
 B(0,-.303,.725,.837,.18,.04,brushed)
 B(0,-.395,.727,.839,.014,.041,silver)
 panel(-.414,.414,.746,.711,-.403,[(50,293),(328,294),(327,310),(50,307)],1)
 panel(-.415,.415,.851,.746,-.226,[(56,265),(321,265),(324,276),(54,276)],1)
 photo([(-.412,-.227,.746),(.412,-.227,.746),(.412,-.391,.746),(-.412,-.391,.746)],[(59,270),(318,269),(327,291),(51,290)],1)
 B(.135,-.243,.791,.071,.032,.076,steel)
 B(.135,-.261,.784,.058,.009,.049,black)
 for side in (-1,1):B(-.164+side*.068,-.272,.78,.005,.093,.066,steel)
 B(-.164,-.239,.776,.13,.022,.052,black)
 # Lower woodgrain door leans inward at the kick plate.
 B(0,-.393,.69,.863,.021,.026,dark)
 photo([(-.416,-.393,.678),(.416,-.393,.678),(.416,-.252,.068),(-.416,-.252,.068)],[(270,908),(755,784),(662,1107),(241,1265)],div=16)
 B(.337,-.337,.357,.091,.048,.038,steel)
 B(.337,-.363,.357,.078,.006,.027,silver)
 R((.337,-.367,.357),(.337,-.372,.357),.008,black,14)
 o=p.mesh('Quarter dispenser','Arcade',(0,0,0),0,0);o.parent=parent
 me=o.data;slot=len(me.materials);uv=me.uv_layers.new()
 for file in pics:
  mat=bpy.data.materials.new(file);mat.use_nodes=True;nodes=mat.node_tree.nodes
  tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(root.parent/'images'/file))
  bs=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
  mat.node_tree.links.new(tex.outputs[0],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.36
  me.materials.append(mat)
 for idx,(source,coords) in atlas.items():
  width,height=[(960,1280),(384,512)][source]
  face=me.polygons[idx];face.material_index=slot+source
  for li,(u,v) in zip(face.loop_indices,coords):uv.data[li].uv=(u/width,1-v/height)
 me.update()
 c=bpy.data.objects['Cabinets'];c.location=(20.38,-21.18,1.54);c.data.lens=17
 aim(c,(24.25,-21.18,1.04))
 ca=bpy.data.cameras.new('Change machine');ca.lens=27
 cam=link(bpy.data.objects.new('Change machine',ca),'Cameras');cam.location=(21.74,-22.56,1.61)
 aim(cam,(24.22,-23.32,.83))
 lamp('Changer fill','area',(22.6,-23.08,2.46),'#ffedd7',44,1.1,(24.12,-23.32,.98))
add_changer()
