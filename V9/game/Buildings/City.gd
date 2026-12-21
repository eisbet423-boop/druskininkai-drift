extends RefCounted

static func create(root,store,d,q):
	for m in d.parts:
		if m[5] in ["9b9f4909c0da327c","52fbd26986332d4c","5aa64a3877f05e73","13e127e6277e0762","33192be8a995312c"]:continue
		var ob=MeshInstance3D.new()
		ob.mesh=store.mesh(m,d.prepared)
		var mat=ob.mesh.surface_get_material(0)
		if m[5]=="9dfdce51853ab7a4" and m[1]=="b4b3b0":
			mat.albedo_color=Color("46494d")
			mat.vertex_color_use_as_albedo=false
			mat.roughness=.74
		if m[6][Mesh.ARRAY_VERTEX].size()<200:
			ob.set_meta("detail",1)
			ob.visibility_range_end=110+q*48
		if m[1]=="383939":
			var c=ob.get_aabb().get_center()
			var idx=-1
			var dist=14.
			for i in store.routes.signals.size():
				var s=store.routes.signals[i]
				var v=Vector2(s.x-c.x,s.z-c.z).length()
				if v<dist:
					dist=v
					idx=i
			if idx>=0:
				mat.emission_enabled=true
				d.heads.append([mat,idx,2-d.heads.size()%3])
		root.add_child(ob)
	d.parts.clear()

static func walls(d):
	d.walls=[]
	for b in d.b:
		for ring in b[1]:
			var poly=PackedVector2Array()
			for i in range(0,ring.size(),2):
				poly.append(Vector2(ring[i],ring[i+1]))
			if poly.size()<3:continue
			var bounds=Rect2(poly[0],Vector2.ZERO)
			for p in poly:bounds=bounds.expand(p)
			d.walls.append([bounds.grow(4),poly])

static func collide(d,car):
	var axis=Vector2(sin(car.yaw),cos(car.yaw))
	for row in d.walls:
		if not row[0].has_point(car.pos):continue
		var pts=row[1]
		for i in pts.size():
			for shift in [-1.17,0.,1.17]:
				var p=car.pos+axis*shift
				var diff=p-Geometry2D.get_closest_point_to_segment(p,pts[i-1],pts[i])
				car.contact(diff,.93)
	for r in d.park:
		var other=Vector2(r[0],r[2])
		if other.distance_squared_to(car.pos)>25:continue
		var f=Vector2(sin(r[3]),cos(r[3]))*1.13
		for a in [-1.17,0.,1.17]:
			var p=car.pos+axis*a
			car.contact(p-Geometry2D.get_closest_point_to_segment(p,other-f,other+f),1.85)

