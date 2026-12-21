extends RefCounted

const DIR="res://GIS/"
var index=JSON.parse_string(FileAccess.get_file_as_string(DIR+"index.json"))
var survey=JSON.parse_string(FileAccess.get_file_as_string(DIR+"survey.json"))
var routes=route_data()

static func route_data():
	var data=record("routes")
	# The V8 road and building 76210468 intersect. Move the start along the same segment.
	var stop=data.names[25]
	if stop[0]=="Europa Royale · Vilniaus al.":
		stop[1]=-289.207
		stop[2]=-695.361
	# Keep the arrival in the drive aisle beside service way 404515067, away from pump islands.
	if data.names[58][0].begins_with("Circle K"):
		data.names[58][1]=870.33
		data.names[58][2]=508.98
	return data
var spans=JSON.parse_string(FileAccess.get_file_as_string(DIR+"ranges.json"))
var bytes_common=unpack("common")
var common=JSON.parse_string("{"+bytes_common.slice(int(spans[0])).get_string_from_utf8())
var textures={}
var texture_lock=Mutex.new()
var shapes={}
var lookup={}

static func record(name):
	return JSON.parse_string(unpack(name).get_string_from_utf8())

static func unpack(name):
	var f=FileAccess.open(DIR+name+".dat",FileAccess.READ)
	var size=f.get_32()
	return f.get_buffer(f.get_length()-4).decompress(size,FileAccess.COMPRESSION_GZIP)

static func key(cell):
	return "%d,%d"%[cell.x,cell.y]

static func cell(pos):
	return Vector2i((pos/384.0).floor())

func read_tile(id,predecode=false):
	var spec=index[id]
	var f=FileAccess.open(DIR+spec[0]+".bin",FileAccess.READ)
	f.seek(int(spec[1]))
	var bytes=f.get_buffer(int(spec[2])).decompress(int(spec[3]),FileAccess.COMPRESSION_GZIP)
	var d=JSON.parse_string(bytes.get_string_from_utf8())
	var im=Image.new()
	if im.load_webp_from_buffer(Marshalls.base64_to_raw(d.im))!=OK:
		push_error("WebP "+id)
	im.generate_mipmaps()
	d.im=im
	d.prepared={}
	for m in d.parts:
		decode_mesh(m)
		var key=m[5]
		if predecode and key and not d.prepared.has(key):
			texture_lock.lock()
			var cached=textures.get(key)
			texture_lock.unlock()
			if cached==null or cached.get_ref()==null:d.prepared[key]=image_for(key)
	for k in d.batch:
		d.batch[k]=Marshalls.base64_to_raw(d.batch[k])
	return d

static func packed(data,kind,stride):
	var raw=Marshalls.base64_to_raw(data)
	var head=PackedByteArray()
	head.resize(8)
	head.encode_u32(0,kind)
	head.encode_u32(4,raw.size()/stride)
	head.append_array(raw)
	return bytes_to_var(head)

static func decode_mesh(m):
	var a=[]
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX]=packed(m[6],TYPE_PACKED_VECTOR3_ARRAY,12)
	if m[7]: a[Mesh.ARRAY_NORMAL]=packed(m[7],TYPE_PACKED_VECTOR3_ARRAY,12)
	if m[8]: a[Mesh.ARRAY_TEX_UV]=packed(m[8],TYPE_PACKED_VECTOR2_ARRAY,8)
	if m[9]: a[Mesh.ARRAY_COLOR]=packed(m[9],TYPE_PACKED_COLOR_ARRAY,16)
	m[6]=a
	m[7]=null
	m[8]=null
	m[9]=null

func image_for(id):
	var span=spans[1][id]
	var im=Image.new()
	if im.load_webp_from_buffer(Marshalls.base64_to_raw(bytes_common.slice(int(span[0]),int(span[1])).get_string_from_ascii()))!=OK:
		push_error("Bad texture "+id)
	im.generate_mipmaps()
	return im

func texture(id,prepared):
	texture_lock.lock()
	var cached=textures.get(id)
	texture_lock.unlock()
	var result=cached.get_ref() if cached else null
	if result==null:
		var im=prepared[id] if prepared.has(id) else image_for(id)
		result=ImageTexture.create_from_image(im)
		texture_lock.lock()
		textures[id]=weakref(result)
		texture_lock.unlock()
	prepared.erase(id)
	return result

func material(m,prepared):
	var mat=StandardMaterial3D.new()
	mat.albedo_color=Color.from_string(m[1],Color.WHITE)
	mat.albedo_color.a=m[4]
	mat.roughness=clamp(m[3],0.08,1.0)
	mat.metallic=m[2]
	mat.cull_mode=BaseMaterial3D.CULL_DISABLED
	mat.vertex_color_use_as_albedo=m[6][Mesh.ARRAY_COLOR]!=null
	mat.vertex_color_is_srgb=false
	if m[5]:
		mat.albedo_texture=texture(m[5],prepared)
		mat.texture_filter=BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
		mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
		mat.alpha_scissor_threshold=0.43
	if m[4]<0.99: mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
	return mat

func mesh(m,prepared={}):
	if typeof(m[6])==TYPE_STRING:decode_mesh(m)
	var geometry=ArrayMesh.new()
	geometry.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,m[6])
	geometry.surface_set_material(0,material(m,prepared))
	return geometry

func shape(k):
	if not shapes.has(k):
		var g=mesh(common.shapes[str(k)])
		var mat=g.surface_get_material(0)
		mat.vertex_color_use_as_albedo=true
		mat.vertex_color_is_srgb=true
		if k in [8,9,11,12,13] and mat.albedo_texture:
			mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
			mat.alpha_scissor_threshold=.49
		if k==14: mat.albedo_color=Color.WHITE
		if k==3:
			mat.emission_enabled=true
			mat.emission=Color("ffcc88")
		shapes[k]=g
	return shapes[k]

