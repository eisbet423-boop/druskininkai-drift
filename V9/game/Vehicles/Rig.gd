extends Node3D
var chassis
var wheels=[]
var mats={}
var beams=[]
var exterior
var hood
var headlights=false
var paint
var shadow
var tuning
var suspension=Vector3.ZERO
var tilt=Vector3.ZERO

func group(parent,label):
	var n=Node3D.new()
	n.name=label
	parent.add_child(n)
	return n

func build(store,model,color):
	last_contact=Vector2.INF
	for n in get_children():n.free()
	name="carRoot"
	wheels.clear()
	mats.clear()
	beams.clear()
	var spec=store.record("car"+str(model))
	chassis=group(self,"chassisGroup")
	exterior=group(chassis,"exterior")
	hood=group(chassis,"bonnet")
	for i in range(1,5):
		for m in spec[i]:
			var g=store.mesh(m)
			var mat=g.surface_get_material(0)
			if not mats.has(m[0]):
				mats[m[0]]=mat
				if m[0]=="paint":
					paint=mat
					mat.clearcoat_enabled=true
					mat.clearcoat=.85
					mat.clearcoat_roughness=.14
					mat.albedo_color=color
				if m[0] in ["tail","brake","DRL","reverse","projectorLens","headlampGlow","tailGlow"]:
					mat.emission_enabled=true
					mat.emission=Color("ff1120") if m[0] in ["tail","brake","tailGlow"] else Color("deefff")
				if m[0]=="tire":
					var noise=NoiseTexture2D.new()
					noise.width=128
					noise.height=128
					noise.noise=FastNoiseLite.new()
					noise.noise.frequency=.48
					noise.as_normal_map=true
					mat.normal_enabled=true
					mat.normal_texture=noise
					mat.normal_scale=.16
			g.surface_set_material(0,mats[m[0]])
			m.append(g)
			if i<=2:add_part(exterior if i==1 else hood,m)
	for i in 4:
		var r=spec[0][i]
		var hub=group(self,"wheelRig"+str(i))
		hub.position=Vector3(r[0],r[1],r[2])
		var pivot=group(hub,"steerCamberPivot")
		var spin=group(pivot,"spinGroup")
		for m in spec[3]:add_part(spin,m).scale.x=r[3]
		for m in spec[4]:add_part(pivot,m).scale.x=r[3]
		wheels.append([hub,pivot,spin,r[1],r[3]])
	for side in [-1,1]:
		var light=SpotLight3D.new()
		light.position=Vector3(.58*side,.61,2.24)
		light.rotation=Vector3(-.14,PI+side*.07,0)
		light.spot_range=36
		light.spot_angle=28
		light.light_energy=3.1
		light.light_color=Color("d4e5ff")
		chassis.add_child(light)
		beams.append(light)
	shadow=MeshInstance3D.new()
	shadow.mesh=PlaneMesh.new()
	shadow.mesh.size=Vector2(2.42,5.)
	var sm=ShaderMaterial.new()
	sm.shader=Shader.new()
	sm.shader.code="shader_type spatial;render_mode unshaded,depth_draw_never;void fragment(){vec2 p=abs(UV*2.-1.);ALBEDO=vec3(.014,.019,.025);ALPHA=.62*(1.-smoothstep(.59,1.,max(p.x,p.y)));}"
	shadow.material_override=sm
	shadow.position.y=.044
	shadow.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(shadow)
	tuning=preload("res://Detail/Clubsport.gd").new()
	tuning.setup(self,model)
	tilt=Vector3.ZERO
	suspension=Vector3.ZERO

func add_part(parent,m):
	var n=MeshInstance3D.new()
	n.mesh=m[-1]
	n.name=m[0]
	parent.add_child(n)
	if m[4]<1:n.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return n

var last_contact=Vector2.INF
var plane_rate=0.
var lower_lane=false
var last_heading=INF
var support=Vector3.ZERO
var velocity=Vector3.ZERO
var contacts=PackedFloat32Array([0.,0.,0.,0.])

