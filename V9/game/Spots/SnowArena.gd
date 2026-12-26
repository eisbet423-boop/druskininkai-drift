extends Node3D
# OSM 337028316, GRPK 676173, metres east/south. Only the inclined
# main hall. Wing 528608484 uses a separate mesh in its owning tile.
const Kit=preload("res://Detail/Kit.gd")
const ORIGIN=Vector2(-1354.,-1789.25)
const AXIS=Vector2(.8871649,-.4614526)
const SIDE=Vector2(.4614526,.8871649)
const COLOR="bcc6cd"
const FRAME="75808c"
const BRACE="a5b1bc"
var vertices=PackedVector3Array()
var colors=PackedColorArray()
var floor_min=INF
var panel_min=INF
var columns=0
var kit
var tile

static func station(p):return (p-ORIGIN).dot(AXIS)
static func at(s,t):return ORIGIN+AXIS*s+SIDE*t
static func top(s):
	# A level head, sloping span and runout. The two joints and incline
	# are estimates, not surveyed pitch. World datum = published Z - 95.
	return 63.8-.154*clampf(s-32.,0.,361.)
static func underside(s):return top(s)-14.8
static func vertex(p,h):return Vector3(p.x,h,p.y)

func quad(a,b,c,d,hex):
	var tint=Color(hex)
	for p in [a,b,c,a,c,d]:
		vertices.append(p)
		colors.append(tint)

func beam(a,b,w,h,c,tier=0):
	var v=b-a
	if v.length_squared()<.0001:return
	kit.tier=tier
	kit.add("box",(a+b)*.5,Vector3(v.length()+.017,h,w),c,"metal",Basis(Quaternion(Vector3.RIGHT,v.normalized())))

func box(p,w,h,d,c,mat="metal",tier=0):
	kit.tier=tier
	kit.add("box",p,Vector3(w,h,d),c,mat,Basis(Vector3.UP,-AXIS.angle()))

func rib(p,q):
	var s=station(p)
	var t=station(q)
	var z=top(s)
	var b=top(t)
	var h=tile.grade.soil(p)
	var r=tile.grade.soil(q)
	floor_min=minf(floor_min,minf(z-h,b-r))
	var bottom=underside(s)
	var other=underside(t)
	# Clad to the hillside after the trestle. Keep the structure open above the car park.
	if s>=122.:bottom=minf(bottom,h-.24)
	if t>=122.:other=minf(other,r-.24)
	panel_min=minf(panel_min,minf(z-bottom,b-other))
	var left=vertex(p,z)
	var right=vertex(q,b)
	var out=(p-q).orthogonal().normalized()
	var glass=(s<24. or s>393.) and absf(t-s)<.7
	var levels=[0.,.66,2.4,4.6,6.35,7.,10.6]
	var palette=["eef0ef","c6cfd1","dae0e1","b9c3c9","8499a8","c7d2d7","aebdc6"]
	for k in levels.size():
		var a=levels[k]
		var y=levels[k+1] if k+1<levels.size() else 0.
		var c="395366" if glass and k==2 else palette[k]
		quad(left-Vector3.UP*a,right-Vector3.UP*a,right-Vector3.UP*y if y else vertex(q,other),left-Vector3.UP*y if y else vertex(p,bottom),c)
	beam(left,right,.32,.38,"e4e6e2")
	beam(vertex(p,bottom),vertex(q,other),.27,.28,FRAME)
	beam(left,vertex(p,bottom),.137,.132,"929fa7",1)
	var cap=vertex(p,z+.48)
	beam(left,cap,.066,.066,BRACE,2)
	beam(cap,vertex(q,b+.48),.047,.047,BRACE,2)
	if glass:
		for i in [1,2,3]:
			var u=left.lerp(right,i*.25)
			beam(u-Vector3.UP*2.35,u-Vector3.UP*4.68,.095,.081,"9aa8ad",1)
	if absf(s-t)>3.:
		var a=vertex(p+out*.05,z-7.12)
		var u=vertex(q+out*.05,b-7.12)
		beam(a,u,.13,.11,"485c71",1)

