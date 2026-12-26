def node(typ,x,y):
 n=g.nodes.new('ShaderNode'+typ);n.location=(x,y);return n
def put(pin,val):
 if isinstance(val,bpy.types.NodeSocket):g.links.new(val,pin)
 else:pin.default_value=val
def op(n,s):
 n.operation=next(i.identifier for i in n.bl_rna.properties['operation'].enum_items if i.identifier.lower()==s)
def calc(typ,a,b,x,y):
 n=node('Math',x,y);op(n,typ);put(n.inputs[0],a);put(n.inputs[1],b);return n.outputs[0]
def vec(typ,a,b,x,y):
 n=node('VectorMath',x,y);op(n,typ);put(n.inputs[0],a)
 if b is not None:put(n.inputs[1],b)
 return n.outputs[1 if typ=='length' else 0]
def fade(src,lo,hi,x,y):
 n=node('MapRange',x,y);n.clamp=True
 for k,v in enumerate([src,lo,hi,1.,0.]):put(n.inputs[k],v)
 return n.outputs[0]
def mirror_branch(i):
 ball=bpy.data.objects['Faceted mirror '+str(i+1)]
 ball.driver_add('rotation_euler',2).driver.expression='frame * '+str((.106 if i==0 else -.106)/sc.render.fps)
 y=450-i*760
 tex=node('TexCoord',-1350,y);tex.object=ball
 delta=tex.outputs['Object']
 direction=vec('normalize',delta,None,-1110,y)
 distance=vec('length',delta,None,-1110,y-230)
 vor=node('TexVoronoi',-875,y);put(vor.inputs['Vector'],direction);vor.inputs['Scale'].default_value=7.6;vor.inputs['Randomness'].default_value=.77
 spot=fade(vor.outputs['Distance'],.05,.148,-610,y)
 reach=fade(distance,4.,13.2,-850,y-440)
 mask=calc('multiply',spot,reach,-370,y)
 near=fade(distance,2.5,.58,-600,y-330)
 power=calc('multiply',mask,near,-180,y)
 col=node('MixRGB',-150,y-240)
 put(col.inputs[0],vor.outputs['Color']);put(col.inputs[1],(.96,1.36,2.8,1));put(col.inputs[2],(2.8,1.38,1.79,1))
 return vec('multiply',col.outputs[0],power,65,y)
