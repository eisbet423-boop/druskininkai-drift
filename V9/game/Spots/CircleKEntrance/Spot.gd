extends Node3D
const Kit=preload("res://Detail/Kit.gd")
const Ground=preload("res://Roads/Terrain.gd")
const Roads=preload("res://Rendering/asphalt.gdshader")
const FORECOURT=Vector2(867,536.25)
const RING=Vector2(3002.8,851)
const X=Vector2(-.8078,-.5895)
const Z=Vector2(.5895,-.8078)
const METAL="969da3"
const INK="343c42"
const RED="cc2734"
const WHITE="e6e5e0"
const GOLD="ffac50"
var tile
var k
var station=false
var signal_id=0
var lamps=[]
var lights=[]
var fixtures=[]
var grade=-1
var night=false
var turbines=[]
var rng=RandomNumberGenerator.new()
var foundation=3.72

func pos(p,y=0.):
	return Vector3(p.x,Ground.height(tile.h,p-tile.base)+y,p.y)
func local(x,z):
	return FORECOURT+X*x+Z*z
func near_station(p):
	var v=p-FORECOURT
	return v.dot(X)>-32 and v.dot(X)<26 and v.dot(Z)>-13 and v.dot(Z)<39.6

func prepare(d,is_station):
	tile=d
	station=is_station
	rng.seed=180422
	if station:
		assert(tile.b[0][0]==200030414)
		# The first six surfaces in the locked V8.2 tile are the shop and detached signs.
		assert(d.parts[0][5]=="5e525f93303800c1" and d.parts[5][5]=="2a2d4dc023c8dad1")
		d.parts=d.parts.slice(6)
		var lot=PackedFloat32Array()
		for q in [Vector2(-30,-9),Vector2(-30,25),Vector2(21,25),Vector2(21,-10)]:
			var p=local(q.x,q.y)
			lot.append_array([p.x,p.y])
		d.lots.append([lot])
	else:
		# Preserve the three give-way signs. Reseat them on the new approach grade.
		for j in 3:
			var a=d.parts[j][6][Mesh.ARRAY_VERTEX] as PackedVector3Array
			var shift=[-1.10,-.97,.70][j]
			for i in a.size():a[i].y+=shift
			d.parts[j][6][Mesh.ARRAY_VERTEX]=a
	for j in range(1,24):
		for i in range(1,24):
			var p=d.base+Vector2(i,j)*16
			var w
			var y
			if station:
				var v=p-FORECOURT
				var x=v.dot(X)
				var z=v.dot(Z)
				w=(1.-smoothstep(20.,46.,abs(x)))*(1.-smoothstep(19.,39.,abs(z-10.)))
				y=foundation-.008*maxf(0,z-8)
			else:
				w=1.-smoothstep(25.,57.,p.distance_to(RING))
				y=17.64+.012*(p.y-RING.y)-.004*(p.x-RING.x)
			d.h[j*25+i]=roundi(lerpf(float(d.h[j*25+i]),y*100.,w))
	for key in d.batch.keys():
		var tree=int(key) in [8,9,11,12,13]
		var raw=d.batch[key]
		var stride=12 if tree else 36
		var trimmed=PackedByteArray()
		for i in range(0,raw.size(),stride):
			var p=d.base+Vector2(raw.decode_s16(i),raw.decode_s16(i+4))/32. if tree else Vector2(raw.decode_float(i+4),raw.decode_float(i+12))
			var inside=near_station(p) if station else p.distance_to(RING)<23
			if not station and int(key)==6 and inside:
				inside=false
				raw.encode_float(i+8,pos(p,1.43).y)
			if not station and tree:inside=inside or p.distance_to(RING)<58.
			if station and tree:inside=inside or (p.distance_to(Vector2(868,543))<53) or (p.distance_to(Vector2(899,471))<26)
			if not inside:trimmed.append_array(raw.slice(i,i+stride))
		d.batch[key]=trimmed

