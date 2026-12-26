extends SceneTree
const Quarter=preload("res://Spots/CircleKEntrance/Quarter/Quarter.gd")
func _initialize():
	call_deferred("run")

func wait_scene(g):
	for j in 1600:
		await process_frame
		if g.loaded and g.world.tasks.is_empty() and not g.world.todo and not g.world.pending:return
	push_error("Quarter streaming incomplete")
	quit(1)

func run():
	var g=load("res://Core/Main.tscn").instantiate()
	root.add_child(g)
	g.set_physics_process(false)
	g.cfg.traffic=false
	g.cfg.adaptive=false
	g.cfg.view=0
	g.cfg.time=0
	g.cfg.weather=0
	var bench=OS.get_environment("DD_BENCH")=="1"
	var modes=[OS.get_environment("DD_MODE").to_int()] if bench else [0,1,2,3,4]
	for mode in modes:
		g.cfg.quality=mode
		g.apply()
		for key in [KEY_0,KEY_8,KEY_9,KEY_6]:
			g.action(key)
			await wait_scene(g)
			for id in Quarter.CELLS:
				assert(g.world.tiles.has(id))
				var d=g.world.tiles[id]
				assert(d.quarter.get_child_count()>0 and d.mat.get_shader_parameter("quarter_plan"))
				for a in d.park:assert(not Quarter.parked_area(Vector2(a[0],a[2])))
			for j in 49:
				for row in [["1,0","2,0"],["1,1","2,1"]]:
					assert(g.world.tiles[row[0]].h[49*j+48]==g.world.tiles[row[1]].h[49*j])
				for row in [["1,0","1,1"],["2,0","2,1"]]:
					assert(g.world.tiles[row[0]].h[2352+j]==g.world.tiles[row[1]].h[j])
			if bench:break
			var start=g.car.pos
			g.touches[KEY_W]=true
			for i in 180:g._physics_process(1./90.)
			g.touches.clear()
			print("DRIVE ",mode," ",key," distance ",g.car.pos.distance_to(start))
			assert(g.car.pos.distance_to(start)>5.)
		if bench:
			g.action(KEY_8)
			await wait_scene(g)
			g.hud.hide()
			g.car.yaw=-2.065
			g.camera.focus(g.car)
			g.car.pos=Quarter.point(18,-2.)
			for i in 5:await RenderingServer.frame_post_draw
			var start=Time.get_ticks_usec()
			for i in 60:
				g.car.pos=Quarter.point(18.+i*2.,-2.)
				await RenderingServer.frame_post_draw
			print("MEASURE Q",mode," fps ",60e6/(Time.get_ticks_usec()-start)," MiB ",OS.get_static_memory_usage()/1048576.," screen ",root.size," scale ",root.scaling_3d_scale)
	g.travel(5) # Snow Arena lies beyond the ULTRA stream radius.
	await wait_scene(g)
	for id in Quarter.CELLS:assert(not g.world.tiles.has(id))
	print("QUARTER OK")
	g.queue_free()
	await process_frame
	await process_frame
	quit()
