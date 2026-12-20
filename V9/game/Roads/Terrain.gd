extends RefCounted
const SHADER=preload("res://Rendering/asphalt.gdshader")
const ASPHALT=preload("res://Rendering/asphalt_02.webp")
const GRASS=preload("res://Rendering/grass_path_2.webp")
const PAVING=preload("res://Rendering/pavement_02.webp")

static func ground(d,base,quality):
	var v=PackedVector3Array()
	var uv=PackedVector2Array()
	var idx=PackedInt32Array()
	for j in 25:
		for i in 25:
			var a=j*25+i
			v.append(Vector3(base.x+i*16,d.h[a]*0.01,base.y+j*16))
			uv.append(Vector2(i,j)/24.)
			if i<24 and j<24:idx.append_array(PackedInt32Array([a,a+1,a+25,a+25,a+1,a+26]))
	var arr=[]
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX]=v
	arr[Mesh.ARRAY_TEX_UV]=uv
	arr[Mesh.ARRAY_INDEX]=idx
	var st=SurfaceTool.new()
	st.create_from_arrays(arr)
	st.generate_normals()
	var mi=MeshInstance3D.new()
	mi.mesh=st.commit()
	var mat=ShaderMaterial.new()
	mat.shader=SHADER
	mat.set_shader_parameter("diffuse",ImageTexture.create_from_image(d.im))
	d.im=null
	mat.set_shader_parameter("asphalt",ASPHALT)
	mat.set_shader_parameter("grass",GRASS)
	mat.set_shader_parameter("paving",PAVING)
	mat.set_shader_parameter("fine",quality>=2)
	mi.material_override=mat
	mi.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return mi

static func height(h,p):
	var q=p/16.0
	var a=clampi(floori(q.y),0,23)*25+clampi(floori(q.x),0,23)
	var t=q-q.floor()
	if t.x+t.y<=1:
		return (h[a]+t.x*(h[a+1]-h[a])+t.y*(h[a+25]-h[a]))*.01
	return (h[a+26]+(1-t.x)*(h[a+25]-h[a+26])+(1-t.y)*(h[a+1]-h[a+26]))*.01

static func deck(b,p):
	var a=b.p
	for i in range(2,a.size(),2):
		var u=Vector2(a[i-2],a[i-1])
		var seg=Vector2(a[i],a[i+1])-u
		if seg.length_squared()<0.001:continue
		var t=(p-u).dot(seg)/seg.length_squared()
		if t<-.02 or t>1.02:continue
		if (p-u-seg*t).length()<b.w*.5+1.6:
			var f=clampf((b.cum[i/2-1]+clampf(t,0,1)*seg.length())/b.length,0,1)
			return lerpf(b.y0,b.y1,f)+sin(PI*f)*min(3.2,b.length*.022)+.07
	return -INF

