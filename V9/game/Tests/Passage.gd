extends SceneTree
# The two polylines intersect in plan. They must never exchange contact layers.
func _initialize():
	call_deferred("run")
func run():
	var g=load("res://Core/Main.tscn").instantiate()
	root.add_child(g)
	g.set_physics_process(false)
	g.set_process(false)
	var failures=0
	for k in 4:
		var low=k<2
		var u=Vector2(-310,-1034) if low else Vector2(-320,-1020.5)
		var v=Vector2(-305,-1011) if low else Vector2(-130,-1069)
		var a=u if k%2==0 else v
		var b=v if k%2==0 else u
		var dir=a.direction_to(b)
		var n=ceili(a.distance_to(b)*6.)
		g.rig.last_contact=Vector2.INF
		var peak=0.
		var old=0.
		var dev=0.
		for i in range(-20,n+1):
			var p=a.lerp(b,maxf(i,0.)/n)
			g.car.pos=p
			g.car.yaw=atan2(dir.x,dir.y)
			g.rig.update(1./90.,g.car,g.world,0,0.,0)
			if low!=g.rig.lower_lane:failures+=1
			var y=g.rig.position.y
			if i>0:peak=maxf(peak,absf(y-old))
			old=y
			var goal=g.world.grade.soil(p) if low else g.world.grade.surface(p)
			dev=maxf(dev,absf(y-goal-.02))
		if peak>.065 or dev>.22:failures+=1
		print("PASS ",k," ",n," peak_dy=",peak," plane_delta=",dev)
	print("PASSAGE failures=",failures)
	g.queue_free()
	await process_frame
	await process_frame
	quit(1 if failures else 0)
