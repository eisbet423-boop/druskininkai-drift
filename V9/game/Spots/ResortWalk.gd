extends "res://Detail/Resort.gd"
# Extra profiles for the existing shells. Axes in metres, local +Z out of the selected wall.
const IVORY="e9dfc9"
const BLUE="4d80b9"
const SLATE="3b4754"
const TRIM="b1b8b2"
const GOLD="c69951"

static func prepare(d,id):
	# Remove only the obsolete airborne restaurant furniture and the nested Nemunas rail.
	# Keep the span, piers, skirting, deck markings, collision geometry and all trees.
	if id=="1,0":
		# Legacy parked cars obstruct the shop's sliding doors. Match the apron only.
		d.park=d.park.filter(func(a):return Vector2(a[0],a[2]).distance_to(Vector2(509,299))>6.)
	if id=="-1,-1" and d.b[0][0]==336992740:
		# Trim the raised legacy roof ends to the nave ridge, not other meshes in the tile.
		for j in [4,5]:
			if d.parts[j][5] not in ["243bbcfd12a83cbe","2a2d4dc023c8dad1"]:continue
			var vertices=d.parts[j][6][Mesh.ARRAY_VERTEX] as PackedVector3Array
			for i in vertices.size():
				var v=vertices[i]
				var delta=Vector2(v.x+349.5,v.z+252.5)
				var axis=delta.dot(Vector2(-.1881,.98215))
				var lateral=absf(delta.dot(Vector2(.98215,.1881)))
				if v.y>14.7 and absf(axis)<21.5 and lateral<14:
					var roof=21.58-lateral*.586
					if axis>11.8:
						var f=clampf((axis-11.8)/8.5,0.,1.)
						roof=lerpf(21.54,19.94,f)-lateral*lerpf(.62,1.66,f)
					vertices[i].y=minf(v.y,maxf(14.55,roof))
			d.parts[j][6][Mesh.ARRAY_VERTEX]=vertices
	if id not in ["-1,-3","2,-4"]:return
	for key in d.batch.keys():
		if int(key) not in [0,6,7]:continue
		var b=d.batch[key]
		var out=PackedByteArray()
		for i in range(0,b.size(),36):
			var p=Vector2(b.decode_float(i+4),b.decode_float(i+12))
			var c=roundi(b.decode_float(i))
			var old=false
			if id=="2,-4":
				old=int(key)==0 and c in [0x778389,0x7f888b] and Geometry2D.get_closest_point_to_segment(p,Vector2(898,-1356.5),Vector2(1068.5,-1253)).distance_to(p)<6.
			elif Rect2(-444,-989,17,3).has_point(p):
				old=c in [0x665848,0x765844,0xffd758,0xf4bf3a]
			if not old:out.append_array(b.slice(i,i+36))
		d.batch[key]=out

func gable(x,y,z,w,h,color):
	for side in [-1,1]:
		var v=Vector3(x+side*w*.5,y,z)
		var u=Vector3(x,y+h,z)
		var rot=Basis(Vector3.BACK,-side*atan2(h,w*.5))
		k.add("box",(u+v)*.5,Vector3(u.distance_to(v)+.15,.22,.46),color,"stone",rot)
		k.add("box",(u+v)*.5+Vector3.UP*.15,Vector3(u.distance_to(v)+.33,.115,.59),SLATE,"metal",rot)

