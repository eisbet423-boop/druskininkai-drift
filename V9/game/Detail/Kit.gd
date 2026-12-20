extends RefCounted
# Small pieces grouped by mesh, finish and draw distance.
var bins={}
var finishes={}
var shapes={}
var frame=Transform3D.IDENTITY
var tier=0
var parent
func _init(node):
	parent=node
	shapes.box=BoxMesh.new()
	var tube=CylinderMesh.new()
	tube.height=1.
	tube.radial_segments=12
	tube.rings=1
	shapes.tube=tube
	var bead=SphereMesh.new()
	bead.radial_segments=12
	bead.rings=6
	shapes.bead=bead
	for k in ["stone","metal","steel","glass","amber","leaf","rubber"]:
		var m=StandardMaterial3D.new()
		m.vertex_color_use_as_albedo=true
		m.vertex_color_is_srgb=true
		m.metallic={"metal":.57,"steel":.88,"glass":.46}.get(k,.0)
		m.roughness={"metal":.31,"steel":.14,"glass":.09,"rubber":.96}.get(k,.78)
		if k=="amber":
			m.emission_enabled=true
			m.emission=Color("ffdb9c")
			m.emission_energy_multiplier=1.15
		finishes[k]=m
func add(kind,p,size,tint,material,rot=Basis.IDENTITY):
	var key=Vector3i(shapes.keys().find(kind),finishes.keys().find(material),tier)
	if key not in bins:bins[key]=[]
	bins[key].append([frame*Transform3D(rot.scaled_local(size),p),tint if tint is Color else Color(tint)])
func box(x,y,z,w,h,d,c,mat="stone",b=Basis.IDENTITY):
	add("box",Vector3(x,y,z),Vector3(w,h,d),c,mat,b)
func rod(a,b,d,c,mat="metal"):
	var diff=b-a
	add("tube",(a+b)*.5,Vector3(d,diff.length(),d),c,mat,Basis(Quaternion(Vector3.UP,diff.normalized())))
func flush():
	for key in bins:
		var data=bins[key]
		var mesh=MultiMesh.new()
		mesh.transform_format=MultiMesh.TRANSFORM_3D
		mesh.use_colors=true
		mesh.mesh=shapes[shapes.keys()[key.x]]
		mesh.instance_count=data.size()
		for i in data.size():
			mesh.set_instance_transform(i,data[i][0])
			mesh.set_instance_color(i,data[i][1])
		var node=MultiMeshInstance3D.new()
		node.multimesh=mesh
		node.material_override=finishes[finishes.keys()[key.y]]
		node.set_meta("tier",key.z)
		node.visibility_range_end=[310.,140.,95.,72.,52.][key.z]
		node.visibility_range_end_margin=7.
		if key.z>=2:node.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		parent.add_child(node)
	bins.clear()

static func lod(node,q):
	for ob in node.get_children():
		ob.visible=ob.get_meta("tier",0)<=q

