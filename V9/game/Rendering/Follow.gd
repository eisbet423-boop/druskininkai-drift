extends Camera3D
var orbit=0.
var pitch=0.
var hold=0.
var follow=0.
var zoom=1.
var establishing=[]
var remaining=0.
# Occluded straight rear views. Keep the vehicle on the surveyed centre line.
const ANGLE={"Dalija · Laisvės a.":67.,"Viešoji biblioteka":-40.,"Markiewicziaus vila · Šv. Jokūbo g. 17":-41.,"Mineral SPA Draugystė":16.,"Norfa XL · Vytauto g.":-23.,"Vynoteka · V. Krėvės g.":17.}
const VIEWS={"Laisvės aikštė":[-607,-698,-578,-688,4.4,6.84],"Vandens parkas":[-440,-1007,-436,-983,4.15,7.25],"AQUA · Nusileidimo takai":[-302,-994,-318,-954,9.3,11.],"Maxima XX · M. K. Čiurlionio g.":[519,275,506,303,2.71,3.05],"Atgimimo mokykla":[760,411,770,368,2.65,4.4],"Prekybos centras · IKI":[760,411,749,449,2.65,5.1],"A4 žiedas":[3022,823,3003,851,2.2,4.8],"Snow Arena":[-1470,-1641,-1246,-1838,54.,20.],"Vila Linksma · Miesto muziejus":[-471,-148,-456,-179,6.1,6.1],"Bažnyčia ir muziejus":[-394,-223,-349,-252,5.9,12.7],"Gerdašių bažnyčia":[-5913,6466,-5886,6460,5.7,6.85],"Baltosios Ančios HE":[-11400,3928,-11414,3951,5,4.3],"„Ryto“ gimnazija":[-1114,-505,-1083,-505,4.4,4.58],"Liškiavos mokykla":[3329,-10880,3344,-10854,4.8,5.11],"Švietimo centras":[382,198,401,163,4.9,5.72],"Miškų urėdija":[1392,769,1380,750,3.31,3.55],"Circle K · M. K. Čiurlionio g.":[886.1,492.8,878,521,2.7,3.8]}

func focus(car,place=null):
	orbit=0.
	pitch=0.
	hold=0.
	remaining=0.
	follow=car.yaw
	if place!=null:
		var t=place[4]
		if t:
			var dir=atan2(t[0]-car.pos.x,t[1]-car.pos.y)
			if cos(dir-car.yaw)<0:
				car.yaw+=PI
				follow=car.yaw
			orbit=wrapf(dir-car.yaw+deg_to_rad(ANGLE.get(place[0],0.)),-PI,PI)
			pitch=.035 if place[0] in ANGLE else t[2]
		establishing=VIEWS.get(place[0],[])
		if establishing:remaining=5.

func pan(delta,invert):
	remaining=0.
	orbit+=delta.x*.004*(-1 if invert in [2,3] else 1)
	pitch=clampf(pitch+delta.y*.003*(-1 if invert in [1,3] else 1),-.87,.55)
	hold=1.6

func update(dt,car,rig,world,mode):
	near=.08
	far=world.radius+45.
	var v=car.speed
	hold-=dt
	remaining-=dt
	if v>.4:remaining=0.
	if remaining>0 and mode==0:
		var a=establishing
		if world.ready_at(Vector2(a[0],a[1])):
			position=Vector3(a[0],world.height(Vector2(a[0],a[1]))+a[4],a[1])
			look_at(Vector3(a[2],world.height(Vector2(a[2],a[3]))+a[5],a[3]))
			return
	var slope=-rig.rotation.x
	var dir=car.yaw
	if mode==0:
		if hold<=0 and v>1:
			orbit=wrapf(orbit,-PI,PI)*exp(-dt*3.)
			pitch*=exp(-dt*3.)
		follow=lerp_angle(follow,dir+clampf(car.slip*.41+car.rate*.041,-.49,.49)*smoothstep(1.,9.,car.forward),1-exp(-dt*7.1))
		dir=follow+orbit
		var r=(7.55+minf(1.7,v*.038))*zoom
		var forward=Vector3(sin(dir),0,cos(dir))
		position=rig.position-forward*r+Vector3.UP*(2.92-r*pitch*.66-r*slope+minf(.6,v*.015))
		var eye=Vector2(position.x,position.z)
		var lower=rig.lower_lane or preload("res://Roads/Grade.gd").below(eye,Vector2(forward.x,forward.z),false)
		var ground=world.grade.contact(eye,lower)
		if lower:position.y=minf(position.y,ground+2.06)
		position.y=maxf(position.y,ground+1.2)
		look_at(rig.position+forward*3.+Vector3.UP*(1.15+3*slope+pitch*3.1))
	else:
		var dist=.06 if mode==1 else .85
		position=rig.position+Vector3(sin(dir)*dist,(1.6 if mode==1 else 1.29)+dist*slope,cos(dir)*dist)
		if mode==1:dir+=orbit
		look_at(position+Vector3(sin(dir),slope+(tan(pitch) if mode==1 else -.035),cos(dir)))
	fov=(56. if mode==0 else 74.)+minf(12.,v*.31)

