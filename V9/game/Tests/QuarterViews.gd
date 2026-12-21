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
	g.travel(45)
	g.car.pos=Vector2(760,409)
	await ready(g)
	g.set_process(false)
	var cam=g.camera
	g.rig.visible=false
	var shots=[["senukai",760.,411.,2.65,196.,4.,60.],["school",760.,411.,2.65,13.,2.,47.],["road",760.,411.,2.65,298.,1.,49.],["junction",838.6,456.3,2.75,298.,1.,47.],["iki",706.,380.,2.6,201.,6.,59.],["veisieju",853.,431.,2.6,205.,2.,48.],["yard",785.,409.,39.,267.,-35.,52.],["circle",838.6,456.3,2.75,137.,2.,47.]]
	for a in shots:
		cam.position=Vector3(a[1],g.world.height(Vector2(a[1],a[2]))+a[3],a[2])
		cam.rotation=Vector3(deg_to_rad(a[5]),-deg_to_rad(a[4]),0)
		cam.fov=a[6]
		for i in 2:await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(prefix+"/"+a[0]+".png")
	g.queue_free()
	await process_frame
	await process_frame
	quit()
