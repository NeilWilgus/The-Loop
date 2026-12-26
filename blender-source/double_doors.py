# Twin oak leaves. Blender +X points into the tiled exit lobby.
def entry_doors():
 oak='#99562d';edge='#623019';rail='#79431f'
 p=Prop();B=p.box
 for s in [-1,1]:
  B(0,s*1.231,1.066,.183,.052,2.132,edge)
  for side in [-1,1]:
   B(side*.096,s*1.261,1.074,.023,.114,2.148,rail)
   B(side*.104,0,2.17,.03,2.636,.114,rail)
 p.mesh('Oak portal','Door frame',(25,-10,0),0,.004)
 for s in [1,-1]:
  p=Prop();B=p.box
  width=1.19
  B(0,-s*width/2,1.073,.068,width,2.082,oak)
  # A plain flush slab with clearance underneath and concealed outer pivots.
  leaf=p.mesh('Oak leaf '+('north' if s>0 else 'south'),'Exit doors',(25,-10+1.196*s,0),0,.003)
  for frame,amount in [(1,0),(24,0),(52,1),(92,1),(136,0)]:
   leaf.rotation_euler.z=s*amount*math.radians(91)
   leaf.keyframe_insert(data_path='rotation_euler',index=2,frame=frame)
 for c in [oak,edge,rail]:
  m=finishmaterial(c);tree=m.node_tree
  bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
  bs.inputs['Roughness'].default_value=.37
  coord=tree.nodes.new('ShaderNodeTexCoord');stretch=tree.nodes.new('ShaderNodeVectorMath');stretch.operation='MULTIPLY'
  stretch.inputs[1].default_value=(18,49,3)
  noise=tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=2.3;noise.inputs['Detail'].default_value=3.8
  tree.links.new(coord.outputs['Object'],stretch.inputs[0]);tree.links.new(stretch.outputs[0],noise.inputs[0])
  ramp=tree.nodes.new('ShaderNodeValToRGB')
  for el,factor in zip(ramp.color_ramp.elements,[.48,1.5]):el.color=(*(v*factor for v in color(c)),1)
  tree.links.new(noise.outputs[0],ramp.inputs[0]);tree.links.new(ramp.outputs[0],bs.inputs['Base Color'])
 sc.frame_set(1)
 ca=bpy.data.cameras.new('Exit doors');ca.lens=29
 o=link(bpy.data.objects.new('Exit doors',ca),'Cameras');o.location=(28.68,-10.84,1.55);aim(o,(25,-10,1.04))
 lamp('Entry downlight','area',(26.3,-10,3.14),'#ffe0ba',38,1.6,(25,-10,1.18))
entry_doors()
