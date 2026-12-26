# Floor of the 7 x 16 m entry wing. Edge joints land under the perimeter walls.
def entry_floor():
 base=Prop()
 base.box(0,0,.001,7,16,.002,'#94826c')
 base.mesh('Entrance grout','Floor',(28.5,-8,0),0,0)
 p=Prop()
 shades=['#d9c4a3','#d7c09f','#ddc9ab','#d8c2a1','#dfc8a8']
 dx,dy=7/23,16/53
 for i in range(23):
  for j in range(53):
   p.box((i-11)*dx,(j-26)*dy,.003,dx-.004,dy-.004,.003,rng.choice(shades))
 obj=p.mesh('Entrance beige ceramic','Floor',(28.5,-8,0),0,.00085)
 for m in obj.data.materials:
  bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
  bs.inputs['Roughness'].default_value=.32
  ns=m.node_tree.nodes;noise=ns.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=170
  bump=ns.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.0007;bump.inputs['Strength'].default_value=.12
  m.node_tree.links.new(noise.outputs[0],bump.inputs['Height']);m.node_tree.links.new(bump.outputs[0],bs.inputs['Normal'])
 ca=bpy.data.cameras.new('Entry floor');ca.lens=21
 o=link(bpy.data.objects.new('Entry floor',ca),'Cameras');o.location=(29.42,-14.7,1.59);aim(o,(26.6,-10.34,.65))
entry_floor()