func column(p,wide=false):
	var end=vertex(p,underside(station(p)))
	var foot=vertex(p,tile.grade.soil(p)-.14)
	if end.y<=foot.y:return
	var w=2.15 if wide else 1.04
	box((foot+end)*.5,w,end.y-foot.y+.1,w,"888e90" if wide else FRAME,"stone" if wide else "metal")
	box(foot+Vector3.UP*.38,w+1.,1.32,w+1.,"808582","stone")
	box(end-Vector3.UP*.49,w+.72,1.08,w+.72,"9aa4aa")
	tile.snow_posts.append([p,w*.55])
	columns+=1

func trestle():
	for j in 8:
		var s=6.+16.*j
		var h=underside(s)
		beam(vertex(at(s,-26),h),vertex(at(s,26),h),1.2,1.72,FRAME)
		for side in [-1,1]:
			var p=at(s,side*21.)
			column(p,j==1)
			column(at(s,side*6.))
			if j==7:continue
			var q=at(s+16.,side*21.)
			var lo=maxf(tile.grade.soil(p),tile.grade.soil(q))+.86
			var n=maxi(1,roundi((underside(s+16.)-lo)/7.))
			for i in n:
				var a=lerpf(lo,h,float(i)/n)
				var b=lerpf(lo,underside(s+16.),float(i)/n)
				var c=lerpf(lo,h,float(i+1)/n)
				var d=lerpf(lo,underside(s+16.),float(i+1)/n)
				beam(vertex(p,a),vertex(q,b),.21,.23,FRAME)
				beam(vertex(p,a),vertex(q,d),.2,.2,BRACE)
				beam(vertex(q,b),vertex(p,c),.16,.16,BRACE,1)
			beam(vertex(p,h-.55),vertex(q,underside(s+16.)-.55),.71,.78,"747d82")
	# Stair/lift core under the head platform, distinct from the open bays.
	var p=at(19.,12.)
	var y=tile.grade.soil(p)
	var z=underside(19.)
	box(vertex(p,(y+z)*.5-1),7.4,z-y+2.6,6.2,"999991","stone")
	tile.snow_posts.append([p,4.])
	for j in 7:box(vertex(p,y+j*5.2+1.3),7.51,.51,6.31,"767e7c","stone",1)
	for i in 12:
		var pt=at(2.2+i*3.,30.)
		box(vertex(pt,61.1),2.88,2.61,.64,"8298a7" if i%2 else "6c8597","glass",1)
	var text=TextMesh.new()
	text.text="DRUSKININKAI"
	text.font=ThemeDB.fallback_font
	text.font_size=84
	text.depth=.14
	var size=text.get_aabb().size
	var sign_node=MeshInstance3D.new()
	sign_node.mesh=text
	sign_node.material_override=kit.finishes.stone.duplicate()
	sign_node.material_override.albedo_color=Color("f6f7ee")
	sign_node.transform=Transform3D(Basis(Vector3.UP,-AXIS.angle()).scaled_local(Vector3(33./size.x,3.54/size.y,1.)),vertex(at(19,30.48),61.45))
	add_child(sign_node)

