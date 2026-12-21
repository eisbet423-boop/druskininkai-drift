extends SceneTree
func _initialize():
	call_deferred("run")
func run():
	var g=load("res://Core/Main.tscn").instantiate()
	root.add_child(g)
	var mode=OS.get_environment("DD_MODE")
	await preload("res://Optimization/Corridor.gd").new().run(g,2 if mode=="" else mode.to_int(),false)
	g.queue_free()
	await process_frame
	await process_frame
	quit()
