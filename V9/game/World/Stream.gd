extends Node3D
const Ground=preload("res://Roads/Terrain.gd")
const Batch=preload("res://Vegetation/Batch.gd")
const City=preload("res://Buildings/City.gd")
const Quarter=preload("res://Spots/CircleKEntrance/Quarter/Quarter.gd")
const Entrance=preload("res://Spots/CircleKEntrance/Spot.tscn")
var store
var grade=preload("res://Roads/Grade.gd").new()
var tiles={}
var todo=[]
var wanted={}
var completed={}
var tasks={}
var mutex=Mutex.new()
var q=2
const Streets=preload("res://Detail/Streets.gd")
const Resort=preload("res://Spots/ResortWalk.gd")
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
var survey=preload("res://GIS/Store.gd").record("survey5")
var frontages=preload("res://Detail/Frontages.gd").new()

func setup(data):
	store=data
	grade.setup(store.routes.bridges)
	var seen={}
	for b in store.routes.bridges:
		if seen.has(b.id):continue
		seen[b.id]=true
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
		if d.has("snow_hall"):d.snow_hall.configure(q)
		if d.has("annex"):d.annex.configure(q)
		if d.has("resort"):d.resort.configure(q)
		if d.has("entrance"):d.entrance.configure(q)
		if d.has("quarter"):d.quarter.configure(q)

func climate(rain,ice):
	wet=rain
	snow=ice
	for d in tiles.values():
		d.mat.set_shader_parameter("wet",wet)
		d.mat.set_shader_parameter("snow",snow)

func background(id):
	var d=store.read_tile(id,true)
	mutex.lock()
	completed[id]=d
	mutex.unlock()

func _exit_tree():
	for task in tasks.values():WorkerThreadPool.wait_for_task_completion(task)
	for node in pool:node.free()

	for d in pending.values():
		if d.has("root"):d.root.free()

var pending={}
var timings=[]
var totals=[]
var measure=OS.get_environment("DD_MODE")!=""
func attach_tile(id,d):
	d.stage=0
	d.elapsed=0
	d.heads=[]
	pending[id]=d

func advance(id,d):
	var root=d.get("root")
	var base=d.get("base")
	match d.stage:
		0:
			d.base=Vector2(id.split(",")[0].to_int(),id.split(",")[1].to_int())*384.
			root=Node3D.new() if pool.is_empty() else pool.pop_back()
			root.name="District_"+id
			grade.foundations(id,d)
			Resort.prepare(d,id)
			d.root=root
			if id in ["2,1","7,2"]:
				d.entrance=Entrance.instantiate()
				root.add_child(d.entrance)
				d.entrance.prepare(d,id=="2,1")
			if id in Quarter.CELLS:
				d.quarter=Quarter.new()
				root.add_child(d.quarter)
				d.quarter.prepare(d,id)
			if id=="-4,-5" and int(d.b[0][0])==337028316:
				assert(d.parts[0][5]=="a2226ec8347b05c8" and d.parts[1][5]=="")
				d.parts=d.parts.slice(2)
				d.snow_posts=[]
				d.snow_hall=preload("res://Spots/SnowArena.gd").new()
				root.add_child(d.snow_hall)
			if id=="-4,-6" and int(d.b[0][0])==528608484:
				assert(d.parts[1][5]=="243bbcfd12a83cbe" and d.parts[2][5]=="2a2d4dc023c8dad1")
				d.parts=d.parts.slice(3)
				d.annex=preload("res://Spots/SnowArena.gd").new()
				root.add_child(d.annex)
			grade.prepare(id,d)
			var ground=Ground.ground(d,d.base,q)
			root.add_child(ground)
			d.mat=ground.material_override
			City.walls(d)
		1:
			var parts=d.parts
			d.parts=parts.slice(0,6)
			City.create(root,store,d,q)
			d.parts=parts.slice(6)
			if not d.parts.is_empty():return false
		2:
			d.prepared.clear()
			if d.batch.size():
				var batches=d.batch
				var key=batches.keys()[0]
				d.batch={key:batches[key]}
				Batch.create(root,store,d,base,q)
				batches.erase(key)
				d.batch=batches
				if batches.size():return false
			Batch.parked(root,store,d)
		3:
			if id=="-1,-1":
				d.mat.set_shader_parameter("aidas",true)
				d.landmark=Landmark.instantiate()
				root.add_child(d.landmark)
				d.landmark.setup(d,q,survey.street.get(id,[]))
		4:
			if d.has("snow_hall"):d.snow_hall.build(d,q)
			if d.has("annex"):d.annex.build_annex(d,q)
			if id in ["-1,-1","-1,-3","-2,-1","1,0","0,0","-2,-2","-1,0"]:
				d.resort=Resort.new()
				root.add_child(d.resort)
				d.resort.setup(id,survey,q)
			if d.has("entrance"):d.entrance.build(q,store.routes.signals)
			if d.has("quarter"):d.quarter.build(q,store.routes.signals)
			frontages.assign(id,d,survey)
			frontages.refresh(d,last,q)
		5:
			if id in survey.street or id in bridge_map:
				d.streets=Streets.new()
				root.add_child(d.streets)
				var rows=survey.street.get(id,[])
				if d.has("entrance"):rows=d.entrance.streets(rows)
				if d.has("quarter"):rows=rows.filter(func(a):return a[0]=="bus" or not Quarter.zone(Vector2(a[1],a[2])))
				d.streets.setup(d,rows,bridge_map.get(id,[]),last,q)
		6:
			Batch.lod(root,(base+Vector2(192,192)).distance_to(last)>370,q)
			d.mat.set_shader_parameter("fine",fine)
			d.mat.set_shader_parameter("wet",wet)
			d.mat.set_shader_parameter("snow",snow)
			if d.has("landmark"):d.landmark.configure(q)
			if d.has("snow_hall"):d.snow_hall.configure(q)
			if d.has("resort"):d.resort.configure(q)
			if d.has("streets"):d.streets.refresh(last,q)
			if d.has("entrance"):d.entrance.configure(q)
			if d.has("quarter"):d.quarter.configure(q)
			add_child(root)
			tiles[id]=d
			return true
	d.stage+=1
	return false

