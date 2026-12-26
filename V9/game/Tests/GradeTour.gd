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
	g.world.measure=true
	var prefix=OS.get_environment("DD_CAPTURE")
	var shots=[
		[58,865.5,508,902,534],
		[6,3088,744,3013.5,837],
		[13,-72,-19,-135.5,-48.5],
		[0,110.5,57.5,-12.5,6.5],
		[4,-474,-993,-409,-1004],
		[8,-309,-136,-346,-156],
		[1,-360,-163,-430,-199.5],
		[3,886.5,-1363.48,1080,-1246.02],
		[45,883,479,779,423],
		[5,-1429,-1937,-1560,-1812.5],
		[51,-1560,-1812.5,-1429,-1937],
		[35,-1084.5,-2048.5,-1013,-2039],
		[100,-1429,-1937,-1376.5,-1826.5],
		[101,-1376.5,-1826.5,-1344.5,-1760.5],
		[102,-1336,-1759.5,-1247.5,-1800.5],
		[31,-1013,-2039,-941.5,-2034.5]
	]
	if OS.get_environment("DD_CLOSE")=="1":
		shots=[[103,-1438,-1895,-1320,-1890],[104,-1274,-1930,-1344,-1800],[105,-1429,-1937,-1338,-1797]]
	for a in shots:
		g.set_process(true)
		var startpoint=Vector2(a[1],a[2])
		var finish=Vector2(a[3],a[4])
		var dir=startpoint.direction_to(finish)
		var dist=startpoint.distance_to(finish)
		g.travel(a[0] if not a[0] in [51,35,31,100,101,102,103,104,105] else 5)
		g.car.pos=(startpoint+finish)*.5
		await ready(g)
		g.set_process(false)
		var prev=0.
		var step=0.
		var pitch=0.
		var jump=0.
		var bump=0.
		var turn=0.
		var n=floori(dist*6.)
		var seam=0
		var cell=g.store.cell(startpoint)
		for j in range(-40,n+1):
			var p=startpoint+dir*(maxi(0,j)/6.)
			g.car.pos=p
			g.car.yaw=atan2(dir.x,dir.y)
			if not g.world.ready_at(p):
				push_error("Missing surface "+str(p))
				quit(1)
				return
			g.rig.update(1./90.,g.car,g.world,0,0.,g.cfg.quality)
			if cell!=g.store.cell(p):
				cell=g.store.cell(p)
				seam+=1
			var y=g.rig.position.y
			if j>1:
				jump=maxf(jump,absf(y-prev))
				bump=maxf(bump,absf(y-prev-step))
				turn=maxf(turn,absf(g.rig.rotation.x-pitch))
			step=y-prev
			pitch=g.rig.rotation.x
			prev=y
		print("DRIVE ",a[0]," ",n," ",seam," ",jump," ",bump," ",rad_to_deg(turn))
		var cam=g.camera
		g.rig.visible=false
		var eye=Vector3(startpoint.x,g.world.height(startpoint)+2.6,startpoint.y)
		var target=Vector3(finish.x,g.world.height(finish)+.8,finish.y)
		if a[0]==5:
			eye=Vector3(-1438,87,-2016)
			target=Vector3(-1194,40,-1885)
		if a[0]==35:
			eye=Vector3(-992,113,-1818)
			target=Vector3(-1157,43,-1897)
		if a[0]==31:
			eye=Vector3(-1047,34,-2043)
			target=Vector3(-1023,34,-1976)
		if a[0]==51:
			eye=Vector3(-1528,29,-1844)
			target=Vector3(-1368,39,-1815)
		if a[0]==100:
			eye=Vector3(-1438,32,-1895)
			target=Vector3(-1342,37,-1803)
		if a[0]==101:
			eye=Vector3(-1435,69,-1625)
			target=Vector3(-1270,36,-1819)
		if a[0]==102:
			eye=Vector3(-1314,23,-1736)
			target=Vector3(-1270,36,-1819)
		if a[0]==58:target=Vector3(879,4,530)
		if a[0]==103:
			eye=Vector3(-1378,26,-1875)
			target=Vector3(-1308,34,-1800)
		if a[0]==104:
			eye=Vector3(-1227,22,-1924)
			target=Vector3(-1325,37,-1803)
		if a[0]==105:
			eye=Vector3(-1402,39,-1925)
			target=Vector3(-1314,45,-1822)
		cam.position=eye
		cam.look_at(target)
		cam.fov=55
		if OS.get_environment("DD_GRID"):
			for id in ["2,1","7,2","1,0","1,1","2,0"]:
				if g.world.tiles.has(id):
					var out=FileAccess.open(OS.get_environment("DD_GRID")+"/"+id+".json",FileAccess.WRITE)
					out.store_string(JSON.stringify(g.world.tiles[id].h))
					out.close()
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
	g.world.totals.sort()
	if g.world.totals:
		print("ATTACH ",g.world.totals.size()," ",g.world.totals[g.world.totals.size()/2]," ",g.world.totals[floori(g.world.totals.size()*.95)])
	g.queue_free()
	await process_frame
	await process_frame
	quit()
