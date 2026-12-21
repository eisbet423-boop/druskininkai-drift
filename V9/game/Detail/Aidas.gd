extends Node3D
const Kit=preload("res://Detail/Kit.gd")
const Trees=preload("res://Detail/Grove.gd")
const Ground=preload("res://Roads/Terrain.gd")
var k
var rng=RandomNumberGenerator.new()
var glazing=ShaderMaterial.new()
var height_grid
const INK="212e38"
const ALLY="81878a"
const ORIGIN=Vector3(-131.5,-3.16,-80.5)
const ALIGN=Transform3D(Basis(Vector3.UP,-.463647609),ORIGIN)
const ROAD=Vector2(-135.5,-48.5)

func signboard(s,x,y,z,width,height,color,glow=.34,tier=0):
	var text=TextMesh.new()
	text.text=s
	text.font=ThemeDB.fallback_font
	text.font_size=74
	text.depth=.036
	text.pixel_size=.01
	var bounds=text.get_aabb()
	var ob=MeshInstance3D.new()
	ob.mesh=text
	var mat=StandardMaterial3D.new()
	mat.albedo_color=Color(color)
	mat.metallic=.16
	mat.roughness=.29
	mat.emission_enabled=true
	mat.emission=Color(color)
	mat.emission_energy_multiplier=glow
	ob.material_override=mat
	ob.transform=k.frame*Transform3D(Basis.IDENTITY.scaled(Vector3(width/bounds.size.x,height/bounds.size.y,1)),Vector3(x,y,z))
	ob.set_meta("tier",tier)
	ob.visibility_range_end=132 if tier==0 else 67
	ob.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(ob)

