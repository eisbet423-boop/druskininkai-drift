extends Node3D
const Ground=preload("res://Roads/Terrain.gd")
const Batch=preload("res://Vegetation/Batch.gd")
const City=preload("res://Buildings/City.gd")
var store
var tiles={}
var todo=[]
var wanted={}
var completed={}
var tasks={}
var mutex=Mutex.new()
var q=2
const Landmark=preload("res://Detail/Aidas.tscn")
var last=Vector2.INF
var radius=450.
var fine=true
var wet=0.
var snow=0.
var pool=[]
var fallback=0.
var threaded=not OS.has_feature("web")
var bridge_map={}
var frontages=preload("res://Detail/Frontages.gd").new()

func setup(data):
	store=data
	for b in store.routes.bridges:
		for i in range(0,b.p.size(),2):
			var c=store.cell(Vector2(b.p[i],b.p[i+1]))
			for dx in range(-1,2):
				for dz in range(-1,2):
					var id=store.key(c+Vector2i(dx,dz))
					if not bridge_map.has(id):bridge_map[id]=[]
					if not bridge_map[id].has(b):bridge_map[id].append(b)

func configure(preset,texture=0):
	fine=preset>=2 if texture==0 else texture==2
	q=preset
	radius=[225.,310.,425.,600.,830.][q]
	last=Vector2.INF
	for d in tiles.values():
		d.mat.set_shader_parameter("fine",fine)
		if d.has("landmark"):d.landmark.configure(q)

func climate(rain,ice):
	wet=rain
	snow=ice
	for d in tiles.values():
		d.mat.set_shader_parameter("wet",wet)
		d.mat.set_shader_parameter("snow",snow)

func background(id):
	var d=store.read_tile(id)
	mutex.lock()
	completed[id]=d
	mutex.unlock()

func _exit_tree():
	for task in tasks.values():WorkerThreadPool.wait_for_task_completion(task)
	for node in pool:node.free()

func attach_tile(id,d):
	var c=Vector2(id.split(",")[0].to_int(),id.split(",")[1].to_int())
	var base=c*384.
	d.base=base
	var root=Node3D.new() if pool.is_empty() else pool.pop_back()
	root.name="District_"+id
	d.root=root
	var ground=Ground.ground(d,base,q)
	root.add_child(ground)
	d.mat=ground.material_override
	d.mat.set_shader_parameter("fine",fine)
	d.mat.set_shader_parameter("wet",wet)
	d.mat.set_shader_parameter("snow",snow)
	City.create(root,store,d,q)
	Batch.create(root,store,d,base,q)
	if id=="-1,-1":
		d.mat.set_shader_parameter("aidas",true)
		d.landmark=Landmark.instantiate()
		root.add_child(d.landmark)
		d.landmark.setup(d,q)
	Batch.lod(root,(base+Vector2(192,192)).distance_to(last)>370,q)
	add_child(root)
	tiles[id]=d
	frontages.assign(id,d)
	frontages.refresh(d,last,q)

func update(pos):
	if last==Vector2.INF or last.distance_to(pos)>24:
		last=pos
		wanted.clear()
		todo.clear()
		var cell=store.cell(pos)
		var n=ceili(radius/384.)
		for i in range(-n,n+1):
			for j in range(-n,n+1):
				var c=cell+Vector2i(i,j)
				var id=store.key(c)
				var delta=(Vector2(c)*384.+Vector2(192,192)-pos).abs()
				var dist=(delta-Vector2(192,192)).max(Vector2.ZERO).length()
				if dist>radius or not store.index.has(id):continue
				wanted[id]=dist
				if tiles.has(id):
					Batch.lod(tiles[id].root,delta.length()>370,q)
					frontages.refresh(tiles[id],pos,q)
				elif not tasks.has(id):todo.append(id)
		todo.sort_custom(func(a,b):return wanted[a]<wanted[b])
		for id in tiles.keys():
			if wanted.has(id):continue
			var node=tiles[id].root
			remove_child(node)
			for ch in node.get_children():ch.free()
			if pool.size()<10:pool.append(node)
			else:node.free()
			tiles.erase(id)
	for id in tasks.keys():
		if not WorkerThreadPool.is_task_completed(tasks[id]):continue
		WorkerThreadPool.wait_for_task_completion(tasks[id])
		tasks.erase(id)
		mutex.lock()
		var d=completed[id]
		completed.erase(id)
		mutex.unlock()
		if wanted.has(id):
			attach_tile(id,d)
			break
	while todo.size() and tasks.size()<2:
		var id=todo.pop_front()
		if threaded:tasks[id]=WorkerThreadPool.add_task(background.bind(id))
		else:
			attach_tile(id,store.read_tile(id))
			break
	if ready_at(pos):fallback=height(pos)

