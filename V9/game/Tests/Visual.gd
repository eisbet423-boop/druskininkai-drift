extends SceneTree
func _initialize():
	call_deferred("run")
func run():
	var game=load("res://Core/Main.tscn").instantiate()
	root.add_child(game)
	for id in [13,4,8,21]:
		game.travel(id)
		for frame in 1200:
			await process_frame
			if game.loaded and game.world.tasks.is_empty() and not game.world.todo and not game.world.pending and frame>3:break
		await RenderingServer.frame_post_draw
		var path=OS.get_environment("DD_CAPTURE")+"/place"+str(id)+".png"
		print("Capture ",path," tiles ",game.world.tiles.size())
		root.get_texture().get_image().save_png(path)
	quit()
