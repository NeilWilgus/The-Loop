import math,re
mel=u.MaterialEditingLibrary
folder='/Game/Loop/Materials'
masters={}
def master(kind):
 if kind in masters:return masters[kind]
 name='M_Rink_'+kind
 m=get(folder+'/'+name)
 if not m:
  m=tools.create_asset(name,folder,u.Material,u.MaterialFactoryNew())
  m.set_editor_property('two_sided',True)
  if kind=='Glass':m.set_editor_property('blend_mode',u.BlendMode.BLEND_TRANSLUCENT)
  if kind=='Logo':m.set_editor_property('blend_mode',u.BlendMode.BLEND_MASKED)
  def node(cls,x,y,**props):
   n=mel.create_material_expression(m,cls,x,y)
   for k,v in props.items():n.set_editor_property(k,v)
   return n
  def connect(n,prop,pin=''):
   assert mel.connect_material_property(n,pin,getattr(u.MaterialProperty,'MP_'+prop)),prop
  def scalar(key,val,y):
   return node(u.MaterialExpressionScalarParameter,-530,y,parameter_name=key,default_value=val)
  if kind in ('Print','Logo','Display','Wear'):
   base=node(u.MaterialExpressionTextureSampleParameter2D,-880,-240,parameter_name='Art',texture=get('/Game/Loop/Textures/T_Loop_000'))
   if kind=='Wear':
    tint=node(u.MaterialExpressionVectorParameter,-880,-500,parameter_name='Tint',default_value=u.LinearColor(.15,.18,.2,1))
    blend=node(u.MaterialExpressionLinearInterpolate,-420,-280)
    for src_node,pin in [(tint,'A'),(base,'B'),(scalar('Wear',.25,-50),'Alpha')]:
     assert mel.connect_material_expressions(src_node,'',blend,pin)
    base=blend
   if kind=='Logo':connect(base,'OPACITY_MASK','R');m.set_editor_property('opacity_mask_clip_value',.035)
  else:
   base=node(u.MaterialExpressionVectorParameter,-880,-240,parameter_name='Tint',default_value=u.LinearColor(.6,.6,.6,1))
  if kind=='Display':m.set_editor_property('shading_model',u.MaterialShadingModel.MSM_UNLIT)
  elif kind=='Glass':connect(scalar('Opacity',.14,320),'OPACITY')
  else:
   connect(base,'BASE_COLOR')
   connect(scalar('Metal',0,310),'METALLIC')
   connect(scalar('Rough',.55,480),'ROUGHNESS')
  power=scalar('Glow',.065,100)
  mult=node(u.MaterialExpressionMultiply,-260,0)
  assert mel.connect_material_expressions(base,'',mult,'A')
  assert mel.connect_material_expressions(power,'',mult,'B')
  connect(mult,'EMISSIVE_COLOR')
  mel.layout_material_expressions(m)
  mel.recompile_material(m)
  assert lib.save_loaded_asset(m,False)
 masters[kind]=m
 return m
instances={}
def finish(key):
 v=d['materials'][key]
 kind='Glass' if v['alpha']<1 else 'Logo' if v['mask'] else 'Print' if v['tex'] else 'Solid'
 if key.startswith('M_Cab_Ink') and v['glow']>=.8:kind='Display'
 if 'wear' in v:kind='Wear'
 sig=str({k:x for k,x in v.items() if k!='name'})
 if sig in instances:return instances[sig]
 n='MI_'+key[2:]+'_'+re.sub('[^a-zA-Z0-9]+','_',v['name'])[:35]
 if kind=='Wear':n+='_Worn'
 m=get(folder+'/'+n)
 if not m:
  parent=master(kind)
  m=tools.create_asset(n,folder,u.MaterialInstanceConstant,u.MaterialInstanceConstantFactoryNew())
  mel.set_material_instance_parent(m,parent)
  if v['tex']:
   tex=get('/Game/Loop/Textures/'+Path(v['tex']).stem)
   assert tex,v
   mel.set_material_instance_texture_parameter_value(m,'Art',tex)
   if kind=='Wear':
    mel.set_material_instance_vector_parameter_value(m,'Tint',u.LinearColor(*v['color'],1))
    mel.set_material_instance_scalar_parameter_value(m,'Wear',v['wear'])
  else:mel.set_material_instance_vector_parameter_value(m,'Tint',u.LinearColor(*v['color'],1))
  for k,p in [('Glow','glow'),('Metal','metal'),('Rough','rough'),('Opacity','alpha')]:
   if k=='Glow' or (kind!='Display' and (k=='Opacity')==(kind=='Glass')):mel.set_material_instance_scalar_parameter_value(m,k,v[p])
  mel.update_material_instance(m)
  assert lib.save_loaded_asset(m,False)
 instances[sig]=m
 return m

