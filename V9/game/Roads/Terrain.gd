extends RefCounted
const SHADER=preload("res://Rendering/asphalt.gdshader")
const ASPHALT=preload("res://Rendering/asphalt_02.webp")
const GRASS=preload("res://Rendering/grass_path_2.webp")
const PAVING=preload("res://Rendering/pavement_02.webp")

static func ground(d,base,quality):
	# A 49-point boundary is shared even when the interior is decimated.
	var v=PackedVector3Array()
	var uv=PackedVector2Array()
	var normals=PackedVector3Array()
	var idx=PackedInt32Array()
	var remap=PackedInt32Array()
	remap.resize(2401)
	var coarse=quality<2 and not d.r and not d.lots and not d.b and not d.water and not d.batch.has("0")
	var h=d.h
	for j in 49:
		for i in 49:
			var a=j*49+i
			if coarse and (i%2 or j%2) and mini(mini(i,j),mini(48-i,48-j))>0:continue
			remap[a]=v.size()
			v.append(Vector3(base.x+i*8,h[a]*.01,base.y+j*8))
			uv.append(Vector2(i,j)/48.)
			var x=base.x+i*8
			var z=base.y+j*8
			var left=h[a-1] if i>0 else d.grade.soil(Vector2(x-8,z))*100.
			var right=h[a+1] if i<48 else d.grade.soil(Vector2(x+8,z))*100.
			var up=h[a-49] if j>0 else d.grade.soil(Vector2(x,z-8))*100.
			var down=h[a+49] if j<48 else d.grade.soil(Vector2(x,z+8))*100.
			normals.append(Vector3(left-right,1600.,up-down).normalized())
	var step=2 if coarse else 1
	for j in range(0,48,step):
		for i in range(0,48,step):
			var a=j*49+i
			if not coarse:
				idx.append_array(PackedInt32Array([a,a+1,a+49,a+49,a+1,a+50]))
			elif i==0 or j==0 or i==46 or j==46:
				var loop=[a]
				if j==0:loop.append(a+1)
				loop.append(a+2)
				if i==46:loop.append(a+51)
				loop.append(a+100)
				if j==46:loop.append(a+99)
				loop.append(a+98)
				if i==0:loop.append(a+49)
				var c=v.size()
				v.append(Vector3(base.x+i*8+8,h[a+50]*.01,base.y+j*8+8))
				uv.append(Vector2(i+1,j+1)/48.)
				normals.append((normals[remap[a]]+normals[remap[a+100]]).normalized())
				for k in loop.size():idx.append_array(PackedInt32Array([c,remap[loop[k-1]],remap[loop[k]]]))
			else:
				idx.append_array(PackedInt32Array([remap[a],remap[a+2],remap[a+98],remap[a+98],remap[a+2],remap[a+100]]))
	var arr=[]
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX]=v
	arr[Mesh.ARRAY_NORMAL]=normals
	arr[Mesh.ARRAY_TEX_UV]=uv
	arr[Mesh.ARRAY_INDEX]=idx
	var mi=MeshInstance3D.new()
	mi.mesh=ArrayMesh.new()
	mi.mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arr)
	d.coarse=coarse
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

static func height(h,p:Vector2)->float:
	var n=49 if h.size()==2401 else 25
	var q=(p*(.125 if n==49 else .0625)).clamp(Vector2.ZERO,Vector2(n-1,n-1))
	var x=mini(floori(q.x),n-2)
	var z=mini(floori(q.y),n-2)
	var a=z*n+x
	var t=q-Vector2(x,z)
	if t.x+t.y<=1.:
		return (h[a]+t.x*(h[a+1]-h[a])+t.y*(h[a+n]-h[a]))*.01
	return (h[a+n+1]+(1-t.x)*(h[a+n]-h[a+n+1])+(1-t.y)*(h[a+1]-h[a+n+1]))*.01

static func arch(b,s):
	var f=s/b.length
	var h=lerpf(b.start,b.finish,f)+sin(PI*f)*minf(3.2,b.length*.022)
	var taper=minf(14.,.32*b.length)
	h=lerpf(b.start+s*b.in_slope,h,smoothstep(0.,taper,s))
	return lerpf(b.finish-(b.length-s)*b.out_slope,h,smoothstep(0.,taper,b.length-s))

static func deck(b,p,soil=-INF):
	var a=b.p
	var nearest=INF
	var s=-1.
	for i in range(2,a.size(),2):
		var u=Vector2(a[i-2],a[i-1])
		var seg=Vector2(a[i],a[i+1])-u
		if seg.length_squared()<.001:continue
		var t=(p-u).dot(seg)/seg.length_squared()
		if (t<-.00001 and i==2) or (t>1.00001 and i==a.size()-2):continue
		t=clampf(t,0.,1.)
		var dist=(p-u-seg*t).length()
		if dist>=nearest:continue
		nearest=dist
		s=b.cum[i/2-1]+t*seg.length()
	if s<0 or nearest>b.w*.5+2.25:return -INF
	var v=clampf(s/b.length,0,1)*(b.profile.size()-1)
	var k=mini(floori(v),b.profile.size()-2)
	var h=lerpf(b.profile[k],b.profile[k+1],v-k)
	if not is_finite(soil):return h
	var taper=smoothstep(0.,minf(6.,.27*b.length),minf(s,b.length-s))
	var side=1.-smoothstep(b.w*.5+1.25,b.w*.5+2.25,nearest)
	return lerpf(soil,h,side*taper)
