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
	var prefix=OS.get_environment("DD_CAPTURE")
	var shots=[
		[9,-607,6.45,-698,-578,8.3,-688,44],
		[3,973,1.85,-1309,1028,-2.25,-1277,52],
		[4,-440,-4.05,-1007,-436,-.85,-983,46],
		[16,-302,1,-994,-318,7,-954,46],
		[8,-399,5,-231,-350,14,-250,44],
		[36,-468,-.55,-155,-456,3.8,-179,44],
		[1,-480,1.6,-226,-454,3.8,-190,39],
		[21,539,3.4,277,520,4,311,42],
		[43,145,2.7,74,161,2.65,51,38],
		[0,-2,1.97,10.5,-26,.6,1,48],
		[6,3022,20.1,823,3003,22.4,851,41],
		[58,886.1,6.42,492.8,878,7.5,521,42]
	]
	for a in shots:
		var subset=OS.get_environment("DD_SUBSET")
		if subset and str(a[0]) not in subset.split(","):continue
		g.set_process(true)
		g.travel(a[0])
		await ready(g)
		g.set_process(false)
		var cam=g.camera
		g.rig.visible=false
		var eye=Vector3(a[1],a[2],a[3])
		var target=Vector3(a[4],a[5],a[6])
		cam.position=eye
		cam.look_at(target)
		cam.fov=a[7]
		print("SHOT ",a[0]," ",g.world.height(Vector2(a[4],a[6])))
		if prefix:
			for i in 2:await RenderingServer.frame_post_draw
			root.get_texture().get_image().save_png(prefix+"/spot-"+str(a[0])+".png")
		if OS.get_environment("DD_BENCH")=="1":
			for i in 5:await RenderingServer.frame_post_draw
			var start=Time.get_ticks_usec()
			for i in 20:
				cam.position=eye+cam.basis.x*(i*.15-1.42)
				cam.look_at(target)
				await RenderingServer.frame_post_draw
			var fps=20e6/(Time.get_ticks_usec()-start)
			var rss=-1.
			var f=FileAccess.open("/proc/self/status",FileAccess.READ)
			if f:
				for i in 64:
					var row=f.get_line()
					if row.begins_with("VmRSS:"):
						rss=float(row.trim_prefix("VmRSS:").strip_edges().get_slice(" ",0))/1024.
						break
			print("SITEBENCH ",g.cfg.quality," ",a[0]," ",fps," ",rss," ",OS.get_static_memory_usage()/1048576.," ",root.size," ",root.scaling_3d_scale)
	g.queue_free()
	await process_frame
	await process_frame
	quit()