func timber():
	super.timber()
	# 76210482. Surveyed west projection, two returns, then nave. Keep all five original domes.
	uid="-2,-2#0"
	k.frame=Transform3D(Basis(Vector3.UP,-1.249),Vector3(-577.5,0,-688.5))
	for pair in [[0.,10.04,4.15,10.7],[-3.,8.99,2.1,8.48],[3.17,8.95,2.36,8.48],[-5.98,6.32,4.,8.89],[6.22,6.31,4.05,8.89]]:
		var x=pair[0]
		var z=pair[1]
		var w=pair[2]
		var y=pair[3]
		k.tier=0
		k.box(x,(y+1.6)*.5,z-.41,w,y-1.6,1.22,BLUE)
		for j in 9:
			k.box(x,y+.08+j*.166,z-.21,w*(1.-j*.102),.176,.73,BLUE)
		if x==0.:
			for side in [-1,1]:
				k.box(side*1.987,6.15,z-1.61,.185,8.94,3.37,BLUE)
				k.box(side*2.,9.655,z-1.61,.24,.254,3.42,IVORY)
		for s in [-1,1]:
			var px=x+s*(w*.5-.19)
			k.box(px,(y+1.63)*.5,z+.234,.314,y-1.63,.32,IVORY)
			for h in [2.,y-.6,y-.24]:k.box(px,h,z+.28,.5,.21,.51,IVORY)
		for h in [1.79,2.22,y-.4,y]:k.box(x,h,z+.27,w+.22,.18,.44,IVORY)
		gable(x,y,z+.38,w+.23,1.58,IVORY)
		if x==0.:
			k.box(0,4.02,z+.23,2.46,4.04,.26,IVORY)
			k.box(0,3.98,z+.385,1.94,3.7,.16,"58463c")
			k.box(0,5.92,z+.6,2.84,.22,.95,IVORY)
			for i in 4:k.box(0,1.96-i*.148,z+.76+i*.38,3.26,.42,.48,"998d7e")
			k.box(0,7.47,z+.235,2.64,1.84,.32,IVORY)
			panes(0,7.47,z+.429,2.31,1.38,3)
			k.tier=2
			for s in [-1,1]:
				for h in [3.05,4.59]:k.box(s*.488,h,z+.487,.733,1.27,.065,"775d44")
				k.rod(Vector3(s*.121,3.56,z+.54),Vector3(s*.121,4.1,z+.54),.048,GOLD)
		else:
			k.box(x,5.43,z+.26,1.24,4.72,.22,IVORY)
			panes(x,5.43,z+.414,.876,4.25,2)
			gable(x,7.74,z+.47,1.66,.86,IVORY)
			k.tier=1
			for j in 5:k.box(x,4.09+j*.68,z+.56,1.,.056,.088,IVORY)
		k.tier=2
		for i in range(1,32):k.box(x,2.33+i*.17,z+.193,w-.4,.027,.039,"365f93")
		k.tier=3
		for i in 9:k.add("bead",Vector3(x+(i-4)*w*.09,y-.18,z+.54),Vector3.ONE*.11,IVORY,"stone")
	for side in [-1,1]:
		k.frame=Transform3D(Basis(Vector3.UP,-1.249+side*PI/2),Vector3(-577.5,0,-688.5))
		k.tier=0
		k.box(-side*2.,5.16,8.36,8.09,7.28,.27,BLUE)
		for h in [1.84,2.32,8.49,8.88]:k.box(-side*2.,h,8.56,8.5,.18,.36,IVORY)
		for j in 3:
			var x=-side*2.+(j-1)*2.5
			k.box(x,5.27,8.54,1.45,4.57,.23,IVORY)
			panes(x,5.27,8.71,1.14,4.28,2)
			gable(x,7.62,8.8,1.78,.65,IVORY)
	k.tier=0