func streets(rows):
	var out=[]
	for a in rows:
		var p=Vector2(a[1],a[2])
		if station and (near_station(p) or (a[0]=="walk" and abs((p-FORECOURT).dot(X))<32 and (p-FORECOURT).dot(Z)<45 and (p-FORECOURT).dot(Z)>-14)):continue
		out.append(a)
	return out

func pavement(mat):
	var tex=load("res://Spots/CircleKEntrance/"+("Station" if station else "Ring")+".svg")
	var sh=Shader.new()
	var uniform_code="uniform sampler2D plan : source_color,filter_linear_mipmap_anisotropic,repeat_disable;\nuniform vec3 area;\n"
	sh.code=Roads.code.replace("varying vec3 world;",uniform_code+"varying vec3 world;").replace("float turf=", """
 vec2 sq=(p-area.xy)/area.z;
 vec4 ink=texture(plan,sq);
 float f=smoothstep(.0,.075,min(min(sq.x,sq.y),min(1.-sq.x,1.-sq.y)))*ink.a;
 if(ink.g>ink.r*1.1)f*=1.-smoothstep(.24,.48,length(sq-.5));
 c=mix(c,ink.rgb,f);
 float turf=""").replace("float pools=", """
 if(f>.2){
   float seams=0.;
   if(sidewalk>.5&&fine){
     vec2 b=vec2(dot(p,vec2(.8078,.5895)),dot(p,vec2(-.5895,.8078)))*vec2(4.,8.);
     b.x+=mod(floor(b.y),2.)*.5;
     seams=.16*smoothstep(.45,.5,max(abs(fract(b.x)-.5),abs(fract(b.y)-.5)));
   }
   c*=vec3((1.-seams)*mix(.94,.74,turf));
   if(c.r>.76)d=1.36;
 }
 float pools=""")
	var old={}
	for name in ["diffuse","asphalt","grass","paving","wet","snow","fine"]:old[name]=mat.get_shader_parameter(name)
	mat.shader=sh
	for name in old:
		if old[name]!=null:mat.set_shader_parameter(name,old[name])
	mat.set_shader_parameter("area",Vector3(790,414,160) if station else Vector3(2942,791,122))
	mat.set_shader_parameter("plan",tex)

func build(q,signals):
	if station:
		for j in signals.size():
			if signals[j].x==840 and signals[j].z==456:signal_id=j
	pavement(tile.mat)
	k=Kit.new(self)
	k.finishes.amber.emission_energy_multiplier=.32
	k.finishes.glass.roughness=.16
	k.finishes.glass.metallic=.61
	k.finishes.metal.roughness=.42
	if station:shop()
	else:gateway()
	k.frame=Transform3D.IDENTITY
	planting()
	k.flush()
	configure(q)

func configure(q):
	if grade==q:return
	grade=q
	Kit.lod(self,q)
	for ob in lamps:ob.visible=night and grade>=2

func climate(dark):
	if night==dark:return
	night=dark
	for ob in lamps:ob.visible=night and grade>=2
	for m in lights:m.emission_energy_multiplier=1.32 if night else .23
	k.finishes.amber.emission_energy_multiplier=1.12 if night else .32

func label(word,x,y,z,w,h,col,turn=0.,depth=.035):
	var n=MeshInstance3D.new()
	var mesh=TextMesh.new()
	mesh.font=ThemeDB.fallback_font
	mesh.text=word
	mesh.font_size=96
	mesh.pixel_size=.01
	mesh.depth=depth
	var size=mesh.get_aabb().size
	var b=Basis(Vector3.UP,turn).scaled_local(Vector3(w/size.x,h/size.y,1))
	n.transform=k.frame*Transform3D(b,Vector3(x,y,z))
	n.mesh=mesh
	var m=StandardMaterial3D.new()
	m.albedo_color=Color(col)
	m.emission_enabled=true
	m.emission=Color(col)
	m.emission_energy_multiplier=.23
	lights.append(m)
	n.material_override=m
	n.set_meta("tier",k.tier)
	n.visibility_range_end=205 if k.tier==0 else 68
	add_child(n)
	return n