func ready_at(p):
	return tiles.has(store.key(store.cell(p)))

func height(p):
	var id=store.key(store.cell(p))
	if not tiles.has(id):return fallback
	var d=tiles[id]
	var h=Ground.height(d.h,p-d.base)
	for b in bridge_map.get(id,[]):h=maxf(h,Ground.deck(b,p))
	return h

func contains(p,layer):
	for rings in layer:
		var inside=false
		for ring in rings:
			var j=ring.size()-2
			for i in range(0,ring.size(),2):
				if (ring[i+1]>p.y)!=(ring[j+1]>p.y):
					if p.x<(ring[j]-ring[i])*(p.y-ring[i+1])/(ring[j+1]-ring[i+1])+ring[i]:
						inside=not inside
				j=i
		if inside:return true
	return false

func surface(car):
	var p=car.pos
	var id=store.key(store.cell(p))
	if not tiles.has(id):return
	var d=tiles[id]
	var best=INF
	car.gravel=false
	car.street="Užmiestis"
	for r in d.r:
		var path=r[1]
		for i in range(2,path.size(),2):
			var a=Vector2(path[i-2],path[i-1])
			var b=Vector2(path[i],path[i+1])
			if a==b:continue
			var pt=Geometry2D.get_closest_point_to_segment(p,a,b)
			var score=pt.distance_to(p)-r[2]*.5
			if score<best:
				best=score
				car.gravel=(int(r[3])&2)!=0 and best<=0
				car.street=r[0] if r[0] and best<26 else "Druskininkai"
				if best<=0:
					car.safe=pt
					car.safe_yaw=atan2(b.x-a.x,b.y-a.y)
					if cos(car.safe_yaw-car.yaw)<0:car.safe_yaw+=PI
	car.paved=best<=0 or contains(p,d.lots)
	if best>0 and contains(p,d.water):
		var deck=false
		for b in bridge_map.get(id,[]):deck=deck or Ground.deck(b,p)>-INF
		if not deck:car.reset()

func collide(car):
	for d in tiles.values():
		if Rect2(d.base,Vector2(384,384)).grow(90).has_point(car.pos):
			City.collide(d,car)

var references=preload("res://GIS/Store.gd").record("labels")
func location(car):
	var p=car.pos
	var name=car.street
	if name in ["Druskininkai","Užmiestis"]:
		for item in references[0].get(store.key(store.cell(p)),[]):
			if contains(p,[item[1]]):
				name=str(item[0])
				break
	if not car.paved:return name
	var cell=Vector2i((p/64.).floor())
	var best=324.
	var slope=0.
	for dx in [-1,0,1]:
		for dz in [-1,0,1]:
			for point in references[1].get(store.key(cell+Vector2i(dx,dz)),[]):
				var r=p.distance_squared_to(Vector2(point[0],point[1]))
				var alignment=cos(car.yaw-deg_to_rad(point[2]))
				if r<best and absf(alignment)>.65:
					best=r
					slope=signf(alignment)*point[3]*.1
	if slope!=0:name+="  %+.1f%%"%slope
	return name

