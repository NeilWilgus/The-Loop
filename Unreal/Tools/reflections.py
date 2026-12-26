import unreal as u
from pathlib import Path
root=Path(u.Paths.convert_relative_path_to_full(u.Paths.project_dir()))
tools=u.AssetToolsHelpers.get_asset_tools()
lib=u.EditorAssetLibrary
dest='/Game/Loop/UI'
if not lib.does_asset_exist(dest+'/PA_Rink'):
 a=tools.create_asset('PA_Rink',dest,u.SoundAttenuation,u.SoundAttenuationFactory())
 st=a.get_editor_property('attenuation')
 st.set_editor_property('attenuate',False)
 st.set_editor_property('spatialize',True)
 a.set_editor_property('attenuation',st)
 lib.save_loaded_asset(a,False)
mel=u.MaterialEditingLibrary
name='M_RinkReflections'
m=lib.load_asset(dest+'/'+name) if lib.does_asset_exist(dest+'/'+name) else tools.create_asset(name,dest,u.Material,u.MaterialFactoryNew())
mel.delete_all_material_expressions(m)
m.set_editor_property('two_sided',True)
def node(cls,x,y,**props):
 n=mel.create_material_expression(m,cls,x,y)
 for k,v in props.items():n.set_editor_property(k,v)
 return n
params={'PositionCm':node(u.MaterialExpressionWorldPosition,-600,0),'SpinAngle':node(u.MaterialExpressionScalarParameter,-600,200,parameter_name='SpinAngle',default_value=0.),'Night':node(u.MaterialExpressionScalarParameter,-600,400,parameter_name='Night',default_value=0.)}
pins=[]
for key in params:
 pin=u.CustomInput();pin.set_editor_property('input_name',key);pins.append(pin)
code="""
float3 p=PositionCm*.01;
float cy=p.y<41.8125?36.5:(p.y>52.4375?57.75:47.125);
float3 d=p-float3(10.125,cy,2.95);
float range=length(d);
float2 a=float2((atan2(d.x,d.y)+SpinAngle)*5.09296,atan2(d.z,length(d.xy))*6.2);
float2 cell=floor(a);
float h=frac(sin(dot(cell,float2(127.1,311.7)))*43758.);
float2 delta=frac(a)-.5+.4*(float2(h,frac(h*18.))-.5);
float spot=1.-smoothstep(.035,.14,length(delta));
return .065+lerp(float3(.38,.52,1.),float3(1.,.46,.62),h)*spot*step(.52,h)*smoothstep(1.,3.,range)*(1.-smoothstep(5.,14.,range))*(.68+Night*5.);
"""
fx=node(u.MaterialExpressionCustom,-220,0,inputs=pins,code=code,output_type=u.CustomMaterialOutputType.CMOT_FLOAT3)
for k,n in params.items():assert mel.connect_material_expressions(n,'',fx,k)
tex=node(u.MaterialExpressionTextureSampleParameter2D,-900,-300,parameter_name='Art',texture=lib.load_asset('/Game/Loop/Textures/T_Loop_003'))
tint=node(u.MaterialExpressionVectorParameter,-800,-120,parameter_name='Tint',default_value=u.LinearColor(1,.974,.932,1))
select=node(u.MaterialExpressionScalarParameter,-800,-30,parameter_name='UseArt',default_value=0.)
base=node(u.MaterialExpressionLinearInterpolate,-330,-320)
for n,k in [(tex,'B'),(tint,'A'),(select,'Alpha')]:assert mel.connect_material_expressions(n,'',base,k)
rough=node(u.MaterialExpressionScalarParameter,-400,520,parameter_name='Rough',default_value=.24)
for n,k in [(base,'BASE_COLOR'),(rough,'ROUGHNESS'),(fx,'EMISSIVE_COLOR')]:assert mel.connect_material_property(n,'',getattr(u.MaterialProperty,'MP_'+k))
mel.layout_material_expressions(m);mel.recompile_material(m)
assert lib.save_loaded_asset(m,False)
u.log('REFLECTIONS_OK')
