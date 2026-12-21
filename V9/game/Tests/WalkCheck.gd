extends SceneTree

func _initialize():
	call_deferred("run")

func run():
	var g=load("res://Core/Main.tscn").instantiate()
	root.add_child(g)
	g.set_physics_process(false)
	g.cfg.traffic=false
	g.cfg.adaptive=false
	g.cfg.quality=0
	g.apply()
	var total=0
	for row in [[KEY_1,9,"-2,-2"],[KEY_2,4,"-1,-3"],[KEY_3,3,"2,-4"],[KEY_4,36,"-2,-1"],[KEY_5,8,"-1,-1"],[0,21,"1,0"],[0,43,"0,0"]]:
		if row[0]:g.action(row[0])
		else:g.travel(row[1])
		for i in 2000:
			await process_frame
			if g.loaded and g.world.tiles.has(row[2]) and g.world.todo.is_empty() and not g.world.pending and not g.world.tasks:break
		if not g.loaded or not g.world.tiles.has(row[2]) or g.destination!=row[1]:
			push_error("Missing tile or wrong destination "+str(row))
			quit(1)
			return
		var d=g.world.tiles[row[2]]
		var group=d.streets if row[1]==3 else d.resort
		var counts=[]
		for level in 4:
			if row[1]==3:group.refresh(g.car.pos,level)
			else:group.configure(level)
			var count=0
			for ob in group.get_children():
				if ob is MultiMeshInstance3D and ob.visible:
					if ob.get_meta("tier",0)>level:
						push_error("LOD leak")
						quit(1)
						return
					count+=ob.multimesh.instance_count
			if count==0 or (level and count<=counts[-1]):
				push_error("Missing LOD in "+str(row)+str(counts))
				quit(1)
				return
			counts.append(count)
			total+=1
		print("WALK LOD ",row[1]," ",counts)
	print("WALK OK ",total)
	g.queue_free()
	await process_frame
	await process_frame
	quit()
