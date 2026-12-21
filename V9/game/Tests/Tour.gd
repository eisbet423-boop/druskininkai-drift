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
	for site in OS.get_environment("DD_VIEWS").split(","):
		var id=site.to_int()
		var model=id-100 if id>=100 else 2
		if model!=g.cfg.model:
			g.cfg.model=model
			g.apply()
		g.set_process(true)
		g.travel(13 if id>=100 else id)
		await ready(g)
		if id in [8,36] and OS.get_environment("DD_CLOSE")=="":
			g.camera.remaining=0.
			g.camera.update(.02,g.car,g.rig,g.world,0)
		g.set_process(false)
		var r=g.rig
		var cam=g.camera
		print(id," ",r.position," ",cam.position)
		for a in ([1,-1] if id>=100 else [0]):
			if a:
				cam.fov=43
				cam.position=r.global_transform*Vector3(3.9,1.32,5.75*a)
				cam.look_at(r.position+Vector3.UP*.69)
			await RenderingServer.frame_post_draw
			root.get_texture().get_image().save_png(prefix+"-"+site+("b" if a==-1 else "")+".png")
	g.queue_free()
	await process_frame
	await process_frame
	quit()
