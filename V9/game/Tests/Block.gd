extends SceneTree
func _initialize():
	call_deferred("run")
func run():
	var game=load("res://Core/Main.tscn").instantiate()
	root.add_child(game)
	var mode=OS.get_environment("DD_MODE")
	game.cfg.quality=2 if mode=="" else mode.to_int()
	game.cfg.traffic=false
	game.cfg.adaptive=false
	game.cfg.model=2
	game.cfg.view=0
	game.cfg.time=0
	game.cfg.weather=0
	game.apply()
	game.hud.hide()
	game.travel(13)
	for frame in 1200:
		await process_frame
		if game.loaded and game.world.tasks.is_empty() and not game.world.todo and not game.world.pending and frame>3:break
	game.set_process(false)
	game.set_physics_process(false)
	var r=game.rig
	print("Start ",r.position," ",r.rotation," Cam ",game.camera.position)
	var begin=Time.get_ticks_msec()
	for frame in 7:await RenderingServer.frame_post_draw
	print("Static time (7 frames) ",Time.get_ticks_msec()-begin," RAM ",OS.get_static_memory_usage()," calls ",Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
	var prefix=OS.get_environment("DD_CAPTURE")
	root.get_texture().get_image().save_png(prefix+"-wide.png")
	var cam=game.camera
	cam.fov=43
	cam.position=r.global_transform*Vector3(3.65,1.30,5.55)
	cam.look_at(r.position+Vector3.UP*.72)
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png(prefix+"-car.png")
	cam.position=r.global_transform*Vector3(3.7,1.23,-5.7)
	cam.look_at(r.position+Vector3.UP*.67)
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png(prefix+"-back.png")
	cam.position=Vector3(-131.,-.48,-55.)
	cam.look_at(Vector3(-131.5,2.,-80.5))
	cam.fov=52
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png(prefix+"-shop.png")
	if OS.get_environment("DD_EXTRA")!="":
		game.cfg.time=2
		game.cfg.weather=1
		game.apply()
		game.action(KEY_H)
		game.car.braking=true
		r.update(.05,game.car,game.world,0,game.sky.night,game.cfg.quality)
		game.sky.step(.25,game.world,r.position)
		game.camera.update(.05,game.car,r,game.world,0)
		game.sky.particles.preprocess=1.6
		game.sky.particles.restart()
		for i in 4:await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(prefix+"-rain.png")
		game.hud.show()
		game.action(KEY_ESCAPE)
		for i in 3:await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(prefix+"-menu.png")
		var swap=game.hud.panel.get_child(0).get_child(0).get_child(2)
		swap.pressed.emit()
		for i in 2:await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_png(prefix+"-settings.png")
	quit()
