extends SceneTree
# Fixed 15 m/s trajectory on the road graph. Steering is prescribed so
# drift and tyre grip cannot change which samples are compared across builds.
func _initialize():
	call_deferred("run")

func run():
	var g=load("res://Core/Main.tscn").instantiate()
	root.add_child(g)
	g.set_process(false)
	g.set_physics_process(false)
	g.cfg.quality=0
	g.cfg.model=2
	g.cfg.traffic=false
	g.apply()
	var path=Curve2D.new()
	path.bake_interval=.1
	var coords=JSON.parse_string(FileAccess.get_file_as_string("res://Tests/grade_path.json"))
	for a in coords:path.add_point(Vector2(a[0],a[1]))
	var world=g.world
	var cache=OS.get_environment("DD_BASELINE")
	var n=floori(path.get_baked_length()*6.)
	var last=Vector2i(-200,-200)
	var crossings=0
	var y0=0.
	var old_dy=0.
	var worst=0.
	var jerk=0.
	var shocks=0
	var total=0.
	var abs_pitch=0.
	var worst_point=Vector2.ZERO
	var steps=[]
	var log=OS.get_environment("DD_TRACE")
	var file=FileAccess.open(log,FileAccess.WRITE) if log else null
	if file:file.store_line("metres,x,z,y,pitch_deg,dy_mm,d2_mm")
	for i in range(-30,n):
		var s=maxi(i,0)/6.
		var p=path.sample_baked(s)
		var heading=path.sample_baked(minf(path.get_baked_length(),s+1.6))-path.sample_baked(maxf(0.,s-1.6))
		if heading.length_squared()>.01:g.car.yaw=atan2(heading.x,heading.y)
		g.car.pos=p
		var cell=g.store.cell(p)
		if cell!=last:
			if i>0:crossings+=1
			last=cell
			# The alpha 8 height sampler reads active tiles. Supply its exact
			# pre-change height fields without instantiating the whole city.
			if cache:
				for x in range(-1,2):
					for z in range(-1,2):
						var c=cell+Vector2i(x,z)
						var id=g.store.key(c)
						if world.tiles.has(id) or not g.store.index.has(id):continue
						var f=cache+"/"+id+".base"
						var h=JSON.parse_string(FileAccess.get_file_as_string(f)).h if FileAccess.file_exists(f) else g.store.read_tile(id).h
						world.tiles[id]={"base":Vector2(c)*384.,"h":h}
		g.rig.update(1./90.,g.car,world,0,0.,0)
		var y=g.rig.position.y
		var dy=y-y0
		var acc=absf(dy-old_dy)
		if i>=2:
			if not is_finite(y):
				push_error("Missing surface")
				quit(1)
				return
			if acc>jerk:
				jerk=acc
				worst_point=p
			worst=maxf(absf(dy),worst)
			if acc>.01:shocks+=1
			total+=acc*acc
			steps.append(acc)
			abs_pitch=maxf(abs_pitch,absf(g.rig.rotation.x))
			if file:file.store_line("%.3f,%.3f,%.3f,%.4f,%.4f,%.3f,%.3f"%[s,p.x,p.y,y,rad_to_deg(g.rig.rotation.x),dy*1000.,acc*1000.])
		y0=y
		old_dy=dy
	steps.sort()
	print("PATH ",JSON.stringify({"distance_m":path.get_baked_length(),"tick_count":n,"borders":crossings,"max_dy":worst,"max_dd":jerk,"p99_dd":steps[floori(steps.size()*.99)],"rms_dd":sqrt(total/steps.size()),"over_10mm":shocks,"peak_pitch":rad_to_deg(abs_pitch),"peak_point":str(worst_point)}))
	if file:file.close()
	world.tiles.clear()
	g.queue_free()
	await process_frame
	await process_frame
	quit()