func lamp(x,y,z):
	var light=OmniLight3D.new()
	light.transform=k.frame*Transform3D(Basis.IDENTITY,Vector3(x,y,z))
	light.light_color=Color("ffdda5")
	light.light_energy=2.3
	light.omni_range=10
	light.visible=false
	lamps.append(light)
	add_child(light)
func baseframe():
	return Transform3D(Basis(Vector3.UP,atan2(Z.x,Z.y)),Vector3(867,foundation,536.25))
func shop():
	k.frame=baseframe()
	# Measured rectangle 22.9 x 12.5. Shop, glazed entrance and separate wash bay.
	k.box(0,1.39,0,22.88,4.91,12.44,"64696c","metal")
	k.box(0,.27,6.26,22.94,.55,.18,"4b4c4a")
	for s in [-1,1]:
		k.box(0,4.68,s*3.18,23.44,.2,6.75,"5b6066","metal",Basis(Vector3.RIGHT,s*.25))
		k.box(0,3.87,s*6.43,23.53,.22,.23,METAL,"steel")
		k.box(0,3.26,s*6.36,23.15,.84,.21,"494c50","metal")
	k.box(-3.24,2.95,6.54,16.33,.75,.19,RED,"metal")
	label("CIRCLE K",-5.57,2.96,6.652,4.2,.51,WHITE)
	for i in 12:
		var x=-10.64+i*1.35
		var door=i in [5,6]
		k.box(x,1.29,6.45,1.34,2.49,.18,INK,"metal")
		k.box(x,1.31 if door else 1.49,6.556,1.235,2.32 if door else 1.99,.05,["25404a","385565","335264"][i%3],"glass")
		k.tier=1
		k.box(x,2.15,6.6,1.33,.05,.06,"85999b","steel")
		k.box(x,1.12,6.61,1.31,.076,.02,"c4c6bf")
		if door:k.box(x+.45,1.11,6.69,.048,.53,.08,WHITE,"steel")
		k.tier=2
		for j in 3:
			k.box(x-.36+j*.36,.82,6.615,.18,.44,.03,["99412f","b99451","72909a"][j])
		k.tier=0
	for s in [-1,1]:
		k.box(8.13+s*1.77,1.56,6.48,.57,3.22,.47,RED,"metal")
		k.box(8.13+s*1.65,4.24,6.42,3.57,.18,.36,WHITE,"metal",Basis(Vector3.BACK,-s*.246))
	k.box(8.13,3.08,6.48,4.14,.68,.49,RED,"metal")
	k.box(8.13,1.36,6.36,3.26,2.74,.22,"bfc5c3","metal")
	k.box(8.13,1.64,6.497,3.1,.69,.07,"213e4b","glass")
	k.tier=1
	label("PLOVYKLA",8.13,3.09,6.75,2.45,.29,WHITE)
	for i in 5:k.box(8.13,.16+i*.52,6.55,3.1,.034,.033,"747d83","steel")
	for i in 23:k.box(i-11,1.78,-6.27,.046,3.45,.084,"757a80","metal")
	for s in [-1,1]:
		for i in 17:k.box(s*11.48,1.84,-5.8+i*.72,.074,3.96,.053,"899095","metal")
	k.tier=0
	# A raised central ridge, truss, orange cheeks and separate red wings.
	for s in [-1,1]:
		k.box(s*2.35,5.83,19.5,4.96,.27,11.76,"d0d5d8","steel",Basis(Vector3.BACK,-s*.235))
		k.box(s*6.44,5.05,19.5,3.83,.34,11.72,"c8c9c4","metal")
		k.box(s*8.34,5.02,19.5,.23,.69,11.92,RED,"metal")
		k.box(s*6.62,5.07,25.33,3.55,.65,.27,RED,"metal")
		k.box(s*4.77,5.12,19.53,.55,1.04,12.08,"fc8937","metal")
		k.box(s*6.72,4.77,25.48,3.34,.067,.033,GOLD,"amber")
		k.box(s*2.35,5.84,25.41,4.95,.275,.16,WHITE,"metal",Basis(Vector3.BACK,-s*.235))
		k.tier=1
		for i in 7:
			var z=14.32+i*1.66
			k.rod(Vector3(0,6.14,z),Vector3(s*4.74,4.95,z),.083,INK)
			k.rod(Vector3(0,4.99,z),Vector3(s*4.74,4.95,z),.067,INK)
			k.rod(Vector3(0,6.14,z),Vector3(s*2.32,4.98,z),.06,INK)
		for j in [16.,19.,22.]:
			k.box(s*6.2,4.84,j,1.3,.09,.48,WHITE,"amber")
		k.tier=0
	for x in [-5.25,0.,5.25]:
		pump(x)
	for s in [-1,1]:
		lamp(s*4.74,4.48,19.55)
		for i in 3:
			var point=pos(local(s*(8.4+i*1.82),24.7),.284)
			k.add("bead",k.frame.affine_inverse()*point,Vector3(.64,.64,.64),"d8d6ca","stone")
	k.tier=3
	# Flashings, wash rollers and aluminium thresholds visible from the pumps.
	for s in [-1,1]:
		k.box(s*8.46,5.29,19.5,.07,.07,11.86,WHITE,"steel")
		k.box(s*4.86,5.63,19.5,.14,.08,11.85,METAL,"steel")
		k.box(s*11.37,1.86,6.52,.118,3.8,.11,"9da9ad","steel")
		k.box(8.13+1.54*s,1.53,6.53,.08,2.38,.13,"d6d4cc","steel")
	for i in 12:
		k.box(-10.64+i*1.35,.49,6.6,1.32,.05,.09,METAL,"steel")
		k.box(-10.64+i*1.35,2.47,6.59,1.32,.028,.07,WHITE,"amber")
	for i in 18:
		k.box(8.13,.25+i*.06,6.504,3.05,.014,.028,"8c9699","metal")
	k.tier=0
	k.frame=Transform3D.IDENTITY
	forecourt()

