extends Node3D
var store=preload("res://GIS/Store.gd").new()
var world=preload("res://World/Stream.gd").new()
var rig=preload("res://Vehicles/Rig.gd").new()
var car=preload("res://Physics/Drift.gd").new()
var camera=preload("res://Rendering/Follow.gd").new()
var sky=preload("res://Weather/Atmosphere.gd").new()
var traffic=preload("res://Traffic/Flow.gd").new()
var prefs=preload("res://Settings/Preferences.gd").new()
var cfg=prefs.values
var budget=preload("res://Optimization/Budget.gd").new()
var paused=false
var destination=13
var touches={}
var frames=0
var sound=preload("res://Audio/EngineSound.gd").new()
var fx=preload("res://Rendering/Tracks.gd").new()
var hud=preload("res://UI/Hud.gd").new()
var loaded=false
var testing=false

func _ready():
	for n in [world,rig,sky,traffic,camera,sound,fx]:add_child(n)
	camera.current=true
	world.setup(store)
	traffic.setup(store)
	sky.setup()
	apply()
	travel(destination)
	var layer=CanvasLayer.new()
	add_child(layer)
	layer.add_child(hud)
	hud.setup(self)
	# Exercise the packaged assets in the existing headless CI launch only.
	if OS.has_feature("template") and DisplayServer.get_name()=="headless" and OS.get_cmdline_user_args().is_empty():
		call_deferred("smoke_entrance")
	if not OS.has_feature("web") and DisplayServer.get_name()!="headless":
		for arg in OS.get_cmdline_user_args():
			if arg in ["bench=0","bench=1","bench=2"]:
				testing=true
				call_deferred("run_bench",arg.right(1).to_int())
				break

func run_bench(mode):
	await preload("res://Optimization/Corridor.gd").new().run(self,mode,true)
	get_tree().quit()

func apply():
	world.configure(cfg.quality,cfg.texture)
	budget.apply(get_viewport(),cfg.quality,cfg.scale)
	sky.configure(cfg,world)
	car.grip=cfg.grip*[1.,.86,.72,1.][cfg.weather]
	car.manual=cfg.manual
	traffic.enabled=cfg.traffic
	traffic.limit=[4,7,12,17,24][cfg.quality]
	if rig.chassis==null or cfg.model!=car.model:
		car.model=cfg.model
		rig.build(store,cfg.model,Color(cfg.colors[cfg.model]))
	rig.paint.albedo_color=Color(cfg.colors[cfg.model])

func travel(i):
	rig.last_contact=Vector2.INF
	traffic.clear()
	destination=i
	var place=store.routes.names[i]
	car.safe=Vector2(place[1],place[2])
	car.safe_yaw=place[3]+(PI if i==0 and sin(place[3])>0 else 0)
	car.reset()
	camera.focus(car,place)
	world.last=Vector2.INF
	loaded=false

func reset():
	rig.last_contact=Vector2.INF
	car.reset()
	camera.focus(car)
	traffic.clear()

func controller():
	var pads=Input.get_connected_joypads()
	return pads[0] if pads else -1

func action(key):
	if key==KEY_ESCAPE:
		paused=not paused
		budget.last_sample=0
		hud.show_menu(paused)
		return
	if paused:return
	if key!=0:camera.remaining=0.
	match key:
		KEY_C:
			cfg.view=(cfg.view+1)%3
			camera.focus(car)
		KEY_R:reset()
		KEY_L:rig.headlights=not rig.headlights
		KEY_Z:rig.tuning.signal_to(1)
		KEY_X:rig.tuning.signal_to(-1)
		KEY_H:rig.tuning.signal_to(2)
		KEY_Q:car.gear=maxi(1,car.gear-1)
		KEY_E:car.gear=mini(6,car.gear+1)
		KEY_M:cfg.mute=not cfg.mute
		KEY_N:travel(5)
		KEY_F3:cfg.diagnostics=not cfg.diagnostics
		KEY_1:travel(9)
		KEY_2:travel(4)
		KEY_3:travel(3)
		KEY_4:travel(36)
		KEY_5:travel(8)
		KEY_8,KEY_9:
			var stop=20 if key==KEY_8 else 45
			travel(stop)
			car.safe=Vector2(752.1,405.9)
			car.safe_yaw=-2.065
			car.reset()
			camera.focus(car)
			camera.establishing=camera.VIEWS[store.routes.names[stop][0]]
			camera.remaining=5.
		KEY_0:
			travel(58)
			car.safe=Vector2(849.9,429.2)
			car.safe_yaw=-.448
			car.reset()
			camera.focus(car)
			camera.establishing=[855.2,430.5,837.,464.,2.8,2.2]
			camera.remaining=5.
		KEY_F6,KEY_6:travel(58)
		KEY_F7,KEY_7:travel(6)
		KEY_F11:
			var full=DisplayServer.window_get_mode()==DisplayServer.WINDOW_MODE_FULLSCREEN
			DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED if full else DisplayServer.WINDOW_MODE_FULLSCREEN)

