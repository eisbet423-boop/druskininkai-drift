extends Node3D
var env=Environment.new()
var sky_mat=ProceduralSkyMaterial.new()
var sun=DirectionalLight3D.new()
var particles=CPUParticles3D.new()
var daylight=0
var weather=0
var hour=14.
var night=0.
var quality=2
var lamps=[]
var elapsed=0.
var entry_blend=0.
var clouds=NoiseTexture2D.new()

func setup():
	var we=WorldEnvironment.new()
	we.environment=env
	add_child(we)
	env.background_mode=Environment.BG_SKY
	env.sky=Sky.new()
	env.sky.sky_material=sky_mat
	env.sky.radiance_size=Sky.RADIANCE_SIZE_128
	env.ambient_light_source=Environment.AMBIENT_SOURCE_SKY
	env.reflected_light_source=Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode=Environment.TONE_MAPPER_ACES
	env.tonemap_exposure=.82
	env.fog_enabled=true
	env.fog_sky_affect=.26
	env.adjustment_enabled=true
	env.adjustment_saturation=1.09
	env.adjustment_contrast=1.075
	add_child(sun)
	sun.directional_shadow_mode=DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	sun.shadow_bias=.046
	sun.shadow_normal_bias=1.28
	sun.sky_mode=DirectionalLight3D.SKY_MODE_LIGHT_AND_SKY
	clouds.width=512
	clouds.height=640
	clouds.noise=FastNoiseLite.new()
	clouds.noise.noise_type=FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	clouds.noise.frequency=.022
	clouds.noise.fractal_octaves=6
	clouds.seamless=true
	clouds.color_ramp=Gradient.new()
	clouds.color_ramp.offsets=PackedFloat32Array([0.,.44,.58,.77,1.])
	clouds.color_ramp.colors=PackedColorArray([Color(1,1,1,0),Color(1,1,1,0),Color(.84,.9,.98,.17),Color(.97,.96,.93,.59),Color(1,1,1,.76)])
	sky_mat.sun_angle_max=8.
	sky_mat.sun_curve=.055
	add_child(particles)
	particles.emitting=false
	particles.local_coords=false
	particles.emission_shape=CPUParticles3D.EMISSION_SHAPE_BOX
	particles.emission_box_extents=Vector3(14,1,14)
	particles.lifetime=1.9
	particles.direction=Vector3(.1,-1,.05)
	particles.spread=5.
	for i in 8:
		var lamp=OmniLight3D.new()
		lamp.light_color=Color("ffdca8")
		lamp.light_energy=2.
		lamp.omni_range=20.
		lamp.visible=false
		add_child(lamp)
		lamps.append(lamp)

func configure(cfg,world):
	daylight=cfg.time
	weather=cfg.weather
	quality=cfg.quality
	hour=[15.75,17.55,23.,hour][daylight]
	sky_mat.sky_cover=clouds if quality>0 else null
	sun.shadow_enabled=(quality>=2) if cfg.shadows==0 else cfg.shadows==2
	sun.directional_shadow_max_distance=[30.,42.,68.,105.,155.][quality]
	env.ssao_enabled=cfg.effects and RenderingServer.get_current_rendering_method()=="forward_plus" and quality>=3
	env.glow_enabled=quality>=3 and cfg.effects
	env.glow_intensity=.28
	env.glow_hdr_threshold=1.4
	env.fog_density=(.009 if weather==3 else (.0042 if weather in [1,2] else .00108))*425./world.radius
	world.climate(1. if weather==1 else 0.,1. if weather==2 else 0.)
	var rain=weather==1
	particles.amount=[210,480,850,1200,1800][quality]
	var mesh=BoxMesh.new()
	mesh.size=Vector3(.018,.58,.018) if rain else Vector3(.057,.066,.057)
	var mat=StandardMaterial3D.new()
	mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.albedo_color=Color(.73,.84,1.,.4) if rain else Color(.97,.98,1.,.85)
	mesh.material=mat
	particles.mesh=mesh
	particles.gravity=Vector3(1.,-5.,0.) if rain else Vector3(.7,-.8,0.)
	particles.initial_velocity_min=17 if rain else 4
	particles.initial_velocity_max=22 if rain else 6
	particles.emitting=cfg.effects and weather in [1,2]
	update_light()