func aqua():
	super.aqua()
	wall(3)
	# Replacement terrace follows the three facets without crossing the old road.
	for j in [2,3,4]:
		var width=wall(j)
		k.tier=0
		for h in [-3.84,-.78,10.79]:
			k.box(0,h,.64,width+.31,.21,1.36,"e0d9c6","metal")
		if j==3:continue
		for i in 3:
			var x=(i-1)*3.94
			k.box(x,-7.96,2.28,3.98,.8,4.3,"837568")
			k.box(x,-7.57,2.28,3.98,.12,4.32,"b09a7d")
			k.rod(Vector3(x,-7.58,2.76),Vector3(x,-4.75,2.76),.082,"52402c")
			k.add("tube",Vector3(x,-5.27,2.76),Vector3(3.67,.22,3.67),"edaf27","stone")
			for spoke in 12:
				var yaw=spoke*TAU/12.
				var dir=Vector3(sin(yaw),0,cos(yaw))
				k.add("box",Vector3(x,-4.972,2.76)+dir*.9,Vector3(.961,.092,1.92),"f9c84a" if spoke%2 else "efb52a","stone",Basis(Vector3.UP,yaw)*Basis(Vector3.RIGHT,.29))
			k.tier=1
			k.add("tube",Vector3(x,-6.79,2.76),Vector3(1.38,.092,1.38),"92613a","stone")
			k.box(x,-7.12,4.34,3.88,.84,.12,SLATE)
			for s in [-1,1]:
				k.box(x+s*1.08,-7.08,2.8,.58,.11,.58,"9c7042")
				k.box(x+s*1.36,-7.01,2.8,.09,1.01,.58,"795337")
			k.tier=2
			for p in 8:k.box(x+(p-3.5)*.48,-7.065,4.42,.45,.53,.056,"6d8388","glass")
			k.tier=3
			for p in 9:k.box(x+(p-4)*.437,-7.49,3.12,.021,.022,2.28,"584837")
			k.tier=0
	wall(3)
	lettering("RESTORANAS",0,-3.29,.738,5.44,.435,"c8e3d2")
	k.tier=0
	for s in [-1,1]:
		k.box(s*2.39,-6.12,1.,.25,3.92,.31,TRIM,"metal")
		k.box(s*2.39,-5.24,1.19,.1,1.39,.14,"ffdca7","amber")
	# Local geometry around the retained 18.6 m slide tower drum.
	for i in 32:
		k.frame=Transform3D(Basis(Vector3.UP,i*TAU/32.),Vector3(-318,0,-954))
		k.tier=0
		k.box(0,17.92,9.42,1.93,.62,.47,"e5ddd3","metal")
		k.box(0,14.78,9.44,1.89,.32,.49,"466773","metal")
		if i%2==0:k.box(0,8.56,9.36,.25,18.48,.21,"ced5d1","metal")
		k.tier=1
		k.box(0,16.33,9.36,1.77,2.41,.107,"385363","glass")
		k.tier=2
		for h in [14.3,14.04,13.78,13.52]:k.box(0,h,9.42,1.91,.083,.301,TRIM,"metal")
		k.tier=3
		k.box(0,16.36,9.48,.063,2.44,.11,TRIM,"metal")
	k.tier=0

func villa():
	super.villa()
	wall(9)
	k.tier=0
	# Roof parapet and tower, with the three openings still aligned to the retained windows.
	for x in [-10.91,-7.76,-4.58,-1.34,1.31,3.39,6.51,9.78]:
		var y=10.4 if x>3 else 5.94
		k.box(x,y,.91,.533,1.03,.582,IVORY)
		k.box(x,y+.58,.91,.681,.17,.758,IVORY)
		k.add("bead",Vector3(x,y+.85,.91),Vector3.ONE*.384,IVORY,"stone")
	for h in [9.78,10.36]:k.box(6.52,h,.741,7.44,.202,.67,IVORY)
	gable(6.52,10.39,.83,4.27,.87,IVORY)
	k.box(6.52,5.68,1.33,4.67,.25,1.47,IVORY)
	rail(6.52,5.77,1.93,4.62,.75,12,true)
	for x in [-9.68,-7.01,6.03,8.67]:
		for s in [-1,1]:k.box(x+s*.88,2.1,1.,.165,2.99,.23,IVORY)
		k.box(x,.66,1.02,2.,.16,.41,IVORY)
		k.box(x,3.71,1.,2.15,.21,.53,IVORY)
	k.tier=1
	for s in [-1,1]:
		for i in 3:
			var p=Vector3(s*(3.74+.28*i),-.69-i*1.17,3.53+i*2.39)
			k.add("tube",p,Vector3(.82,.78,.82),"796956","stone")
			k.add("bead",p+Vector3.UP*.43,Vector3(1.02,.54,1.02),"506431","leaf")
			k.tier=2
			for j in 9:
				k.add("bead",p+Vector3(sin(j*2.4)*.36,.71,cos(j*2.4)*.36),Vector3.ONE*.148,"ae4c43" if j%2 else IVORY,"stone")
			k.tier=1
	for i in 23:
		k.box(0,-.013-i*.184,3.129+i*.347,6.31,.043,.039,"867a6b")
	k.tier=3
	for j in 25:k.box(-10.49+j*.837,4.33,1.02,.236,.234,.38,IVORY)
	# Opposite side facing the lake road, same tower footprint.
	k.frame=Transform3D(Basis(Vector3.UP,2.689),Vector3(-450.54,0,-191.1))
	k.tier=0
	for x in [-8.68,-6.28,-3.88]:
		k.box(x,7.61,.14,1.74,2.84,.37,IVORY)
		panes(x,7.61,.38,1.39,2.51,2)
	k.box(-6.19,10.48,.18,7.86,.24,.63,IVORY)
	for x in [-9.74,-6.18,-2.61]:
		k.box(x,10.85,.19,.542,.64,.59,IVORY)
		k.add("bead",Vector3(x,11.31,.19),Vector3.ONE*.39,IVORY,"stone")
	k.tier=1
	for j in 6:k.box(.15,.26+.728*j,.32,21.01,.066,.132,"c8bca7")
	k.tier=0