func pump(x):
	k.tier=0
	k.box(x,.12,19,1.31,.27,5.9,"a9a8a2")
	k.box(x,2.52,18.48,.46,5.0,.62,"bdc6ca","steel")
	k.box(x,1.07,20.07,1.06,1.76,.66,"3a454c","metal")
	k.box(x,.53,20.07,1.12,.72,.72,RED,"metal")
	k.box(x,2.07,20.07,1.21,.36,.78,"e44531","metal")
	k.box(x,1.43,20.42,.66,.52,.034,"b1c8cc","glass")
	k.box(x,3.54,18.86,1.61,.46,.115,"ec7635","metal")
	fixtures.append(local(x,19.5))
	k.tier=1
	label(str(3+int(x/5.25)*2)+"   "+str(4+int(x/5.25)*2),x,3.54,18.94,.97,.29,WHITE)
	for s in [-1,1]:
		k.add("tube",Vector3(x+.4*s,.58,21.6),Vector3(.1,1.02,.1),RED,"metal")
		k.box(x+s*.52,1.68,20.52,.11,.48,.12,"80a542" if s==1 else GOLD,"metal")
		k.tier=2
		for i in 8:
			var p=PI*i/8
			var q=PI*(i+1)/8
			k.rod(Vector3(x+s*(.54+.35*sin(p)),1.18+.68*cos(p),20.03),Vector3(x+s*(.54+.35*sin(q)),1.18+.68*cos(q),20.03),.045,INK,"rubber")
	k.tier=3
	k.box(x,1.46,20.449,.53,.35,.035,"213336","glass")
	for i in 3:
		k.box(x-.17+i*.17,.995,20.445,.121,.092,.042,["53a685","e9ba64","c24a34"][i],"metal")
		k.box(x-.15+i*.15,1.45,20.47,.07,.041,.018,"b5cdac","amber")
	k.tier=0

