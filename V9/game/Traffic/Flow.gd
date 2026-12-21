extends Node3D
var graph
var signals
var store
var bins={}
var agents=[]
var tick=0.
var enabled=true
var limit=10
var rng=RandomNumberGenerator.new()

func setup(data):
	store=data
	graph=data.routes.edges
	signals=data.routes.signals
	for i in graph.size():
		var e=graph[i]
		var key=store.cell(Vector2(e[0],e[1]))
		if not bins.has(key):bins[key]=[]
		bins[key].append(i)
	rng.seed=1234

func clear():
	for a in agents:a.root.queue_free()
	agents.clear()

func phase(id,angle):
	var s=signals[id]
	var group=0 if absf(cos(angle))>=absf(sin(angle)) else 1
	var t=fposmod(tick+posmod(roundi(s.cx*.11+s.cz*.17),45)+group*23,46.)
	return 2 if t<19 else (1 if t<22 else 0)

func spawn(car,world):
	var c=store.cell(car.pos)+Vector2i(rng.randi_range(-1,1),rng.randi_range(-1,1))
	if not bins.has(c):return
	var id=bins[c][rng.randi_range(0,bins[c].size()-1)]
	var e=graph[id]
	var p=Vector2(e[0],e[1])
	var dist=p.distance_to(car.pos)
	if dist<38 or dist>240 or not world.ready_at(p):return
	for a in agents:
		if a.pos.distance_to(p)<10:return
	var root=Node3D.new()
	for k in [14,15]:
		var ob=MeshInstance3D.new()
		ob.mesh=store.shape(k)
		if k==14:
			ob.material_override=ob.mesh.surface_get_material(0).duplicate()
			ob.material_override.albedo_color=Color.from_string(["909799","80212b","284158","b2b4a9","22252a"][rng.randi_range(0,4)],Color.WHITE)
			ob.material_override.metallic=.42
			ob.material_override.roughness=.32
		root.add_child(ob)
	add_child(root)
	var a=atan2(e[2]-e[0],e[3]-e[1])
	agents.append({"root":root,"id":id,"pos":p,"angle":a,"s":0.,"v":6.,"wait":0.})

func update(dt,world,car):
	tick+=dt
	var colors=[Color("ff1718"),Color("ffb119"),Color("39f880")]
	for d in world.tiles.values():
		for head in d.heads:
			var lit=phase(head[1],head[3] if head.size()>3 else signals[head[1]].angle)==head[2]
			head[0].emission=colors[head[2]] if lit else Color.BLACK
			head[0].emission_energy_multiplier=2.2
	if not enabled:
		if not agents.is_empty():clear()
		return
	for i in 6:
		if agents.size()<limit:spawn(car,world)
	for a in agents.duplicate():
		if a.pos.distance_to(car.pos)>305 or not world.ready_at(a.pos) or agents.size()>limit:
			agents.erase(a)
			a.root.queue_free()
			continue
		var e=graph[a.id]
		var start=Vector2(e[0],e[1])
		var seg=Vector2(e[2],e[3])-start
		var length=seg.length()
		var dir=seg.normalized()
		var normal=Vector2(dir.y,-dir.x)
		var heading=atan2(dir.x,dir.y)
		var goal=e[5]
		var left=length-a.s
		if e[7]>=0 and phase(int(e[7]),heading)!=2:goal=minf(goal,maxf(0,(left-3.)*.8))
		if e[8] and left<4. and a.wait<1.3:
			a.wait+=dt
			goal=0.
		var gap=car.pos-a.pos
		if absf(gap.dot(normal))<2 and gap.dot(dir)>0:goal=minf(goal,maxf(0,(gap.dot(dir)-5.)*.9))
		for other in agents:
			if other==a:continue
			gap=other.pos-a.pos
			if gap.dot(dir)>0 and absf(gap.dot(normal))<1.9:goal=minf(goal,maxf(0,(gap.dot(dir)-5.)*.86))
		a.v=move_toward(a.v,goal,dt*(3. if goal>a.v else 8.))
		a.s+=dt*a.v
		var traveled=minf(a.s,length)
		if a.s>=length:
			if e[6].is_empty():
				agents.erase(a)
				a.root.queue_free()
				continue
			var choices=[]
			for idx in e[6]:
				var next=graph[int(idx)]
				if Vector2(next[2]-next[0],next[3]-next[1]).normalized().dot(dir)>-.85:choices.append(idx)
			if choices.is_empty():choices=e[6]
			a.id=int(choices[rng.randi_range(0,choices.size()-1)])
			a.s-=length
			a.wait=0.
		a.pos=start+dir*traveled+normal*e[4]*minf(1.,.32+minf(traveled,maxf(0.,left))/2.5)
		a.angle=lerp_angle(a.angle,heading,1-exp(-12.*dt))
		a.root.rotation.y=a.angle
		a.root.position=Vector3(a.pos.x,world.height(a.pos)+.015,a.pos.y)
		a.root.visible=a.pos.distance_to(car.pos)<world.radius
		if a.pos.distance_to(car.pos)<4.:
			var forward=Vector2(sin(car.yaw),cos(car.yaw))
			for offset in [-1.,1.]:
				var p=car.pos+forward*offset
				car.contact(p-Geometry2D.get_closest_point_to_segment(p,a.pos-dir,a.pos+dir),1.82)