func setup(d,q,street_data):
	height_grid=d.h
	rng.seed=565363908
	k=Kit.new(self)
	glazing.shader=preload("res://Detail/Facade.gdshader")
	k.finishes.mirror=glazing
	k.frame=ALIGN
	# 565363908. The old foundation was exposed above grade near the entrance.
	k.box(0,-.28,.29,26.94,1.15,.43,"4c5051")
	k.box(0,6.12,.29,26.92,12.05,.23,INK,"metal")
	var w=26.84/17
	for i in 17:
		var x=(i-8)*w
		for j in 4:
			var tint=Color(rng.randf(),0.,rng.randf())
			k.box(x,1.67+2.724*j,.453,w-.045,2.664,.073,tint,"mirror")
		k.box(x,11.57,.49,w-.05,1.02,.08,["32558c","8f2825","e1decf","c5c6b3","322835","c2c7cb","a6b0bd"][i%7],"metal")
		k.box(x-w*.5,6.16,.52,.048,11.97,.115,INK,"metal")
	for y in [.29,3.045,5.78,8.5,11.04,12.14]:
		k.box(0,y,.531,26.95,.067,.135,"465258","metal")
	# Upper service storey, serrated metal cladding, stair tower and aerial.
	k.box(0,13.58,.205,26.95,2.87,.34,"65737d","metal")
	k.box(0,15.08,.1,27.23,.21,.97,INK,"metal")
	k.box(5.5,15.,-5.,4.7,5.5,6.7,"a6a8a2")
	k.box(5.5,17.78,-5.,4.95,.24,7.,INK,"metal")
	k.tier=1
	for i in 66:k.box(-13.25+i*.408,13.6,.415,.04,2.83,.08,"384856","metal")
	for i in 3:
		k.box(-8.+2.45*i,15.6,-4,2.,1.02,2.1,"909798","metal")
		for j in 6:k.box(-8.+2.45*i,15.27+j*.12,-2.92,1.78,.057,.085,INK)
	k.rod(Vector3(-9,15,-9),Vector3(-9,21.5,-9),.09,INK)
	for i in 3:k.box(-9.26+.26*i,20.47,-9,.19,1.13,.14,ALLY)
	# Realigned flank follows the GIS wall from the right corner to the rear.
	k.frame=Transform3D(Basis(Vector3.UP,1.094),Vector3(-119.5,-3.16,-74.5))
	k.tier=0
	k.box(25.46,7.23,.045,51.25,15.27,.17,"928e82")
	for j in 3:
		k.box(25.47,3.28+j*4.32,.154,51.18,2.89,.12,INK,"metal")
		for i in 28:
			k.box(.76+i*1.83,3.39+j*4.32,.225,1.743,2.44,.095,Color(rng.randf(),0,rng.randf()),"mirror")
		k.box(25.47,4.78+j*4.32,.205,51.2,.11,.44,"babdb8","metal")
	for i in 10:
		k.box(.06+i*5.61,7.13,.318,.24,15.66,.25,"606463","metal")
	k.box(25.43,15.08,.13,51.2,.24,.68,INK,"metal")
	k.frame=ALIGN
	k.box(2.07,1.76,.573,5.5,3.44,.28,INK,"metal")
	for i in 4:
		k.box(.13+1.29*i,1.55,.724,1.235,2.83,.09,"273a45","glass")
		k.box(.13+1.29*i,1.34,.784,1.24,.043,.05,"cdcbb9","steel")
	k.box(2.06,3.26,1.19,6.42,.19,1.83,INK,"metal")
	k.box(2.06,3.15,1.68,6.18,.038,.17,"ffda9d","amber")
	for x in [-.91,5.03]:
		k.rod(Vector3(x,-.25,1.73),Vector3(x,3.24,1.73),.14,ALLY,"steel")
	k.box(2.06,-.1,1.31,7.8,.47,2.39,"888886")
	for i in 3:k.box(2.06,-.22-i*.105,2.63+i*.34,7.8,.41,.36,"94938b")
	for entry in [[-6.92,7.65],[2.12,6.43],[9.69,4.63]]:
		k.box(entry[0],4.,.62,entry[1],1.21,.13,"16202e","metal")
	signboard("SPORTLAND",-6.92,4.,.745,7.32,.77,"fb142d",.6)
	signboard("MAXIMA",1.94,4.,.747,5.25,.87,"4778ef",.55)
	signboard("X",1.72,4.,.79,.92,1.12,"f92c36",.9)
	signboard("EURO",10.18,4.26,.758,1.97,.39,"fb2934",.7)
	signboard("VAISTINĖ",10.17,3.82,.76,3.1,.38,"65ee7b",.48)
	signboard("+",8.,4.,.755,.92,.92,"42ff6f",.7)
	for side in [-1,1]:
		var x=2.06+side*3.82
		k.rod(Vector3(x,1.08,1.72),Vector3(x,1.08,2.4),.065,ALLY)
		k.rod(Vector3(x,1.08,2.4),Vector3(x,.66,3.54),.065,ALLY)
		for j in 3:
			var z=2.35+.56*j
			k.rod(Vector3(x,-.57,z),Vector3(x,1.08-.21*j,z),.053,ALLY)
	for j in 3:k.box(2.06,.002-j*.105,2.765+j*.34,7.53,.042,.062,"cec5a9")
	k.box(2.06,-.67,1.87,7.81,.9,3.24,"736e62")
	k.tier=1
	for i in [0,2,4,6,12,15]:
		var x=(i-8)*w
		k.box(x,1.67,.51,1.12,1.75,.081,["6d5256","2e475b","7c7868"][i%3])
		for j in 3:k.box(x,1.2+j*.24,.568,.76-j*.13,.045,.02,"beb6a0")
	var oc=OccluderInstance3D.new()
	oc.occluder=BoxOccluder3D.new()
	oc.occluder.size=Vector3(19,9,37)
	oc.transform=ALIGN*Transform3D(Basis.IDENTITY,Vector3(1,9,-21))
	add_child(oc)
	parked(d)
	street(street_data)
	k.flush()
	k=null
	configure(q)

func configure(q):
	glazing.set_shader_parameter("cheap",q==0)
	Kit.lod(self,q)

func point(p):
	return Vector3(p.x,Ground.height(height_grid,p+Vector2(384,384)),p.y)