func curb(a,b):
	var n=ceili(a.distance_to(b)/1.44)
	for i in n:
		var u=pos(a.lerp(b,float(i)/n),.044)
		var v=pos(a.lerp(b,float(i+1)/n),.044)
		k.add("box",(u+v)*.5,Vector3(u.distance_to(v)-.012,.154,.182),"bdbbb2","stone",Basis(Quaternion(Vector3.RIGHT,(v-u).normalized())))
func post(p,arm):
	var b=pos(p)
	k.rod(b-Vector3.UP*.13,b+Vector3.UP*8.15,.134,METAL)
	var u=b+Vector3.UP*8.15
	var tip=u+Vector3(arm.x,.64,arm.y)
	k.rod(u,tip,.074,METAL)
	k.add("bead",tip,Vector3(.79,.17,.42),"4e5555","metal")
	k.add("bead",tip-Vector3.UP*.08,Vector3(.63,.076,.35),"d5d5c7","amber")
	tile.lamps.append([tip.x,tip.y,tip.z])

func forecourt():
	var a=local(11.9,36.4)
	k.frame=Transform3D(Basis(Vector3.UP,-2.16),pos(a))
	k.box(0,4.24,0,2.54,9.05,.49,INK,"metal")
	for s in [-1,1]:
		k.box(0,7.53,s*.26,2.42,2.22,.05,RED,"metal")
		k.add("tube",Vector3(0,7.53,s*.32),Vector3(1.82,.066,1.82),WHITE,"stone",Basis(Vector3.RIGHT,PI*.5))
		label("K",0,7.53,s*.383,1.04,1.24,RED,0 if s==1 else PI)
		k.box(0,6.35,.27*s,2.48,.16,.08,GOLD,"amber")
		k.tier=1
		for j in 3:
			var y=5.75-j*.81
			k.box(0,y,.27*s,2.31,.71,.12,"491f20","metal")
			label(["95    —.——","98    —.——","D     —.——"][j],0,y,s*.349,2.04,.38,"ff6c48",0 if s==1 else PI)
		label("CIRCLE K",0,2.56,.36*s,2.22,.4,WHITE,0 if s==1 else PI)
		k.tier=0
	for j in 4:
		var p=local(1+j*2.7,33.6)
		k.frame=Transform3D(Basis(Vector3.UP,-.83),pos(p))
		k.rod(Vector3.ZERO,Vector3.UP*9.1,.087,WHITE)
		if j==1:continue
		for i in 7:
			k.box(-.127-i*.222,8.27,.14*sin(i*.88),.267,1.32,.031,["be272b",INK,"ffc144","d93e29"][j],"stone",Basis(Vector3.UP,.46*cos(i*.88)))
	k.frame=Transform3D.IDENTITY
	for x in [[-21,14],[25,46],[-40,-31]]:
		curb(local(x[0],40.2),local(x[1],40.2))
	curb(local(13.45,39.6),local(13.45,26.1))
	curb(local(13.45,26.1),local(-21,26.1))
	curb(local(-21,26.1),local(-21,39.6))
	post(local(12.7,39.7),Z*1.72)
	post(local(53,38.5),Z*1.7)
	post(local(-18,37),Z*1.5)
	k.tier=1
	# Roadside cantilever and signal array spanning the eastern approach.
	var root=pos(Vector2(849,475.8))
	var end=root+Vector3(Z.x,0,Z.y)*14.65
	k.rod(root,root+Vector3.UP*6.32,.19,METAL)
	k.rod(root+Vector3.UP*6.28,end+Vector3.UP*6.28,.215,METAL)
	k.rod(root+Vector3.UP*5.3,root.lerp(end,.13)+Vector3.UP*6.28,.086,METAL)
	for i in 3:
		var b=root.lerp(end,.93-i*.046)+Vector3.UP*5.74
		k.box(b.x,b.y,b.z,.49,1.06,.38,INK,"metal",Basis(Vector3.UP,-.94))
		for j in 3:
			var v=b+Vector3(X.x*.24,.31-j*.306,X.y*.24)
			var n=MeshInstance3D.new()
			n.mesh=SphereMesh.new()
			n.mesh.radial_segments=8
			n.mesh.rings=4
			n.scale=Vector3(.236,.116,.236)
			n.position=v
			var mat=StandardMaterial3D.new()
			mat.albedo_color=Color("202522")
			mat.emission_enabled=true
			n.material_override=mat
			n.set_meta("tier",1)
			add_child(n)
			tile.heads.append([mat,signal_id,j])
	# Chained bollards at the signalised crossing, outside the carriageway.
	for j in 10:
		var p=pos(local(39+j*1.97,38.3))
		k.add("tube",p+Vector3.UP*.31,Vector3(.26,.65,.26),"b6aaa0","stone")
		if j==9:break
		for s in 4:
			var u=s*.25
			var v=u+.25
			k.rod(p+Vector3.UP*(.55-.21*sin(u*PI))+Vector3(X.x,0,X.y)*1.97*u,p+Vector3.UP*(.55-.21*sin(v*PI))+Vector3(X.x,0,X.y)*1.97*v,.027,INK)
	k.tier=0
	# White apron protectors, flagpole fittings and the slim camera post seen on the road side.
	for x in [-5.7,-1.45,7.23]:
		var foot=pos(local(x,26.86))
		k.add("tube",foot+Vector3.UP*.19,Vector3(1.05,.48,1.05),"d5d3c7","stone")
		k.add("bead",foot+Vector3.UP*.43,Vector3(1.05,.65,1.05),WHITE,"stone")
	var pole=pos(local(-2.87,32.28))
	k.rod(pole,pole+Vector3.UP*6.11,.121,METAL)
	k.rod(pole+Vector3.UP*5.87,pole+Vector3(.72,6.02,.16),.093,METAL)
	k.box(pole.x+.71,pole.y+6.11,pole.z+.16,.56,.27,.25,WHITE,"steel",Basis(Vector3.BACK,-.24))
	k.tier=1
	k.box(pole.x+1.,pole.y+6.06,pole.z+.16,.058,.182,.194,INK,"glass")
	for i in 4:
		var flag=pos(local(1+i*2.7,33.6))
		k.rod(flag+Vector3.UP*1.73,flag+Vector3(.107,9.,0),.014,WHITE)
		k.add("bead",flag+Vector3.UP*9.16,Vector3.ONE*.153,"e2c481","metal")
	k.tier=0
	# Steel trolley arch and four flag bases.
	var feet=pos(local(2,30))
	for j in 4:
		var u=pos(local(1+j*2.7,33.6))
		k.add("tube",u+Vector3.UP*.15,Vector3(.4,.36,.4),"bcb7ab","stone")
	k.tier=2
	for j in 5:
		var u=feet+Vector3(X.x,0,X.y)*(.63*j)
		k.rod(u,u+Vector3.UP*.91,.06,METAL)
		k.rod(u+Vector3.UP*.91,u+Vector3.UP*.91+Vector3(X.x,0,X.y)*.65,.06,RED)
	k.tier=0

