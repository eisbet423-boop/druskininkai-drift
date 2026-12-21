extends RefCounted

func ready(g):
	RenderingServer.render_loop_enabled=false
	for j in 1600:
		await g.get_tree().process_frame
		if g.loaded and g.world.tasks.is_empty() and not g.world.todo and not g.world.pending and j>=3:
			RenderingServer.render_loop_enabled=true
			return
	assert(false,"Incomplete streaming")

func run(g,mode,save):
	g.cfg.quality=mode
	g.cfg.shadows=0
	g.cfg.texture=0
	g.cfg.scale=0
	g.world.measure=true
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
	var frames=240 if save else 24
	var segment=frames/3
	for j in frames:
		var s=j/segment
		g.car.pos=path[s].lerp(path[s+1],float(j%segment)/segment)
		g.car.yaw=(path[s+1]-path[s]).angle_to(Vector2.DOWN)
		await RenderingServer.frame_post_draw
	var line=JSON.stringify({"frames":frames,"mode":g.cfg.quality,"fps":frames*1000000./(Time.get_ticks_usec()-begin),"static_MiB":OS.get_static_memory_usage()/1048576.,"attach_us":w.timings,"tile_us":w.totals,"size":str(g.get_tree().root.size),"adapter":RenderingServer.get_video_adapter_name()})
	print("BENCH ",line)
	await ready(g)
	if save:
		var file=FileAccess.open("user://"+g.prefs.PRESETS[mode]+".json",FileAccess.WRITE)
		if file:
			file.store_line(line)
			file.close()
		else:push_error("Benchmark save failed")