func road(s,t):
	var v=Vector2(63.5,29.5).normalized() if s>0 else Vector2(100,51).normalized()
	return point(ROAD+v*s+v.orthogonal()*t)
func parked(d):
	k.tier=1
	for r in d.park:
		var pos=Vector3(r[0],r[1]+.025,r[2])
		if pos.distance_to(ORIGIN)>48.:continue
		k.frame=Transform3D(Basis(Vector3.UP,r[3]),pos)
		k.box(0,.35,2.167,1.52,.146,.069,INK,"rubber")
		k.box(0,.306,-2.16,1.59,.099,.085,INK,"rubber")
		k.box(0,.656,2.186,.76,.116,.077,INK,"metal")
		k.box(0,.496,-2.214,.47,.105,.021,"dcdcd7")
		k.box(0,.39,2.212,.47,.104,.021,"dad9cd")
		for s in [-1,1]:
			k.box(.606*s,.654,2.168,.366,.123,.072,"c1d9e3","steel")
			k.box(.599*s,.657,-2.161,.389,.15,.077,"9f1d21","metal")
			k.box(.872*s,.303,0,.057,.118,1.92,INK,"rubber")
			k.box(.768*s,.986,-.12,.047,.515,.087,INK,"rubber")
			for z in [-1.28,1.28]:
				k.add("tube",Vector3(.899*s,.324,z),Vector3(.638,.093,.638),"24262b","rubber",Basis(Vector3.BACK,PI*.5))
				k.add("tube",Vector3(.951*s,.324,z),Vector3(.413,.028,.413),"a4a9ad","metal",Basis(Vector3.BACK,PI*.5))
				k.add("tube",Vector3(.968*s,.324,z),Vector3(.209,.028,.209),"515961","metal",Basis(Vector3.BACK,PI*.5))
	k.tier=0

func street(street_data):
	k.frame=Transform3D.IDENTITY
	k.tier=1
	for side in [-1,1]:
		for i in range(-74,70):
			if side<0 and (i>=16 and i<=25 or i<-39 and i>-55):continue
			if abs(i)<3:continue
			var a=road(i,side*4.12)
			var b=road(i+.98,side*4.12)
			k.add("box",(a+b)*.5,Vector3(1.,.19,.25),"747672","stone",Basis(Quaternion(Vector3.RIGHT,(b-a).normalized())))
	# Reflective delineator bands beside the crossing.
	for side in [-1,1]:
		var post=road(side*-1.95,side*4.68)
		for j in 4:
			var u=post+Vector3.UP*(.33+j*.28)
			k.rod(u,u+Vector3.UP*.28,.104,"eeeeea" if j%2==0 else "25292e","metal")
	# Traffic table margins. The two crossings are distinct points in points.csv.
	for side in [-1,1]:
		k.frame=Transform3D(ALIGN.basis,road(0,side*4.68))
		k.box(0,-.04,0,4.14,.135,1.34,"aeaa98")
		for i in 12:k.box(-1.92+i*.342,.041,0,.325,.025,1.19,"c4bbab")
	var trees=Trees.new()
	trees.make(k,rng)
	k.frame=Transform3D.IDENTITY
	for a in street_data:
		if a[0]=="crown" and Vector2(a[1],a[2]).distance_to(ROAD)<58:
			trees.plant(k,point(Vector2(a[1],a[2])),a[3],rng)

func steps(car):
	var center=Vector2(ORIGIN.x,ORIGIN.z)
	if car.pos.distance_squared_to(center)>90:return
	var x=Vector2(.894427,.447214)
	var z=Vector2(-x.y,x.x)
	var axis=Vector2(sin(car.yaw),cos(car.yaw))
	for off in [-1.17,0.,1.17]:
		var p=car.pos+axis*off-center
		var dx=p.dot(x)-2.06
		var dz=p.dot(z)-1.77
		var a=clampf(dx,-3.9,3.9)
		var b=clampf(dz,-1.77,1.77)
		if dx==a and dz==b:
			car.pos+=z*(2.70-dz)
			car.contact(z*.929,.93)
		else:car.contact(x*(dx-a)+z*(dz-b),.93)