func church():
	super.church()
	# Extend the shingled gable into the stepped apse. Leave the West tower exposed.
	wall(0)
	var cap=SurfaceTool.new()
	cap.begin(Mesh.PRIMITIVE_TRIANGLES)
	for side in [-1,1]:
		var apex=Vector3(12.12,21.98,-10.93)
		var nose=Vector3(20.64,20.23,-10.93)
		var eave=Vector3(12.12,15.16,-10.93+side*11.35)
		var corner=Vector3(20.64,15.16,-10.93+side*3.13)
		var foot=Vector3(20.64,15.16,-10.93)
		for j in 12:
			var u=float(j)/12.
			var v=(j+1.)/12.
			var a=apex.lerp(nose,u)
			var b=eave.lerp(corner,u)
			var c=eave.lerp(corner,v)
			var d=apex.lerp(nose,v)
			for point in [a,b,c,c,d,a]:cap.add_vertex(point)
		for point in [nose,corner,foot]:cap.add_vertex(point)
		k.rod(eave,corner,.265,"b46543","stone")
		k.rod(nose,corner,.26,"bb7350","stone")
		k.tier=1
		for i in range(1,6):
			var t=float(i)/6.
			k.rod(apex.lerp(nose,t),eave.lerp(corner,t),.087,"af6041","stone")
		k.tier=0
	cap.generate_normals()
	k.shapes.apse=cap.commit()
	var baked=k.finishes.stone.duplicate()
	baked.cull_mode=BaseMaterial3D.CULL_DISABLED
	k.finishes.baked=baked
	k.add("apse",Vector3.ZERO,Vector3.ONE,"97482f","baked")
	k.rod(Vector3(12.12,21.98,-10.93),Vector3(20.64,20.23,-10.93),.32,"c2744d","stone")
	# Paired pinnacles, recessed brick courses, apron and vents in the pitched roof.
	for j in [0,18]:
		var width=wall(j)
		k.tier=0
		for i in 4:
			var x=width*((i+.5)*.25-.5)
			k.box(x,2.88,.11,width*.25-.64,2.18,.28,"914731")
			k.box(x,3.89,.38,width*.25-.38,.14,.53,"b27b53")
			k.box(x,18.42,-5.17,.92,.16,.94,SLATE,"metal",Basis(Vector3.RIGHT,.524))
			k.tier=1
			for t in 9:k.box(x+(t-4)*.53,14.31,.46,.281,.48,.335,"b96044")
			k.tier=2
			for t in 3:k.box(x,2.35+t*.53,.29,width*.25-.74,.052,.11,"b78265")
			k.tier=3
			for side in [-1,1]:
				k.rod(Vector3(x+side*1.07,5.,.53),Vector3(x+side*1.07,11.04,.53),.064,"563f36")
			k.tier=0
	for p in [Vector3(-361.46,0,-241.39),Vector3(-342.21,0,-237.77)]:
		k.frame=Transform3D(Basis(Vector3.UP,1.38),p)
		for y in [12.93,13.43,15.46,16.22]:
			k.add("tube",Vector3.UP*y,Vector3(3.55,.272,3.55),"ce8258","stone")
		k.rod(Vector3.UP*18.77,Vector3.UP*22.22,.119,SLATE)
		k.rod(Vector3(-.47,21.49,0),Vector3(.47,21.49,0),.116,SLATE)
		k.tier=1
		for i in 8:
			var v=Vector3(sin(i*PI*.25),0,cos(i*PI*.25))
			k.rod(v*1.59+Vector3.UP*13.53,v*1.59+Vector3.UP*15.39,.195,"9c5133","stone")
		k.tier=0
	wall(23)
	for i in 11:
		var w=4.61-.361*i
		k.box(0,14.07+i*.545,.295,w,.55,.26,"a94f35")
		k.box(0,14.31+i*.545,.41,w+.131,.087,.23,"c6794d")
	gable(0,14.23,.52,4.92,6.16,"9b523a")
	lancet(0,14.66,1.11,3.38,.54)