func gateway():
	# Closed polyline in survey order, A4 ways 25349528 and 695492143.
	var pts=[]
	for r in tile.r:
		if r[0]=="" and absf(r[2]-7.194)<.001 and r[4]==4:
			for i in range(0,r[1].size()-2,2):pts.append(Vector2(r[1][i],r[1][i+1]))
	assert(pts.size()==15)
	for i in pts.size():
		var a=pts[i-1].move_toward(RING,5.41)
		var b=pts[i].move_toward(RING,5.41)
		curb(a,b)
		k.tier=1
		for j in 3:
			var p=a.lerp(b,(j+.5)/3.).move_toward(RING,.58)
			k.add("bead",pos(p,.18),Vector3(1.88,.5,1.13),["618239","909635","667b39"][j],"leaf")
		k.tier=0
	var face=Basis(Vector3.UP,deg_to_rad(145.))
	k.frame=Transform3D(face,Vector3(RING.x,17.64,RING.y))
	k.add("bead",Vector3(0,-.57,0),Vector3(21.3,2.2,21.3),"728740","leaf")
	k.box(0,.29,4.63,17.14,.36,1.15,"767a74")
	k.box(0,.51,4.63,16.98,.11,1.08,"b5b4ac")
	label("DRUSKININKAI",0,1.57,4.68,17.34,1.92,"faf9ee",0.,.39)
	for i in 3:
		var h=[9.4,12.35,10.45][i]
		var at=k.frame*Vector3((i-1)*3.94,0,-1.45 if i==1 else .4)
		var f=k.frame
		k.frame=Transform3D(face,at)
		k.add("tube",Vector3.UP*(h*.5),Vector3(.47,h,.47),"a99058","metal")
		k.add("tube",Vector3.UP*.85,Vector3(.69,1.43,.69),"716651","steel")
		for j in 3:
			k.add("tube",Vector3.UP*(.33+j*.47),Vector3(.74,.081,.74),"d1ac69","metal")
		k.tier=1
		for j in 9:
			var a=j*TAU/9
			k.rod(Vector3(sin(a)*.24,.77,cos(a)*.24),Vector3(sin(a+.43)*.226,h-.77,cos(a+.43)*.226),.041,"dbc186")
		k.tier=0
		var crown=Node3D.new()
		crown.position=at+Vector3.UP*h
		add_child(crown)
		turbines.append(crown)
		var c=Kit.new(crown)
		c.add("tube",Vector3.ZERO,Vector3(2.42,.36,2.42),"cda248","metal")
		c.add("tube",Vector3.UP*.22,Vector3(2.57,.14,2.57),"efc86e","metal")
		for j in 12:
			var a=TAU*j/12.
			var v=Vector3(sin(a),0,cos(a))
			var tip=v*1.62+Vector3.UP*(1.68 if j%2==0 else 1.14)
			for s in [-1,1]:
				var u=a+s*.245
				c.rod(Vector3(sin(u)*1.2,.23,cos(u)*1.2),tip,.143,"e8b646")
			c.add("bead",tip,Vector3.ONE*.225,"ffe5a0","metal")
			k.rod(Vector3.UP*(h-2.04),v*1.16+Vector3.UP*(h-.19),.116,"a78943")
			k.rod(Vector3.UP*(h-3.74),v*.85+Vector3.UP*(h-1.42),.095,"937339")
			k.rod(v*.85+Vector3.UP*(h-1.42),v*.71+Vector3.UP*(h-.19),.084,"c7a250")
			# Forked branches below the rotating crown, with a solid steel inner fillet.
			k.tier=1
			var node=v*.905+Vector3.UP*(h-2.67)
			var tangent=Vector3(-v.z,0,v.x)
			k.rod(Vector3.UP*(h-5.22),node,.079,"ad8849")
			for sign in [-1,1]:
				var elbow=node+tangent*sign*.281+Vector3.UP*.43
				k.rod(node,elbow,.067,"b89c58")
				k.tier=2
				k.rod(elbow,elbow+Vector3.UP*.61,.052,"d4b467")
				k.tier=1
			k.tier=0
			c.add("box",v*1.22+Vector3.UP*.481,Vector3(.62,.44,.118),"dbb65f","metal",Basis(Vector3.UP,a))
		c.flush()
		k.frame=f
	# Three low strips of clipped planting along the plinth.
	for row in 3:
		k.tier=row
		for j in 23:
			var x=(j-11)*.749
			var z=5.59+row*.63-absf(x)*.088
			var y=.395-row*.066-.0045*x*x
			k.add("bead",Vector3(x,y,z),Vector3(1.09,.49,.82),["486537","8d9b40","587334"][row],"leaf")
	k.tier=3
	for j in 32:k.box((j-15.5)*.52,.392,5.225,.032,.222,.111,"999992","metal")
	k.tier=0
	lamp(-5,1.7,6.2)
	lamp(5,1.7,6.2)
	k.frame=Transform3D.IDENTITY
	for a in [Vector2(3027,836),Vector2(2981,853),Vector2(3022,873)]:
		post(a,a.direction_to(RING)*2.1)

