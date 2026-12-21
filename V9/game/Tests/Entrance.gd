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
	for site in [58,6]:
		g.set_process(true)
		g.travel(site)
		await ready(g)
		var d=g.world.tiles["2,1" if site==58 else "7,2"]
		assert(d.has("entrance") and d.entrance.grade==g.cfg.quality)
		assert(d.entrance.station==(site==58) and d.entrance.get_child_count()>8)
		if DisplayServer.get_name()=="headless":
			print("SPOT OK ",site," ",d.entrance.get_child_count())
			continue
		if OS.get_environment("DD_BENCH")=="1":
			var a=Vector2(850,466) if site==58 else Vector2(3042,793)
			var b=Vector2(896,499) if site==58 else Vector2(3017,829)
			g.camera.remaining=0.
			g.camera.orbit=0.
			g.camera.pitch=0.
			g.car.yaw=atan2(b.x-a.x,b.y-a.y)
			g.camera.follow=g.car.yaw
			g.car.pos=a
			for i in 5:await RenderingServer.frame_post_draw
			var start=Time.get_ticks_usec()
			for i in 36:
				g.car.pos=a.lerp(b,(i+1)/36.)
				await RenderingServer.frame_post_draw
			print("SPOT ",site," Q",mode," fps=",36e6/(Time.get_ticks_usec()-start)," MiB=",OS.get_static_memory_usage()/1048576.," screen=",root.size," scale=",root.scaling_3d_scale)
			continue
		g.set_process(false)
		var cam=g.camera
		g.rig.visible=false
		var shots=[["pump",886.1,492.8,2.7,191.,2.,47.],["junction",838.6,456.3,2.75,137.,2.,47.],["shop",883.,512.,1.8,209.,3.,52.],["field",917.,521.,8.,264.,-6.,53.]] if site==58 else [["gate",3022.,823.,2.2,215.,3.,40.],["a4",3041.,794.,2.55,215.,1.,44.],["loop",3029.,824.,28.,225.,-36.,51.]]
		for a in shots:
			cam.position=Vector3(a[1],g.world.height(Vector2(a[1],a[2]))+a[3],a[2])
			cam.rotation=Vector3(deg_to_rad(a[5]),-deg_to_rad(a[4]),0)
			cam.fov=a[6]
			for i in 2:await RenderingServer.frame_post_draw
			root.get_texture().get_image().save_png(prefix+"/"+a[0]+".png")
		g.rig.visible=true
		g.camera.focus(g.car,g.store.routes.names[site])
		g.camera.update(.01,g.car,g.rig,g.world,0)
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(prefix+"/start"+str(site)+".png")
	g.queue_free()
	await process_frame
	await process_frame
	quit()