func build(d,q):
	tile=d
	kit=Kit.new(self)
	var ring=d.b[0][1][0]
	var points=PackedVector2Array()
	for i in range(0,ring.size()-2,2):points.append(Vector2(ring[i],ring[i+1]))
	var poly=Geometry2D.triangulate_polygon(points)
	for i in range(0,poly.size(),3):
		var pieces=[PackedVector2Array([points[poly[i]],points[poly[i+1]],points[poly[i+2]]])]
		for s in [19.,32.,290.,393.]:
			var split=[]
			for shape in pieces:
				for half in preload("res://Roads/Paint.gd").clip(shape,AXIS,ORIGIN.dot(AXIS)+s):
					if half.size()>2:split.append(half)
			pieces=split
		for shape in pieces:
			var mid=station((shape[0]+shape[1]+shape[2])/3.)
			for j in range(1,shape.size()-1):
				for p in [shape[0],shape[j],shape[j+1]]:
					vertices.append(vertex(p,top(station(p))))
					colors.append(Color("c2c6c6" if mid>290. or mid<19. else "e5e9e9"))
				for p in [shape[0],shape[j+1],shape[j]]:
					vertices.append(vertex(p,underside(station(p))))
					colors.append(Color("87939a"))
	for i in points.size():
		var a=points[i-1]
		var b=points[i]
		var n=ceili(a.distance_to(b)/4.8)
		var knots=[]
		for j in n+1:knots.append(float(j)/n)
		for s in [32.,122.,393.]:
			if (station(a)-s)*(station(b)-s)<0.:knots.append((s-station(a))/(station(b)-station(a)))
		knots.sort()
		for j in range(1,knots.size()):rib(a.lerp(b,knots[j-1]),a.lerp(b,knots[j]))
	for j in range(4,381,4):
		var h=top(j)+.035
		beam(vertex(at(j,-25.),h),vertex(at(j,29.),h),.12,.1,"a6b1b8",1)
	for j in range(16,289,26):
		for t in [-17.,16.]:
			var a=vertex(at(j,t),top(j)+.22)
			beam(a,a+Vector3(SIDE.x,0,SIDE.y)*3.2,1.34,.4,"c4c6c4",2)
	trestle()
	finish(q)

# Southern and northern roof materials differ in the orthophoto. The auxiliary
# hall shares a long edge with the run. There is no separate 12-storey tower.
static func annex_roof(p):
	return 34.8-.073*(station(p)-120.)+.022*(p-ORIGIN).dot(SIDE)
func build_annex(d,q):
	tile=d
	kit=Kit.new(self)
	var ring=d.b[0][1][0]
	var points=PackedVector2Array()
	for i in range(0,ring.size()-2,2):points.append(Vector2(ring[i],ring[i+1]))
	var poly=Geometry2D.triangulate_polygon(points)
	for j in poly:
		vertices.append(vertex(points[j],annex_roof(points[j])))
		colors.append(Color("828694"))
	for j in points.size():
		var a=points[j-1]
		var b=points[j]
		var n=ceili(a.distance_to(b)/4.3)
		for i in n:
			var p=a.lerp(b,float(i)/n)
			var t=a.lerp(b,float(i+1)/n)
			var h=annex_roof(p)
			var r=annex_roof(t)
			var foot=vertex(p,d.grade.soil(p)-.38)
			var end=vertex(t,d.grade.soil(t)-.38)
			var cap=vertex(p,h)
			var head=vertex(t,r)
			quad(cap,head,head-Vector3.UP*1.35,cap-Vector3.UP*1.35,"abb5ba")
			quad(cap-Vector3.UP*1.35,head-Vector3.UP*1.35,head-Vector3.UP*3.48,cap-Vector3.UP*3.48,"3c5664")
			quad(cap-Vector3.UP*3.48,head-Vector3.UP*3.48,end,foot,"a2aab2" if i%2 else "b2b9bc")
			beam(foot,cap,.17,.19,"707e87")
			beam(cap,head,.43,.45,"d9dce1")
			beam(cap-Vector3.UP*3.5,head-Vector3.UP*3.5,.19,.2,"748496",1)
	finish(q)

func finish(q):
	var st=SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	st.set_smooth_group(-1)
	for i in vertices.size():
		st.set_color(colors[i])
		st.add_vertex(vertices[i])
	st.generate_normals()
	var ob=MeshInstance3D.new()
	ob.name="SlopedShell"
	ob.mesh=st.commit()
	ob.material_override=kit.finishes.metal.duplicate()
	ob.material_override.cull_mode=BaseMaterial3D.CULL_DISABLED
	ob.material_override.roughness=.65
	add_child(ob)
	kit.flush()
	for child in get_children():
		if child is MultiMeshInstance3D:child.visibility_range_end=[760.,480.,310.][child.get_meta("tier",0)]
	vertices.clear()
	colors.clear()
	tile=null
	kit=null
	configure(q)

func configure(q):
	Kit.lod(self,q)
