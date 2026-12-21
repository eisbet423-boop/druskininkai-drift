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
var glass_mat
var reflectors
var wing_brake
var repeaters=[]
var tier=-1

func signal_to(side):
	signal_mode=0 if signal_mode==side else side
	clock=0.

func setup(rig,model):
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
	glass_mat=rig.mats.glass
	glass_mat.next_pass=reflectors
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
	rig.mats.brakeDisc.roughness=.38
	rig.mats.brakeDisc.metallic=.69
	rig.mats.caliper.albedo_color=Color(["e3a322","961618","cc2b19","255899"][model])
	rig.mats.tire.roughness=.958
	rig.mats.upholstery.roughness=.94
	rig.mats.interior.roughness=.85
	rig.mats.lensCover.roughness=.095
	rig.shadow.mesh.size=Vector2([2.62,2.29,2.42,2.52][model],[5.16,4.87,5.,5.11][model])
	for side in [1,-1]:
		var flasher=StandardMaterial3D.new()
		flasher.albedo_color=Color("c16016")
		flasher.emission_enabled=true
		flasher.emission=Color("ff830a")
		repeaters.append(flasher)
		var key="flash"+str(side)
		k.finishes[key]=flasher
		var x=[.992,.862,.891,.922][model]
		k.box(side*x,.66,.817,.021,.036,.101,"ffffff",key)
		if model==0 or model==3:
			var z=-2.285 if model==0 else -2.251
			k.box(.688*side,.711,z,.212,.04,.043,"ffffff",key,Basis(Vector3.UP,.23*side))
	if model!=2:
		kit_variant(rig,k,model)
		return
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
func kit_variant(rig,k,id):
	var wide=id==0
	var classic=id==1
	var width=[.986,.852,.87,.914][id]
	var rear=[-2.27,-2.16,-2.23,-2.25][id]
	var front=[2.318,2.246,2.296,2.327][id]
	var radius=rig.wheels[0][3]
	var track=rig.wheels[0][0].position.z
	var spokes=[6,14,10,7][id]
	var lip=[.148,.12,.128,.137][id]
	var rim_radius=[.259,.201,.227,.232][id]
	var tint=["454f59","d3ad69","d6af73","c4cbd2"][id]
	var mirror=[Vector3(1.083,.995,.77),Vector3(.961,1.005,.727),Vector3.ZERO,Vector3(1.01,.979,.855)][id]
	k.box(0,.134,front-.071,width*1.94,.054,.352,DARK,"rubber")
	k.box(0,.164,rear+.045,width*1.88,.094,.265,DARK,"rubber")
	if wide:
		# V4: carbon time-attack wing, end plates, diffuser and paired intercooler ducts.
		k.box(0,1.303,-2.083,2.044,.063,.331,DARK,"metal",Basis(Vector3.RIGHT,.095))
		k.box(0,1.337,-2.249,2.034,.052,.034,"ffffff","body")
		k.box(0,1.277,-2.254,.516,.034,.033,"ffffff","red")
		k.box(0,.326,2.354,.86,.216,.043,"1b2229","rubber")
		for i in 6:k.box(0,.248+i*.032,2.381,.78,.012,.014,"a7a9a7","metal")
	elif classic:
		# E30: original high trunk spoiler, squared arches, slim chrome and chin valance.
		k.box(0,1.116,-2.139,1.57,.026,.057,DARK,"rubber")
		k.box(0,1.088,-2.147,.361,.028,.027,"ffffff","red")
		k.box(0,.206,front+.019,1.691,.086,.093,"ffffff","body")
		k.box(0,.173,front+.073,1.72,.032,.066,DARK,"rubber")
		k.box(0,.43,front+.032,1.716,.029,.041,CHROME,"steel")
	else:
		# E46: blended kick-up tail with swept ends, bumper inserts and four fins.
		for i in range(-10,11):
			var t=i*.1
			var z=rear+.031+.152*t*t
			k.box(.079*i,1.002-.057*t*t,z,.09,.121,.189,"ffffff","body",Basis(Vector3.UP,-.358*t))
			k.box(.079*i,1.066-.057*t*t,z-.074,.09,.022,.051,DARK,"metal",Basis(Vector3.UP,-.358*t))
		k.box(0,1.019,rear-.068,.501,.027,.02,"ffffff","red")
	for s in [-1,1]:
		k.tier=0
		var m=mirror
		m.x*=s
		k.add("bead",m,Vector3(.172,.08,.03),CHROME,"steel",Basis(Vector3.UP,-s*.28))
		k.rod(m+Vector3(-s*.212,-.096,.088),m+Vector3(.0,-.038,.052),.043,DARK)
		k.box(s*width,.167,0,.089,.125,1.907,"ffffff","body")
		k.box(s*width,.117,0,.142,.043,1.934,DARK,"metal")
		if wide:
			k.box(s*.68,1.123,-2.05,.076,.387,.154,DARK,"metal",Basis(Vector3.RIGHT,.38))
			k.box(s*1.003,1.299,-2.061,.047,.18,.435,"ffffff","body")
			for i in 3:
				k.box((.158+i*.179)*s,.165,rear-.067,.019,.184,.333,DARK,"rubber",Basis(Vector3.RIGHT,-.24))
				k.box(s*.973,.766,.811+i*.058,.045,.147,.029,DARK,"rubber",Basis(Vector3.RIGHT,.38))
			for j in 2:k.box(.953*s,.212+.093*j,2.057,.184,.035,.43,DARK,"metal",Basis(Vector3.RIGHT,.22))
		elif classic:
			k.box(.857*s,.469,0,.037,.021,1.914,CHROME,"steel")
			k.box(.715*s,.307,2.205,.161,.088,.058,"fae6ab","glass")
			k.box(.778*s,.838,.377,.027,.024,.653,CHROME,"steel")
		else:
			k.box(.687*s,.267,2.227,.247,.131,.078,DARK,"rubber",Basis(Vector3.UP,.23*s))
			k.add("bead",Vector3(.717*s,.273,2.274),Vector3(.099,.086,.045),CHROME,"glass")
			for j in 2:k.box((.15+j*.19)*s,.158,rear-.066,.028,.163,.262,DARK,"rubber")
			for j in 4:k.box(.914*s,.673+j*.023,.845,.026,.015,.21,CHROME,"steel")
		k.tier=1
		k.add("bead",Vector3(.375*s,1.104,-.185),Vector3(.27,.214,.153),DARK,"rubber")
		for u in [-1,1]:
			k.box(.375*s+u*.121,.905,-.115,.067,.37,.11,"332824" if classic else DARK,"rubber",Basis(Vector3.RIGHT,-.15))
			k.box(.375*s+u*.074,.94,-.039,.028,.34,.031,"ae3733" if wide else "45474b","rubber",Basis(Vector3.RIGHT,-.24))
		if wide:
			k.rod(Vector3(.621*s,.716,-.543),Vector3(.556*s,1.217,-.552),.044,"edbd64")
			k.rod(Vector3(.556*s,1.217,-.552),Vector3(-.564*s,.745,-1.257),.045,"edbd64")
		for z in [-track,track]:
			for i in 20:
				var a=(i+.5)*PI/20.
				var h=radius+.048
				var y=minf(h*sin(a),.292) if classic else h*sin(a)
				var pos=Vector3(s*(width+.013*sin(a)),radius+y,z+h*cos(a))
				var angle=0. if classic and y==.292 else PI*.5-a
				k.add("box",pos,Vector3(.081 if wide else .048,.045,.07),"ffffff","body",Basis(Vector3.RIGHT,angle))
		for j in 7:
			k.box(s*(.051+j*.031),.72 if classic else .665,front+.014,.013,.149,.022,CHROME if classic else "323b42","metal")
	for i in 15:
		var a=i*TAU/15.
		k.box(.377+.151*cos(a),.916+.151*sin(a),.368,.069,.032,.037,DARK,"rubber",Basis(Vector3.BACK,a+PI*.5))
	k.flush()
	refinements.append(layer)
	for w in rig.wheels:
		var rim=rig.group(w[2],"WheelFinish")
		var s=w[4]
		var kit=Kit.new(rim)
		kit.tier=1
		for i in spokes:
			var a=i*TAU/spokes
			for j in ([0] if wide else [-1,1]):
				var b=a+j*(.128 if classic else .076)
				var position=Vector3(lip*s,.55*rim_radius*cos(b),.55*rim_radius*sin(b))
				kit.add("box",position,Vector3(.018,rim_radius*.876,.047 if wide else .016),tint,"metal",Basis(Vector3.RIGHT,b+j*(.358 if classic else .086)+(.18 if wide else .0)))
		for j in 36:
			var a=j*TAU/36
			kit.add("box",Vector3(lip*s,rim_radius*cos(a),rim_radius*sin(a)),Vector3(.022,.015,.049),CHROME,"steel",Basis(Vector3.RIGHT,a))
		kit.add("tube",Vector3((lip+.011)*s,0,0),Vector3(.068,.022,.068),DARK,"metal",Basis(Vector3.BACK,PI*.5))
		for i in 5:
			var a=i*TAU/5
			kit.add("tube",Vector3((lip+.018)*s,.046*cos(a),.046*sin(a)),Vector3(.017,.018,.017),CHROME,"steel",Basis(Vector3.BACK,PI*.5))
		kit.flush()
		refinements.append(rim)


func step(dt,car,night,q):
	if q!=tier:
		tier=q
		for ob in refinements:Kit.lod(ob,q)
		finish.clearcoat_enabled=q>0
		finish.next_pass=coat if q>=2 else null
		glass_mat.next_pass=reflectors if q>=2 else null
	coat.set_shader_parameter("gain",lerpf(.72,.082,night))
	reflectors.set_shader_parameter("gain",lerpf(1.34,.12,night) if q>0 else 0.)
	wing_brake.emission_energy_multiplier=3. if car.braking else .035
	clock=fmod(clock+dt,.74)
	var on=clock<.4
	indicator.set_shader_parameter("left_light",4.2 if on and signal_mode in [1,2] else .02)
	indicator.set_shader_parameter("right_light",4.2 if on and signal_mode in [-1,2] else .02)
	repeaters[0].emission_energy_multiplier=indicator.get_shader_parameter("left_light")
	repeaters[1].emission_energy_multiplier=indicator.get_shader_parameter("right_light")