func update_light():
	var alt=sin((hour-6.)*PI/12.)
	night=1.-smoothstep(-.19,.16,alt)
	var gold=1.-smoothstep(.03,.56,absf(alt))
	var over=weather!=0
	var haze=Color("abc1cf").lerp(Color("f4b280"),gold*.76)
	if over:haze=Color("acbbc5")
	haze=haze.lerp(Color("405675"),night)
	sky_mat.sky_top_color=(Color("768898") if over else Color("3d71a1")).lerp(Color("132444"),night)
	sky_mat.sky_horizon_color=haze
	sky_mat.ground_horizon_color=haze
	sky_mat.ground_bottom_color=Color("5d6052").lerp(Color("202c43"),night)
	sky_mat.sky_curve=.23
	sky_mat.sky_cover_modulate=Color.WHITE.lerp(Color("111c35"),night)
	env.fog_light_color=haze
	env.fog_light_energy=lerpf(.80,.57,night)
	env.ambient_light_energy=lerpf(.37,.84,night)
	env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR if night>.02 else Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_color=Color("7194b8").lerp(Color("617380"),night)
	env.ambient_light_sky_contribution=1.-night*.83
	env.tonemap_exposure=.778+night*.194
	sun.light_energy=lerpf(.38 if over else .87,.205,night)
	sun.light_color=Color("ffe2b6").lerp(Color("ffb572"),gold).lerp(Color("9abaf5"),night)
	sun.rotation=Vector3(-maxf(.14,absf(alt)*1.14),-1.57+(hour-13.)*.18,0)

func step(dt,world,position3):
	sun.position=position3+Vector3.UP*30.
	particles.position=position3+Vector3.UP*(13. if weather==1 else 8.)
	if daylight==3:hour=fposmod(hour+dt*.035,24.)
	elapsed+=dt
	if elapsed<.24:return
	elapsed=0.
	if daylight==3:update_light()
	var here=Vector2(position3.x,position3.z)
	var mix_in=1.-smoothstep(70.,165.,minf(here.distance_to(Vector2(879,514)),here.distance_to(Vector2(3003,851))))
	if entry_blend>0. or mix_in>0.:
		update_light()
		sun.shadow_opacity=lerpf(1.,.51,mix_in)
		entry_blend=mix_in
		if daylight==0 and weather==0:
			sun.light_energy=lerpf(sun.light_energy,.63,mix_in)
			sun.light_color=sun.light_color.lerp(Color("fff3db"),mix_in)
			sun.rotation=Vector3(-.63,-.43,0).lerp(sun.rotation,1.-mix_in)
			sky_mat.sky_top_color=sky_mat.sky_top_color.lerp(Color("70849b"),mix_in*.64)
			env.adjustment_saturation=lerpf(1.09,.94,mix_in)
		else:env.adjustment_saturation=1.09
	for d in world.tiles.values():
		if d.has("quarter"):d.quarter.climate(night>.15)
		if d.has("entrance"):d.entrance.climate(night>.15)
	var candidates=[]
	if night>.12 and quality>0:
		for d in world.tiles.values():
			for a in d.lamps:
				var p=Vector3(a[0],a[1],a[2])
				if p.distance_squared_to(position3)<3200:candidates.append(p)
		candidates.sort_custom(func(a,b):return a.distance_squared_to(position3)<b.distance_squared_to(position3))
	for i in lamps.size():
		var lamp=lamps[i]
		lamp.visible=i<mini(quality*2,candidates.size())
		if lamp.visible:
			lamp.position=candidates[i]
			lamp.light_energy=night*3.65

