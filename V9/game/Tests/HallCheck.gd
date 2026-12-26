extends SceneTree
# Contact and short throttle probes, no prescribed movement inside each leg.
func _initialize():
	call_deferred("run")

func run():
	var g=load("res://Core/Main.tscn").instantiate()
	root.add_child(g)
	g.set_physics_process(false)
	g.cfg.traffic=false
	g.cfg.quality=0
	g.apply()
	g.travel(5)
	var failed=false
	for a in [[-1429,-1937,-1376.5,-1826.5],[-1376.5,-1826.5,-1344.5,-1760.5],[-1336,-1759.5,-1247.5,-1800.5],[-1084.5,-2048.5,-1013,-2039]]:
		var start=Vector2(a[0],a[1])
		var dir=start.direction_to(Vector2(a[2],a[3]))
		g.car.safe=start
		g.car.safe_yaw=atan2(dir.x,dir.y)
		g.reset()
		g.world.last=Vector2.INF
		for i in 1800:
			await process_frame
			if i>3 and g.loaded and g.world.tasks.is_empty() and not g.world.todo and not g.world.pending:break
		if not g.world.tiles.has("-4,-5") or not g.world.ready_at(start):
			push_error("Hall or test surface not loaded")
			quit(1)
			return
		var d=g.world.tiles["-4,-5"]
		if start.x==-1429:
			var pushed=0
			for post in d.snow_posts:
				g.car.pos=post[0]+Vector2(.42,.12)
				var p=g.car.pos
				g.world.collide(g.car)
				if p.distance_to(g.car.pos)>.1:pushed+=1
			var h=d.snow_hall
			print("HALL columns=",h.columns," contacts=",pushed," roof_above_ground=",h.floor_min," min_panel=",h.panel_min)
			if not h.columns or h.floor_min<0. or pushed!=h.columns+1 or d.snow_posts.size()!=h.columns+1:failed=true
			g.reset()
		g.touches[KEY_W]=true
		var peak=0.
		var old=0.
		for i in 240:
			g.world.surface(g.car)
			g._physics_process(1./90.)
			g.rig.update(1./90.,g.car,g.world,0,0.,0)
			var y=g.rig.position.y
			if i>1:peak=maxf(peak,absf(y-old))
			old=y
		g.touches.clear()
		var travel=start.distance_to(g.car.pos)
		print("THROTTLE ",start," distance=",travel," peak_dy=",peak)
		if travel<4 or peak>.08 or not is_finite(old):failed=true
	g.queue_free()
	await process_frame
	await process_frame
	quit(1 if failed else 0)
