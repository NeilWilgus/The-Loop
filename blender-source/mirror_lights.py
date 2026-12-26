import bpy,math
sc=bpy.context.scene
assert not bpy.data.node_groups.get('Loop | mirror reflections')
g=bpy.data.node_groups.new('Loop | mirror reflections','ShaderNodeTree')
g.interface.new_socket(name='Light',in_out='OUTPUT',socket_type='NodeSocketColor')
exec((root/'mirror_branch.py').read_text('utf8'))
colors=[mirror_branch(i) for i in range(2)]
out=g.nodes.new('NodeGroupOutput');out.location=(535,0)
put(out.inputs[0],vec('add',*colors,305,0))
exec((root/'center_ball.py').read_text('utf8'))
for m in bpy.data.materials:
 if not m.use_nodes:continue
 bs=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
 if not bs:continue
 if m.name.endswith(' mirror') or m.name.startswith('#d4eaff'):
  bs.inputs['Emission Color'].default_value=(*bs.inputs['Base Color'].default_value[:3],1)
  bs.inputs['Emission Strength'].default_value=14 if 'glow' in m.name else 1.15
  continue
 if m.name.endswith((' glow',' emblem')):continue
 tree=m.node_tree
 light=tree.nodes.new('ShaderNodeGroup');light.node_tree=g;light.location=(-740,-770)
 emission=bs.inputs['Emission Color'];power=bs.inputs['Emission Strength']
 if emission.is_linked:
  mix=tree.nodes.new('ShaderNodeVectorMath');mix.location=(-430,-760);op(mix,'scale')
  tree.links.new(emission.links[0].from_socket,mix.inputs[0]);mix.inputs['Scale'].default_value=power.default_value
  plus=tree.nodes.new('ShaderNodeVectorMath');plus.location=(-230,-730);op(plus,'add')
  tree.links.new(light.outputs[0],plus.inputs[0]);tree.links.new(mix.outputs[0],plus.inputs[1]);light=plus
 tree.links.new(light.outputs[0],emission);power.default_value=1
sc.frame_end=1440
sc.frame_set(1)