func drain(pos):
	var start=Time.get_ticks_usec()
	var priority=store.key(store.cell(pos))
	while not pending.is_empty():
		var id=priority if pending.has(priority) else pending.keys()[0]
		var d=pending[id]
		var stamp=Time.get_ticks_usec()
		var done=advance(id,d)
		d.elapsed+=Time.get_ticks_usec()-stamp
		if done:
			pending.erase(id)
			if measure:totals.append(d.elapsed)
		if Time.get_ticks_usec()-start>=3500:break
	if measure:timings.append(Time.get_ticks_usec()-start)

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
					if tiles[id].has("streets"):tiles[id].streets.refresh(pos,q)
				elif not tasks.has(id) and not pending.has(id):todo.append(id)
		# The Snow Arena hall extends far beyond its owner tile.
		if Rect2(-1369,-2003,398,241).grow(radius).has_point(pos) and not wanted.has("-4,-5"):
			wanted["-4,-5"]=radius
			if not tiles.has("-4,-5") and not pending.has("-4,-5") and not tasks.has("-4,-5"):todo.append("-4,-5")
		todo.sort_custom(func(a,b):return wanted[a]<wanted[b])
		for id in pending.keys():
			if wanted.has(id):continue
			if pending[id].has("root"):pending[id].root.free()
			pending.erase(id)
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
	while todo.size() and tasks.size()<2 and pending.size()<2:
		var id=todo.pop_front()
		if threaded:tasks[id]=WorkerThreadPool.add_task(background.bind(id))
		else:
			attach_tile(id,store.read_tile(id))
			break
	if pending.size():drain(pos)
	if ready_at(pos):fallback=height(pos)

func ready_at(p):
	return tiles.has(store.key(store.cell(p)))

func height(p):
	if p.length_squared()>15500.*15500.:return fallback
	return grade.surface(p)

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
	if tiles.has("-1,-1"):tiles["-1,-1"].landmark.steps(car)
	for d in tiles.values():
		if d.has("snow_hall") or Rect2(d.base,Vector2(384,384)).grow(90).has_point(car.pos):
			City.collide(d,car)
			if d.has("entrance"):d.entrance.contact(car)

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

