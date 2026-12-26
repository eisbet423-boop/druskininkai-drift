extends RefCounted
# Exact clipping by all three families of edges in the 8 m terrain triangulation.
const COLOURS=[0xfff6d8,0xece5ce,0xfaf6df,0xeeeece,0xf2eed9]
const BIAS=.016
var v=PackedVector3Array()
var ink=PackedColorArray()
var idx=PackedInt32Array()
var seen={}
var duplicates=0
var count=0

static func height(grade,p):
	return grade.surface(p)+BIAS

static func clip(polygon,axis,bound):
	var lo=PackedVector2Array()
	var hi=PackedVector2Array()
	var a=polygon[-1]
	var u=a.dot(axis)-bound
	for b in polygon:
		var w=b.dot(axis)-bound
		if u*w<0:
			var r=a.lerp(b,u/(u-w))
			lo.append(r)
			hi.append(r)
		if w<=0:lo.append(b)
		if w>=0:hi.append(b)
		a=b
		u=w
	return [lo,hi]

func stripe(grade,c,p,w,depth,yaw):
	var key=Vector4(p.x,p.y,yaw,depth)
	if seen.has(key):
		duplicates+=1
		return
	seen[key]=1
	count+=1
	var f=Vector2(sin(yaw),cos(yaw))*depth*.5
	var t=Vector2(cos(yaw),-sin(yaw))*w*.5
	var pieces=[PackedVector2Array([p-f-t,p-f+t,p+f+t,p+f-t])]
	for axis in [Vector2.RIGHT,Vector2.DOWN,Vector2.ONE]:
		var radius=absf(axis.dot(t))+absf(axis.dot(f))
		var low=axis.dot(p)-radius
		var high=axis.dot(p)+radius
		var step=1. if c in [0xeeeece,0xf2eed9] and axis!=Vector2.ONE else 8.
		var bound=(floorf(low/step)+1)*step
		while bound<high:
			var parts=[]
			for poly in pieces:
				for half in clip(poly,axis,bound):
					if half.size()>2:parts.append(half)
			pieces=parts
			bound+=step
	var tint=Color.hex((c<<8)|255)
	for poly in pieces:
		var j=v.size()
		for q in poly:
			v.append(Vector3(q.x,height(grade,q),q.y))
			ink.append(tint)
		for i in range(1,poly.size()-1):
			triangle(grade,j,j+i,j+i+1,0)

func triangle(grade,a,b,c,level):
	# A bridge or abutment can cross the interior of a ground triangle.
	var p=(v[a]+v[b]+v[c])/3.
	var coord=Vector2(p.x,p.z)
	if level<4 and grade.spans.has(Vector2i((coord/384.).floor())) and absf(p.y-height(grade,coord))>.012:
		var ab=mid(grade,a,b)
		var bc=mid(grade,b,c)
		var ca=mid(grade,c,a)
		triangle(grade,a,ab,ca,level+1)
		triangle(grade,ab,b,bc,level+1)
		triangle(grade,ca,bc,c,level+1)
		triangle(grade,ab,bc,ca,level+1)
	else:
		idx.append(a)
		idx.append(b)
		idx.append(c)

func mid(grade,a,b):
	var p=(v[a]+v[b])*.5
	p.y=height(grade,Vector2(p.x,p.z))
	v.append(p)
	ink.append(ink[a])
	return v.size()-1

func flush(root):
	if idx.is_empty():return
	var arr=[]
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX]=v
	arr[Mesh.ARRAY_COLOR]=ink
	arr[Mesh.ARRAY_INDEX]=idx
	var st=SurfaceTool.new()
	st.create_from_arrays(arr)
	st.generate_normals()
	var ob=MeshInstance3D.new()
	ob.name="RoadPaint"
	ob.mesh=st.commit()
	ob.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var m=StandardMaterial3D.new()
	m.cull_mode=BaseMaterial3D.CULL_DISABLED
	m.vertex_color_use_as_albedo=true
	m.vertex_color_is_srgb=true
	m.roughness=.83
	ob.material_override=m
	ob.visibility_range_end=225.
	root.add_child(ob)