func _process(dt):
	if not station and grade>0:
		for t in turbines:t.rotate_y(dt*.065)

func contact(car):
	if station:
		for a in fixtures:
			var line=Vector2(sin(car.yaw),cos(car.yaw))
			for j in [-1.,0.,1.]:
				var p=car.pos+j*line
				car.contact(p-Geometry2D.get_closest_point_to_segment(p,a-Z*1.4,a+Z*1.4),1.46)
	elif car.pos.distance_to(RING)<10.3:car.contact(car.pos-RING,10.3)

func planting():
	# Branch clusters shared by all the pines in this tile.
	var tree=SurfaceTool.new()
	tree.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in 55:
		var az=i*2.39996
		var h=rng.randf_range(.53,.97)
		var radius=(1.08-h)*.27+.036
		var center=Vector3(sin(az)*radius,h,cos(az)*radius)
		var span=Vector3(.075,.052,.074)*rng.randf_range(.65,1.45)
		var apex=center+Vector3.UP*span.y
		var last=center+Vector3.RIGHT*span.x
		for j in 9:
			var a=TAU*(j+1)/9.
			var tip=center+Vector3(cos(a),rng.randf_range(-.83,.24),sin(a))*span*rng.randf_range(.82,1.22)
			var n=(tip-apex).cross(last-apex).normalized()
			if n.y<0:n=-n
			for v in [apex,tip,last,center-Vector3.UP*span.y,last,tip]:
				tree.set_normal((n*.52+Vector3.UP*.48).normalized())
				tree.set_color(Color(.61,.67,.59) if v.y<center.y else Color(.82,.85,.77))
				tree.add_vertex(v)
			last=tip
	k.shapes.pine=tree.commit()
	k.finishes.leaf.cull_mode=BaseMaterial3D.CULL_DISABLED
	k.finishes.leaf.roughness=1.
	k.finishes.leaf.metallic_specular=0.
	if station:
		for i in 29:
			var p=local(-36+i*2.36,-18-rng.randf_range(0,7))
			pine(p,rng.randf_range(11,19))
		for i in 23:
			var v=local(-36+i*3.1,-28-rng.randf_range(0,8))
			pine(v,rng.randf_range(15.,23.))
		for i in 21:
			pine(local(-36-rng.randf_range(1,9),-12+i*2.3),rng.randf_range(12,18))
		# Low broken tree line masks the coarse DEM beyond the rear of the wash.
		for i in 52:
			var p=local(-36+i*1.46,-16.3-2.6*sin(i*.36))
			k.tier=0
			k.add("bead",pos(p,1.14),Vector3(3.2,3.6+sin(i*1.2),3.12),["345638","364f24","4c6532"][i%3],"leaf")
		for i in 24:
			pine(local(-47+i*3.1,69+rng.randf_range(0,3)),rng.randf_range(12.,17.))
	else:
		for i in 101:
			var a=i*TAU/101
			var p=RING+Vector2(cos(a),sin(a))*rng.randf_range(31.,57.)
			var clear=true
			for r in tile.r:
				for j in range(2,r[1].size(),2):
					if Geometry2D.get_closest_point_to_segment(p,Vector2(r[1][j-2],r[1][j-1]),Vector2(r[1][j],r[1][j+1])).distance_to(p)<10:clear=false
			if clear:pine(p,rng.randf_range(12,20))
	k.tier=0

func pine(p,h):
	var o=pos(p)
	k.tier=0
	k.rod(o-Vector3.UP*.38,o+Vector3.UP*h*.87,h*.016,"755039","stone")
	k.add("pine",o,Vector3.ONE*h,["365531","2e4a31","344b2e","45592c"][rng.randi()%4],"leaf",Basis(Vector3.UP,rng.randf_range(0,6.28)))
	k.tier=2
	for j in 6:
		var a=j*2.4
		var u=.48+j*.051
		var end=o+Vector3(.14*sin(a),u+.08,.14*cos(a))*h
		k.rod(o+Vector3.UP*h*u,end,.082,"624334","stone")
		k.add("bead",end,Vector3(.135,.064,.13)*h,"496042","leaf")
	k.tier=0
