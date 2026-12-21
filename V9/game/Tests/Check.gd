extends SceneTree
var failures=[]
func check(ok,msg):
	if not ok:
		failures.append(msg)
		push_error(msg)
func _initialize():
	call_deferred("run")
func run():
	var sim=preload("res://Physics/Drift.gd")
	var a=sim.new()
	var b=sim.new()
	b.paved=false
	for i in 450:
		for car in [a,b]:car.step(1./90.,0.,1.,0.,false)
	check(a.speed>20 and is_equal_approx(a.speed,b.speed),"Grass power")
	print("Road and grass 5s ",a.speed," ",b.speed)
	for i in 270:
		for car in [a,b]:car.step(1./90.,1. if i<95 else 0.,1.,0.,i<70)
	check(a.score>0 and b.score==0,"Score limited to pavement")
	print("Score road/grass ",a.score," ",b.score)
	a.reset()
	for i in 100:a.step(1./90.,0.,0.,1.,false)
	check(a.forward< -2,"Reverse")
	a.reset()
	check(a.vel==Vector2.ZERO and a.pos==a.safe,"Reset")
	var game=load("res://Core/Main.tscn").instantiate()
	root.add_child(game)
	var store=game.store
	check(store.index.size()==4935,"Missing tiles")
	check(store.routes.names.size()==59 and store.routes.edges.size()==20793,"Routes")
	var seen={}
	for place in store.routes.names:
		var p=Vector2(place[1],place[2])
		var id=store.key(store.cell(p))
		check(store.index.has(id),place[0]+" tile")
		check(absf(place[7]-(place[6]-23.98)*65490)<.001 and absf(place[8]-(54.015-place[5])*111315)<.001,place[0]+" origin")
		if not seen.has(id):
			var t=store.read_tile(id)
			check(t.h.size()==625 and not t.im.is_empty(),"Ground "+id)
			seen[id]=true
	print("59 places / ",seen.size()," distinct spawn tiles, ",store.routes.bridges.size()," bridges")
	for i in 5:
		game.cfg.quality=i
		game.cfg.weather=i%4
		game.cfg.time=i%4
		game.cfg.model=i%4
		game.apply()
		var t=game.rig.tuning
		check(t.refinements.size()==5 and t.repeaters.size()==2,"Kit for model "+str(i%4))
		t.signal_to(2)
		game.car.braking=true
		t.step(.11,game.car,0,i)
		check(t.wing_brake.emission_energy_multiplier>2. and t.repeaters[1].emission_energy_multiplier>1.,"Brake and indicators")
		t.signal_to(2)
		game.car.braking=false
		check(game.rig.wheels.size()==4 and game.rig.chassis!=null,"Rig")
		check(game.rig.wheels[0][1].get_child_count()>=2,"Brake caliper")
	game.cfg.model=2
	game.cfg.quality=0
	game.apply()
	game.world.threaded=false
	for i in 240:
		await process_frame
		if game.loaded:break
	check(game.loaded,"Scene")
	var tile=game.world.tiles["-1,-1"]
	var survey=game.world.survey
	check(survey.palette["1,0#21"].edge==1 and survey.palette["-1,-3#2"].edge==null,"Photo identity")
	check(survey.facades["-1,-1#10"]["9"][0]==-119.5,"Aidas wall")
	check(tile.has("streets") and tile.has("resort"),"City detail")
	var probe=sim.new()
	probe.pos=Vector2(-131.5,-80.5)+Vector2(.894427,.447214)*2.06+Vector2(-.447214,.894427)*3.81
	var before=probe.pos
	tile.landmark.steps(probe)
	check(probe.pos.distance_to(before)>.1,"Aidas stairs")
	check(tile.landmark.get_child_count()>20 and tile.built.is_empty(),"Aidas POTATO")
	game.cfg.quality=2
	game.cfg.scale=2
	game.cfg.shadows=1
	game.cfg.texture=1
	game.cfg.weather=1
	game.apply()
	game.world.update(game.car.pos)
	check(not tile.built.is_empty() and not game.world.fine,"Procedural LOD")
	check(game.budget.scale_cap==.75 and not game.sky.sun.shadow_enabled,"Quality overrides")
	check(is_equal_approx(game.car.grip,game.cfg.grip*.86),"Rain grip")
	game.action(KEY_Z)
	var tune=game.rig.tuning
	tune.step(.1,game.car,0,2)
	check(tune.indicator.get_shader_parameter("left_light")>1. and tune.indicator.get_shader_parameter("right_light")<1.,"Left signal")
	game.action(KEY_H)
	tune.step(.1,game.car,0,2)
	check(tune.indicator.get_shader_parameter("right_light")>1.,"Hazards")
	tune.step(.34,game.car,0,2)
	check(tune.indicator.get_shader_parameter("left_light")<1.,"Signal period")
	game.cfg.quality=0
	game.cfg.weather=0
	game.apply()
	game.world.update(game.car.pos)
	check(tile.built.is_empty(),"Drop fine layers")
	game.action(KEY_C)
	check(game.cfg.view==1,"Camera")
	game.action(KEY_ESCAPE)
	check(game.paused and game.hud.panel.visible,"Menu")
	game.paused=false
	game.hud.panel.hide()
	game.touches[KEY_W]=true
	var start=game.car.pos
	for i in 180:game._physics_process(1./90.)
	game.touches.clear()
	check(start.distance_to(game.car.pos)>5,"Spawn collision")
	print("2s driving ",start.distance_to(game.car.pos)," m")
	game.action(KEY_R)
	check(game.car.vel==Vector2.ZERO,"Keyboard reset")
	var old=game.car.pos
	var seam=Vector2(-1.,-60.)
	game.world.update(seam)
	for i in 240:
		game.world.update(seam)
		if game.world.ready_at(seam) and game.world.ready_at(seam+Vector2(2,0)):break
	check(game.world.ready_at(seam) and game.world.ready_at(seam+Vector2(2,0)),"Seam streaming")
	check(absf(game.world.height(seam)-game.world.height(seam+Vector2(2,0)))<2.,"Terrain seam")
	game.car.pos=old
	for place in [5,7,0,13]:
		game.travel(place)
		for i in 240:
			await process_frame
			if game.loaded:break
		check(game.loaded,"Travel "+str(place))
		check(game.world.tiles.size()<10,"Streaming budget")
	print("Headless static bytes ",OS.get_static_memory_usage()," peak ",OS.get_static_memory_peak_usage())
	print("RESULT ",failures)
	quit(0 if failures.is_empty() else 1)

