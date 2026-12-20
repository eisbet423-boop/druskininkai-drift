extends RefCounted
const Kit=preload("res://Detail/Kit.gd")
const DARK="141a21"
const CHROME="ced4da"
var indicator=ShaderMaterial.new()
var layer
var clock=0.
var signal_mode=0
var refinements=[]
var finish
var coat
var reflectors
var wing_brake
var sport=false
var tier=-1

func signal_to(side):
	signal_mode=0 if signal_mode==side else side
	clock=0.

func setup(rig,model):
	sport=model==2
	if not sport:return
	layer=rig.group(rig.exterior,"Clubsport")
	var k=Kit.new(layer)
	indicator.shader=preload("res://Detail/Indicator.gdshader")
	rig.exterior.get_node("reflector").material_override=indicator
	finish=rig.paint
	finish.metallic=.61
	finish.roughness=.206
	finish.clearcoat_roughness=.102
	coat=ShaderMaterial.new()
	coat.shader=preload("res://Detail/Coat.gdshader")
	finish.next_pass=coat
	reflectors=coat.duplicate()
	rig.mats.glass.next_pass=reflectors
	rig.mats.glass.albedo_color=Color(.071,.118,.15,.55)
	rig.mats.glass.metallic=.33
	rig.mats.polishedEdge.roughness=.126
	rig.mats.rim.albedo_color=Color("4a4b4c")
	rig.mats.rim.metallic=.79
	rig.mats.rim.roughness=.29
	k.finishes.body=finish
	wing_brake=StandardMaterial3D.new()
	wing_brake.albedo_color=Color("970d09")
	wing_brake.emission_enabled=true
	wing_brake.emission=Color("ff1406")
	k.finishes.red=wing_brake
	# Splitter chamfers, undertray, raised wing and integrated third stop light.
	k.box(0,.117,2.214,1.687,.046,.387,DARK,"metal")
	k.box(0,.154,2.348,1.671,.033,.048,"ffffff","body")
	k.box(0,1.126,-2.085,1.699,.064,.211,"ffffff","body",Basis(Vector3.RIGHT,-.09))
	k.box(0,1.155,-2.19,1.716,.04,.034,DARK,"metal")
	k.box(0,1.122,-2.205,.617,.022,.021,"ff0808","red")
	k.box(0,.122,-2.21,1.617,.064,.29,DARK,"rubber")
	for s in [-1,1]:
		k.box(.875*s,.61,.867,.021,.036,.105,"bb5106","metal")
		k.box(.615*s,1.004,-2.055,.084,.219,.16,"ffffff","body",Basis(Vector3.RIGHT,-.36))
		k.box(.832*s,1.105,-2.082,.04,.149,.295,DARK,"metal",Basis(Vector3.RIGHT,-.09))
		k.box(.862*s,.156,0,.105,.116,1.958,"ffffff","body")
		k.box(.888*s,.1,0,.11,.041,1.987,DARK,"metal")
		k.box(.856*s,.119,2.156,.136,.045,.385,DARK,"metal",Basis(Vector3.UP,s*-.17))
		for a in [0.,.148,.31]:
			k.box((.156+a)*s,.155,-2.29,.018,.138,.26,DARK,"metal",Basis(Vector3.RIGHT,-.29))
		k.tier=1
		k.add("bead",Vector3(.961*s,.937,.693),Vector3(.174,.089,.048),CHROME,"steel",Basis(Vector3.UP,-s*.27))
		k.rod(Vector3(.81*s,.863,.763),Vector3(.979*s,.906,.755),.04,DARK)
		k.box(.722*s,.286,2.248,.165,.099,.034,"43474d","glass")
		k.box(.711*s,.195,2.288,.131,.018,.062,DARK,"metal")
		for i in 7:k.box((.045+i*.033)*s,.65,2.313,.014,.194,.019,"393b42","metal")
		# Upholstery, fixed bucket seat bolsters, harness straps and roll hoop.
		k.add("bead",Vector3(.382*s,1.122,-.251),Vector3(.25,.213,.141),DARK,"rubber")
		for dx in [-.11,.11]:
			k.box(.372*s+dx,1.01,-.16,.041,.33,.041,"ba381b","rubber",Basis(Vector3.RIGHT,-.26))
		k.rod(Vector3(.612*s,.737,-.455),Vector3(.51*s,1.252,-.531),.04,"c39d64")
		k.rod(Vector3(.51*s,1.252,-.531),Vector3(-.565*s,.815,-1.167),.042,"c39d64")
		# Formed arch extensions follow the tyre rather than rotating with it.
		for z in [-1.35,1.35]:
			for i in 18:
				var a=(i+.5)*PI/18.
				var loc=Vector3(s*(.888+.016*sin(a)),.333+.374*sin(a),z+.383*cos(a))
				k.add("box",loc,Vector3(.072,.048,.074),"ffffff","body",Basis(Vector3.RIGHT,PI*.5-a))
		k.tier=0
	k.tier=1
	k.rod(Vector3(-.51,1.252,-.531),Vector3(.51,1.252,-.531),.042,"c39d64")
	for i in 16:
		var a=TAU*i/16.
		k.box(.374+.152*cos(a),.92+.152*sin(a),.383,.063,.029,.035,DARK,"rubber",Basis(Vector3.BACK,a+PI*.5))
	k.flush()
	refinements.append(layer)
	for w in rig.wheels:
		var rim=rig.group(w[2],"Forged")
		var s=w[4]
		var kit=Kit.new(rim)
		kit.tier=1
		for i in 10:
			var a=i*TAU/10.
			var rot=Basis(Vector3.RIGHT,a)
			kit.add("box",Vector3(.128*s,.127*cos(a),.127*sin(a)),Vector3(.022,.177,.025),"c9a067","metal",rot*Basis(Vector3.RIGHT,.095))
			if i%2==0:kit.add("tube",Vector3(.145*s,.038*cos(a),.038*sin(a)),Vector3(.019,.019,.019),CHROME,"steel",Basis(Vector3.BACK,PI*.5))
		for i in 32:
			var a=i*TAU/32.
			kit.add("box",Vector3(.123*s,.223*cos(a),.223*sin(a)),Vector3(.021,.017,.046),"e1b977","metal",Basis(Vector3.RIGHT,a))
		kit.flush()
		refinements.append(rim)
func step(dt,car,night,q):
	if not sport:return
	if q!=tier:
		tier=q
		for ob in refinements:Kit.lod(ob,q)
		finish.clearcoat_enabled=q>0
		finish.next_pass=coat if q>0 else null
	coat.set_shader_parameter("gain",lerpf(.72,.082,night))
	reflectors.set_shader_parameter("gain",lerpf(1.34,.12,night) if q>0 else 0.)
	wing_brake.emission_energy_multiplier=3. if car.braking else .035
	clock=fmod(clock+dt,.74)
	var on=clock<.4
	indicator.set_shader_parameter("left_light",4.2 if on and signal_mode in [1,2] else .02)
	indicator.set_shader_parameter("right_light",4.2 if on and signal_mode in [-1,2] else .02)
