import bpy, math
def add_dj_glass():
 if 'DJ smoked glass' in bpy.context.scene.objects:return
 half=(math.hypot(5,2)-.76)/2
 mesh=bpy.data.meshes.new('DJ smoked glass')
 mesh.from_pydata([(-half,0,-.69),(half,0,-.69),(half,0,.69),(-half,0,.69)],[],[(0,1,2,3)])
 obj=bpy.data.objects.new(mesh.name,mesh)
 bpy.data.objects['Full wall 26'].users_collection[0].objects.link(obj)
 obj.location=(2.5,-26.25,1.875)
 obj.rotation_euler.z=math.atan2(2,5)
 mat=bpy.data.materials.new('Neutral smoke');mat.use_nodes=True
 mat.diffuse_color=(.0015,.0015,.0015,.36)
 bs=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 bs.inputs['Base Color'].default_value=(.0015,.0015,.0015,1)
 bs.inputs['Alpha'].default_value=.36
 bs.inputs['Roughness'].default_value=.16
 bs.inputs['Specular IOR Level'].default_value=.14
 mesh.materials.append(mat)
add_dj_glass()
