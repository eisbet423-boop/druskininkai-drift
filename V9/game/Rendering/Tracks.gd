extends Node3D
var smoke=CPUParticles3D.new()
var tracks=[]
var past=[]
var idx=0
var mat=StandardMaterial3D.new()
var spraying=false
var last=Vector3.INF
func _ready():
	mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.albedo_color=Color(.04,.04,.055,.52)
	mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.cull_mode=BaseMaterial3D.CULL_DISABLED
	for i in 64:
		var strip=MeshInstance3D.new()
		strip.mesh=ImmediateMesh.new()
		strip.material_override=mat
		strip.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(strip)
		tracks.append(strip)
	add_child(smoke)
	smoke.emitting=false
	smoke.amount=48
	smoke.lifetime=1.28
	smoke.local_coords=false
	smoke.gravity=Vector3(.32,.54,.24)
	smoke.direction=Vector3.UP
	smoke.initial_velocity_min=.2
	smoke.initial_velocity_max=.9
	smoke.spread=64.
	smoke.emission_shape=CPUParticles3D.EMISSION_SHAPE_BOX
	smoke.emission_box_extents=Vector3(.95,.12,.16)
	var mesh=QuadMesh.new()
	mesh.size=Vector2(1.75,1.75)
	var tex=GradientTexture2D.new()
	tex.fill=GradientTexture2D.FILL_RADIAL
	tex.fill_from=Vector2(.5,.5)
	tex.fill_to=Vector2(.5,0)
	tex.gradient=Gradient.new()
	tex.gradient.colors=PackedColorArray([Color(.79,.8,.82,.22),Color(.74,.78,.8,0)])
	var m=StandardMaterial3D.new()
	m.billboard_mode=BaseMaterial3D.BILLBOARD_ENABLED
	m.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
	m.albedo_texture=tex
	m.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
	mesh.material=m
	smoke.mesh=mesh
func step(car,rig,q,effects=true,weather=0):
	visible=effects
	if not effects:
		smoke.emitting=false
		last=Vector3.INF
		return
	smoke.position=rig.global_transform*Vector3(0,.3,-1.34)
	var skid=car.drift or (car.speed>5 and car.hand)
	var dust=car.speed>6 and (car.gravel or not car.paved) and weather==0
	var spray=car.speed>9 and weather in [1,2]
	if spray!=spraying:
		spraying=spray
		smoke.gravity=Vector3(0,-4.8,0) if spray else Vector3(.32,.54,.24)
		smoke.initial_velocity_max=2.32 if spray else .9
		smoke.lifetime=.55 if spray else 1.28
		smoke.mesh.size=Vector2(.58,.47) if spray else Vector2(1.75,1.75)
	smoke.color=Color("dfbb84") if dust else (Color("abcbe58e") if spray else Color.WHITE)
	smoke.emitting=(skid or dust or spray) and q>0
	if not skid:
		last=Vector3.INF
		return
	if last!=Vector3.INF and rig.position.distance_to(last)<.37:return
	var pts=[]
	for i in [2,3]:
		var wheel=rig.wheels[i]
		var p=wheel[0].global_position-rig.global_basis.y*(wheel[3]-.028)
		pts.append(p-rig.global_basis.x*.123)
		pts.append(p+rig.global_basis.x*.123)
	if last!=Vector3.INF and rig.position.distance_to(last)<5.:
		var mesh=tracks[idx].mesh
		if mesh.get_surface_count()>=8:mesh.clear_surfaces()
		mesh.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
		for a in [0,2]:
			for p in [past[a],past[a+1],pts[a],pts[a],pts[a+1],past[a+1]]:mesh.surface_add_vertex(p)
		mesh.surface_end()
		if mesh.get_surface_count()==8:idx=(idx+1)%tracks.size()
	last=rig.position
	past=pts

