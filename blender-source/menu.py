# The menu is anchored to full wall 13 above the pizza ovens.
def menu_lightbox():
 a=-math.atan2(4.75,5.75)
 def loc(x,y,z):return (12.78+x*cos(a)-y*sin(a),-(5+3.53*4.75/5.75)+x*sin(a)+y*cos(a),2.73+z)
 p=Prop();B=p.box
 trim='#271817'
 B(0,-.153,0,3.16,.154,1.22,'#160e0e')
 for s in (-1,1):
  B(0,-.228,s*.582,3.16,.043,.056,trim)
  B(0,-.242,s*.609,3.17,.02,.012,chrome)
  B(s*1.548,-.229,0,.064,.044,1.114,trim)
  for j in (-1,1):p.rod((s*1.547,-.248,j*.57),(s*1.547,-.255,j*.57),.009,chrome)
 B(-.412,-.235,0,.018,.016,1.112,'#ce9f39')
 p.mesh('Menu lightbox','Snack bar',loc(0,0,0),a,.004)
 # Map each translucent panel independently to remove the camera perspective.
 p=Prop();coords=[]
 def pane(l,r,b,t,quad):
  A,D,C,E=[Vector(q) for q in quad]
  m=D-C;n=E-C;g,h=Matrix(((m.x,n.x),(m.y,n.y))).inverted()@(A-D+C-E)
  for j in range(9):
   v=j/8
   for i in range(13):
    u=i/12;k=len(p.v)
    q=(A+u*((1+g)*D-A)+v*((1+h)*E-A))/(1+g*u+h*v)
    coords.append((q.x/1280,1-q.y/636))
    p.v.append((l+u*(r-l),-.232,t-v*(t-b)))
    if i and j:p.face([k-13,k-14,k-1,k],cream)
 pane(-1.52,-.412,-.557,.557,[(55,94),(477,96),(471,534),(47,528)])
 pane(-.412,1.52,-.557,.557,[(490,94),(1235,103),(1231,539),(487,536)])
 o=p.mesh('Backlit Coke menu','Snack bar',loc(0,0,0),a,0)
 uv=o.data.uv_layers.new()
 for loop in o.data.loops:uv.data[loop.index].uv=coords[loop.vertex_index]
 m=bpy.data.materials.new('Illuminated menu transparency');m.use_nodes=True
 nodes=m.node_tree.nodes;bs=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
 tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(root.parent/'images'/'Coke menu reference.jpg'))
 assert tuple(tex.image.size)==(1280,636)
 m.node_tree.links.new(tex.outputs[0],bs.inputs['Emission Color'])
 bs.inputs['Emission Strength'].default_value=1.65
 bs.inputs['Base Color'].default_value=(.005,.005,.005,1)
 o.data.materials[0]=m
 # Use the red script panel from the same transparency on the dispenser.
 p=Prop();coords=[]
 pane(-.426,.426,-.112,.112,[(52,422),(469,429),(468,531),(51,523)])
 fountain=bpy.data.objects['Coke fountain']
 o=p.mesh('Coke marquee','Snack bar',(0,-.082,1.765),0,0)
 o.parent=fountain
 uv=o.data.uv_layers.new()
 for loop in o.data.loops:uv.data[loop.index].uv=coords[loop.vertex_index]
 o.data.materials[0]=m
 # Rounded enamel plate. Sample only the sign face, excluding the post and trees.
 p=Prop()
 rim=[]
 for i,(sx,sz) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
  for j in range(7):
   t=(i+j/6)*pi/2
   rim.append((sx*.347+.033*cos(t),sz*.49+.033*sin(t)))
 p.loft([[(x,y,z) for x,z in rim] for y in (-.089,-.108)],chrome,False)
 n=len(rim)
 p.f.pop();p.indices.pop();p.smooth.pop()
 p.v.append((0,-.108,0))
 for k in range(n):p.face([2*n,n+k,n+(k+1)%n],cream)
 o=p.mesh('Slush Puppie sign','Snack bar',loc(2.16,0,0),a,0)
 uv=o.data.uv_layers.new()
 for loop in o.data.loops:
  x,_,z=p.v[loop.vertex_index]
  v=.5-z/1.046
  uv.data[loop.index].uv=((100+(x/.38)*(82+5*v))/200,1-(30+233*v)/300)
 m=bpy.data.materials.new('Slush Puppie enamel');m.use_nodes=True
 nodes=m.node_tree.nodes;bs=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
 tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(root.parent/'images'/'Slush Puppie sign.jpg'))
 m.node_tree.links.new(tex.outputs[0],bs.inputs['Base Color'])
 bs.inputs['Roughness'].default_value=.38
 o.data.materials[1]=m
 ca=bpy.data.cameras.new('Concession menu');ca.lens=28
 cam=link(bpy.data.objects.new('Concession menu',ca),'Cameras');cam.location=loc(0,-4.65,-1.11)
 aim(cam,loc(.48,-.4,-.61))
menu_lightbox()