func _input(e):
	if e is InputEventKey and e.pressed and not e.echo:action(e.keycode)
	if e is InputEventJoypadButton and e.pressed:
		action({JOY_BUTTON_START:KEY_ESCAPE,JOY_BUTTON_Y:KEY_C,JOY_BUTTON_B:KEY_R,JOY_BUTTON_LEFT_SHOULDER:KEY_Q,JOY_BUTTON_RIGHT_SHOULDER:KEY_E}.get(e.button_index,0))
	if paused:return
	if e is InputEventMouseMotion and e.button_mask:camera.pan(e.relative,cfg.invert)
	if e is InputEventScreenDrag and e.position.y<get_viewport().get_visible_rect().size.y*.68:camera.pan(e.relative,cfg.invert)
	if e is InputEventMouseButton and e.pressed:
		if e.button_index==MOUSE_BUTTON_WHEEL_UP:camera.zoom=maxf(.55,camera.zoom-.08)
		if e.button_index==MOUSE_BUTTON_WHEEL_DOWN:camera.zoom=minf(1.9,camera.zoom+.08)

func held(a,b=0):
	return Input.is_physical_key_pressed(a) or (b!=0 and Input.is_physical_key_pressed(b)) or touches.get(a,false)

func _notification(what):
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and is_node_ready():
		touches.clear()
		if loaded and not paused:action(KEY_ESCAPE)
	if what==NOTIFICATION_WM_CLOSE_REQUEST and is_node_ready() and not testing:prefs.save()

func _physics_process(dt):
	if paused or not loaded or not world.ready_at(car.pos):return
	var steer=float(held(KEY_A,KEY_LEFT))-float(held(KEY_D,KEY_RIGHT))
	var gas=float(held(KEY_W,KEY_UP))
	var brake=float(held(KEY_S,KEY_DOWN))
	var lock=held(KEY_SPACE)
	var joy=controller()
	if joy>=0:
		var x=Input.get_joy_axis(joy,JOY_AXIS_LEFT_X)
		if absf(x)>.12:steer=-x
		gas=maxf(gas,Input.get_joy_axis(joy,JOY_AXIS_TRIGGER_RIGHT))
		brake=maxf(brake,Input.get_joy_axis(joy,JOY_AXIS_TRIGGER_LEFT))
		lock=lock or Input.is_joy_button_pressed(joy,JOY_BUTTON_A)
		var rot=Vector2(Input.get_joy_axis(joy,JOY_AXIS_RIGHT_X),Input.get_joy_axis(joy,JOY_AXIS_RIGHT_Y))
		if rot.length()>.17:camera.pan(rot*dt*720,cfg.invert)
	if Engine.get_physics_frames()%3==0:world.surface(car)
	car.step(dt,steer,gas,brake,lock)
	world.collide(car)
	rig.road_step(dt,car,world)
	if car.pos.length()>14997 or not store.index.has(store.key(store.cell(car.pos))):reset()

func _process(dt):
	sound.update(car,cfg,paused or not loaded)
	if paused:return
	world.update(car.pos)
	if not world.ready_at(car.pos):return
	if not loaded:
		loaded=true
		print("V9 READY ",store.routes.names[destination][0]," ",car.pos)
	dt=minf(dt,.10)
	traffic.update(dt,world,car)
	rig.update(dt,car,world,cfg.view,sky.night,cfg.quality)
	camera.update(dt,car,rig,world,cfg.view)
	sky.step(dt,world,rig.position)
	fx.step(car,rig,cfg.quality,cfg.effects,cfg.weather)
	frames+=1
	if frames>5:budget.sample(dt,get_viewport(),cfg.adaptive)


func smoke_entrance():
	for site in [13,58,6]:
		if site!=13:travel(site)
		for j in 35:
			await get_tree().process_frame
			if loaded:break
		if not loaded:
			push_error("Streaming timeout at site "+str(site))
			get_tree().quit(2)
			return
		if site==13:continue
		var cell="2,1" if site==58 else "7,2"
		var area=world.tiles.get(cell,{}).get("entrance")
		if not area or area.get_child_count()<9 or area.station!=(site==58) or not area.tile.mat.get_shader_parameter("plan"):
			push_error("Missing packaged entrance "+cell)
			get_tree().quit(3)
			return
		print("PACKED ENTRANCE OK ",site)
	action(KEY_8)
	for i in 40:
		await get_tree().process_frame
		if loaded and world.tiles.has("2,0") and world.tiles.has("1,1"):break
	for id in ["2,0","1,1"]:
		var sector=world.tiles.get(id,{}).get("quarter")
		if not sector or sector.get_child_count()<10 or not sector.tile.mat.get_shader_parameter("quarter_plan"):
			push_error("Missing packaged quarter "+id)
			get_tree().quit(4)
			return
	print("PACKED QUARTER OK ",car.pos)
	action(KEY_1)
	for j in 35:
		await get_tree().process_frame
		if loaded and world.tiles.has("-2,-2"):break
	var walk=world.tiles.get("-2,-2",{}).get("resort")
	if not walk or walk.get_child_count()<4 or destination!=9:
		push_error("Missing Laisves square")
		get_tree().quit(5)
		return
	print("PACKED WALK OK ",car.pos)
	action(KEY_N)
	for j in 45:
		await get_tree().process_frame
		if loaded and world.tiles.has("-4,-5"):break
	var hall=world.tiles.get("-4,-5",{}).get("snow_hall")
	if not hall or hall.columns!=32 or hall.floor_min<=0. or destination!=5:
		push_error("Missing or buried Snow Arena")
		get_tree().quit(6)
		return
	print("PACKED SNOW OK ",hall.columns," columns, roof clearance ",hall.floor_min)
