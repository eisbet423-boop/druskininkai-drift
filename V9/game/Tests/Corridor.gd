extends SceneTree
func _initialize():
	call_deferred("run")
func ready(g):
	RenderingServer.render_loop_enabled=false
	for j in 1600:
		await process_frame
		if g.loaded and g.world.tasks.is_empty() and not g.world.todo and not g.world.pending and j>=3:
			RenderingServer.render_loop_enabled=true
			return
	assert(false,"Incomplete streaming")
func run():
	var g=load("res://Core/Main.tscn").instantiate()
	root.add_child(g)
	var mode=OS.get_environment("DD_MODE")
	g.cfg.quality=2 if mode=="" else mode.to_int()
	g.cfg.traffic=false
	g.cfg.adaptive=false
	g.cfg.model=2
	g.cfg.view=0
	g.cfg.time=0
	g.cfg.weather=0
	g.apply()
	g.hud.hide()
	g.set_physics_process(false)
	g.travel(13)
	var w=g.world
	var path=PackedVector2Array([Vector2(-41.5,-5.5),Vector2(-72,-19),Vector2(-135.5,-48.5),Vector2(-235.5,-99.5)])
	g.car.pos=path[0]
	await ready(g)
	for j in 4:await RenderingServer.frame_post_draw
	var begin=Time.get_ticks_usec()
	for j in 24:
		var s=j/8
		g.car.pos=path[s].lerp(path[s+1],float(j%8)/8.)
		g.car.yaw=(path[s+1]-path[s]).angle_to(Vector2.DOWN)
		await RenderingServer.frame_post_draw
	print("BENCH ",JSON.stringify({"mode":g.cfg.quality,"fps":24000000./(Time.get_ticks_usec()-begin),"static_MiB":OS.get_static_memory_usage()/1048576.,"attach_us":w.timings,"tile_us":w.totals,"size":str(root.size),"adapter":RenderingServer.get_video_adapter_name()}))
	await ready(g)
	g.queue_free()
	await process_frame
	await process_frame
	quit()
