extends SceneTree
func _initialize():
	call_deferred("run")
func run():
	var g=load("res://Core/Main.tscn").instantiate()
	root.add_child(g)
	g.set_physics_process(false)
	g.cfg.traffic=false
	g.cfg.adaptive=false
	g.cfg.quality=0
	g.apply()
	var count=0
	var collisions=[]
	for i in g.store.routes.names.size():
		g.travel(i)
		for j in 1400:
			await process_frame
			if g.loaded and g.world.ready_at(g.car.pos):break
		if not g.loaded or not is_finite(g.world.height(g.car.pos)):
			push_error("Missing or invalid site "+str(i))
			quit(1)
			return
		var d=g.world.tiles[g.store.key(g.store.cell(g.car.pos))]
		var p=g.car.pos
		g.world.collide(g.car)
		print("SITE ",i," ",g.store.routes.names[i][0]," loaded ",d.b.size()," buildings, collision shift ",p.distance_to(g.car.pos))
		if p.distance_to(g.car.pos)>.01:collisions.append(i)
		count+=1
	for j in 900:
		await process_frame
		if not g.world.todo and not g.world.pending and not g.world.tasks:break
	g.queue_free()
	await process_frame
	await process_frame
	print("SITE_COUNT ",count," START_COLLISIONS ",collisions)
	quit(0 if not collisions else 1)
