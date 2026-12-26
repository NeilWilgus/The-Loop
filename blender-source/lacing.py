# Shoe lacing follows the actual rings of each boot. No backing plane covers the vamp.
def thread_boot(p,rings,cord,count=11,rental=False):
 import bisect
 n=len(rings[0])
 def point(j,t):
  q=t*(.076 if not rental else .089)*n
  k=math.floor(q)
  return Vector(rings[j][k%n]).lerp(Vector(rings[j][(k+1)%n]),q-k)
 dist=[0.]
 for j in range(1,len(rings)):dist.append(dist[-1]+(point(j,0)-point(j-1,0)).length)
 def skin(q,t):
  s=.008+(dist[-1]-.017)*q/(count-1)
  j=max(0,min(len(dist)-2,bisect.bisect_right(dist,s)-1))
  f=(s-dist[j])/(dist[j+1]-dist[j])
  return point(j,t).lerp(point(j+1,t),f)
 def frame(q,t):
  across=skin(q,t+.025)-skin(q,t-.025)
  along=skin(q+.04,t)-skin(q-.04,t)
  normal=across.cross(along).normalized()
  return normal,along.normalized()
 def cordmesh(pts,axes,w,h):
  bands=[]
  for i,(v,width) in enumerate(zip(pts,axes)):
   tang=(pts[min(len(pts)-1,i+1)]-pts[max(0,i-1)]).normalized()
   up=tang.cross(width).normalized()
   axis=up.cross(tang)
   bands.append([v+axis*(w*a)+up*(h*b) for a,b in [(1,0),(.78,.85),(0,1),(-.78,.85),(-1,0),(-.78,-.85),(0,-1),(.78,-.85)]])
  p.loft(bands,cord)
 def crossing(k,side,initial=False):
  pts=[];axes=[]
  for i in range(11):
   f=i/10;t=side*(2*f-1)
   q=k if initial else k-1+f
   # Each strand rolls down into the eyelet. Raise just the overpass.
   q+=.063*sin(pi*f)*(1 if (k+side)%3 else -1)
   normal,along=frame(q,t)
   height=.0016+.0011*(1-abs(t)**4)
   if not initial and side==1:height+=.0028*max(0,1-t*t)**3
   pts.append(skin(q,t)+height*normal)
   axes.append(along)
  cordmesh(pts,axes,.0019 if rental else .0029,.00155 if rental else .00103)
 for j in range(count):
  for side in (-1,1):
   pt=skin(j,side);normal,_=frame(j,side)
   p.rod(pt-normal*.001,pt+normal*.0007,.005,'#2c2524' if rental else '#514949',12)
   p.rod(pt+normal*.0007,pt+normal*.0012,.0043,'#63605a' if rental else '#bcbec1',12)
   p.rod(pt+normal*.0012,pt+normal*.0014,.0032,'#16131a',10)
   if j:crossing(j,side)
 crossing(0,1,True)
 # A tucked knot and slack loops. The rentals have longer, rounder cotton ties.
 tip=count-1
 normal,along=frame(tip,0)
 knot=skin(tip,0)+normal*.007
 p.rod(knot-Vector((0,.005,0)),knot+Vector((0,.005,0)),.0047,cord,10)
 for side in (-1,1):
  p.rod(skin(tip,side)+frame(tip,side)[0]*.002,knot,.0021,cord,7)
  if not rental:continue
  pts=[];axes=[]
  for i in range(21):
   t=i*pi/10
   v=knot+Vector((.006*sin(t),side*.015*(1-cos(t)),.003*sin(t)))-along*(.009 if not rental else .029)*(1-cos(t))
   pts.append(v+normal*.007*(1-cos(t)))
   axes.append(normal)
  cordmesh(pts,axes,.0018 if rental else .0023,.00125)
  end=knot+Vector((.016,side*.026,-.014))
  p.rod(knot,end,.0018,cord,7)
  p.rod(end,end+Vector((.004,side*.005,-.006)),.0014,cord,6)
 mat=finishmaterial(cord);nodes=mat.node_tree.nodes
 bs=next(m for m in nodes if m.type=='BSDF_PRINCIPLED')
 if not bs.inputs['Normal'].is_linked:
  bs.inputs['Roughness'].default_value=.79
  tex=nodes.new('ShaderNodeTexWave');tex.inputs['Scale'].default_value=120;tex.inputs['Distortion'].default_value=2
  bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.35;bump.inputs['Distance'].default_value=.0001
  mat.node_tree.links.new(tex.outputs[0],bump.inputs['Height']);mat.node_tree.links.new(bump.outputs[0],bs.inputs['Normal'])