func road_step(dt,car,world):
	var f=Vector2(sin(car.yaw),cos(car.yaw))
	var l=Vector2(f.y,-f.x)
	var p=car.pos
	var jump=last_contact==Vector2.INF or last_contact.distance_squared_to(p)>64.
	var dir=f if jump or last_contact.distance_squared_to(p)<.00001 else last_contact.direction_to(p)
	if jump:lower_lane=false
	if jump or absf((p-Vector2(-320,-1020.5)).dot(Vector2(.247,.969)))>8.5 or lower_lane:
		lower_lane=preload("res://Roads/Grade.gd").below(p,dir,lower_lane)
	var zf=wheels[0][0].position.z
	var zr=wheels[2][0].position.z
	for i in 4:
		var hub=wheels[i][0].position
		var point=p+f*hub.z+l*hub.x
		contacts[i]=world.grade.contact(point,lower_lane)
	var front=(contacts[0]+contacts[1])*.5
	var rear=(contacts[2]+contacts[3])*.5
	var along=(front-rear)/(zf-zr)
	var across=0.
	for i in [0,2]:
		across+=.5*(contacts[i]-contacts[i+1])/(wheels[i][0].position.x-wheels[i+1][0].position.x)
	var goal=Vector3(atan(-along),front-along*zf+.02,atan(across))
	if jump:
		support=goal
		plane_rate=0.
		velocity=Vector3.ZERO
	else:
		# Analytic critical spring. Vertical motion follows the tangent velocity
		# on hills, without integrating road noise into longitudinal speed.
		var speed=(p-last_contact)/maxf(.0001,dt)
		# Predict the uphill component over the rolling contact patch.
		# A sudden change of tangent at a corner must not prescribe an
		# instantaneous change in the vertical velocity of the whole mass.
		var tangent=clampf(speed.dot(f)*along+speed.dot(l)*across,-12.,12.)
		plane_rate=lerpf(plane_rate,tangent,1.-exp(-dt*12.5))
		var feed=Vector3(0,plane_rate,0)
		var omega=34.
		var t=minf(dt,.05)
		var err=support-goal+feed*t
		var c=velocity-feed+omega*err
		var decay=exp(-omega*t)
		support=goal+(err+t*c)*decay
		velocity=feed+(velocity-feed-omega*t*c)*decay
	last_contact=p
	last_heading=car.yaw

func update(dt,car,world,mode,night,q):
	var p=car.pos
	if last_contact!=p or last_heading!=car.yaw:road_step(dt,car,world)
	position=Vector3(p.x,support.y,p.y)
	rotation_order=EULER_ORDER_YXZ
	rotation=Vector3(support.x,car.yaw,support.z)
	var target=Vector3(clampf(-car.longitudinal*.004,-.055,.065),0.,clampf(car.lateral*.004,-.078,.078))
	var slices=clampi(ceili(dt*90.),1,12)
	for step in slices:
		var sub=dt/slices
		suspension+=((target-tilt)*177.-suspension*15.8)*sub
		tilt+=suspension*sub
	chassis.rotation=tilt
	tuning.step(dt,car,night,q)
	exterior.visible=mode==0
	hood.visible=mode==2
	for i in 4:
		var w=wheels[i]
		var hub=w[0]
		hub.visible=mode==0
		var gap=contacts[i]-(global_transform*Vector3(hub.position.x,0,hub.position.z)).y
		hub.position.y=w[3]+clampf(gap+.02,-.135,.135)
		var a=atan2(sin(car.steer),cos(car.steer)-hub.position.x/(2*wheels[0][0].position.z)*sin(car.steer)) if i<2 else 0.
		w[1].rotation=Vector3(0,a,w[4]*(.032 if i<2 else .019)+a*.049)
		if i<2 or not car.hand:w[2].rotation.x=fmod(w[2].rotation.x+dt*(car.forward-car.rate*hub.position.x)/w[3],TAU)
	var glow=clampf(absf(car.slip),0,1)*.52
	for key in ["tail","brake","reverse","DRL","projectorLens","headlampGlow","tailGlow"]:
		if not mats.has(key):continue
		var intensity=.0
		match key:
			"tail","tailGlow":intensity=.52+night*.9+glow
			"brake":intensity=3. if car.braking else .025
			"reverse":intensity=1.9 if car.forward<-.5 else 0.
			_:intensity=.7+night*1.5+glow
		mats[key].emission_energy_multiplier=intensity
	for beam in beams:beam.visible=(night>.42 or headlights) and q>0