func market():
	super.market()
	wall(1)
	k.tier=0
	k.box(15.7,5.04,4.27,9.79,.28,.126,"88989c","metal")
	for x in [12.26,15.7,19.14]:
		k.box(x,3.24,4.02,.135,3.39,.124,"bdc6bc","steel")
	# Outer vestibule and wind screens recessed under the existing canopy.
	for side in [-1,1]:
		k.box(15.7+side*3.48,3.25,2.45,.116,3.74,2.68,"586674","glass")
		panes(15.7+side*2.72,3.27,3.78,1.53,3.69,1)
		panes(15.7+side*.97,3.27,3.81,1.91,3.69,2)
		k.box(15.7+side*1.78,2.71,3.97,3.43,.137,.085,"a9c5d3")
		k.box(15.7+side*2.71,2.96,4.01,.41,.42,.055,"aa443e")
	for x in [9.81,11.77,19.61,21.68]:
		k.add("tube",Vector3(x,1.66,4.77),Vector3(.191,1.63,.191),TRIM,"steel")
		k.tier=1
		k.add("tube",Vector3(x,2.31,4.77),Vector3(.199,.14,.199),"eee0bf","stone")
		k.tier=0
	k.tier=2
	for x in [-25.,-9.,5.,26.]:
		k.box(x,3.81,.92,1.72,1.62,.24,"343b40","metal")
		for i in 11:k.box(x,3.17+i*.125,1.09,1.61,.057,.12,TRIM,"metal")
	k.tier=3
	for i in 15:k.box(15.71,5.256,1.53+.166*i,6.83,.07,.07,"556165","metal")
	k.tier=0

func setup(id,survey,q):
	super.setup(id,survey,q)
	if id!="0,0":return
	k=Kit.new(self)
	k.finishes.ribbon=glass
	assets=survey
	uid="0,0#32"
	wall(2)
	# The original shop lettering, entry bay and display windows remain.
	for x in [-8.98,-6.55,-4.27,-1.97,.31,2.59,4.87,7.15,9.01]:
		k.box(x,1.58,.29,.097,3.31,.154,TRIM,"metal")
	k.box(0,.086,.36,18.48,.246,.56,"898579")
	k.box(0,3.91,.222,18.64,.187,.614,"515258","metal")
	k.tier=1
	for x in [-4.82,-1.38,2.06,5.5]:
		k.box(x,-.03,1.57,2.76,.46,.73,"928879")
		k.add("bead",Vector3(x,.3,1.57),Vector3(2.84,.512,.74),"617843","leaf")
		k.tier=2
		for i in 9:k.add("bead",Vector3(x-1.16+i*.29,.49,1.57),Vector3(.34,.18,.38),"80964e","leaf")
		k.tier=1
	k.tier=3
	for i in 26:k.box(-8.66+i*.677,3.97,.557,.043,.081,.099,IVORY)
	k.flush()
	k=null
	assets=null
	configure(q)
