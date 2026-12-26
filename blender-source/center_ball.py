# Derive the third fixture from the original pair, including its tile materials.
left,right=[bpy.data.objects['Faceted mirror '+str(i)] for i in (1,2)]
ball=left.copy()
ball.animation_data_clear()
ball.data=left.data.copy()
ball.name='Faceted mirror 3'
ball.location=(left.location+right.location)*.5
for v in ball.data.vertices:v.co*=1.3
ball.data.update()
left.users_collection[0].objects.link(ball)
# Attach the new reflection field to the same output as the two existing fields.
output=next(n for n in g.nodes if n.type=='GROUP_OUTPUT')
pair=output.inputs[0].links[0].from_socket
output.location=(940,0)
put(output.inputs[0],vec('add',pair,mirror_branch(2),655,-180))
import bmesh
top=3.6576
neck=ball.location.z+.31*1.3
for name,z,w,h,finish in [('Center canopy',top-.042,.24,.084,'#23202c lit'),('Center hanger',(top+neck)/2,.021,top-neck,'#262633 lit')]:
 mesh=bpy.data.meshes.new(name)
 bm=bmesh.new()
 bmesh.ops.create_cube(bm,size=1)
 bm.to_mesh(mesh);bm.free()
 mesh.materials.append(bpy.data.materials[finish])
 fixture=bpy.data.objects.new(name,mesh)
 fixture.location=(*ball.location.xy,z)
 fixture.scale=(w,w,h)
 left.users_collection[0].objects.link(fixture)
