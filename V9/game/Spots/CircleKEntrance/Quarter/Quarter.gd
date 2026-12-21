extends Node3D
# Local metres along Čiurlionio towards town and perpendicular towards retail.
const U=Vector2(-.88047,-.47410)
const V=Vector2(-.47410,.88047)
const ORIGIN=Vector2(840,456)
const Kit=preload("res://Detail/Kit.gd")
const Ground=preload("res://Roads/Terrain.gd")
const ICE="edece2"
const IRON="475156"
const ALU="a6a8a5"
const INK="25292c"
const CELLS=["1,0","1,1","2,0","2,1"]
var k
var tile
var cell
var dark=false
var signs=[]
var windows=ShaderMaterial.new()
var rng=RandomNumberGenerator.new()

static func uv(p):
	var v=p-ORIGIN
	return Vector2(v.dot(U),v.dot(V))

static func point(u,v):
	return ORIGIN+U*u+V*v

static func zone(p):
	var a=uv(p)
	return (a.x>16 and a.x<184 and a.y>-48 and a.y<34) or (a.x>67 and a.x<181 and a.y>-134 and a.y<=-48) or (abs(a.x)<30 and a.y>-65 and a.y<36)

static func parked_area(p):
	var z=uv(p)
	return zone(p) or (z.x>40 and z.x<106 and z.y>34 and z.y<119)

static func level(p,old):
	var a=uv(p)
	var m=smoothstep(-26.,6.,a.x)*(1.-smoothstep(172.,199.,a.x))
	var side=smoothstep(-115.,-65.,a.y)*(1.-smoothstep(34.,59.,a.y))
	var cross=(1.-smoothstep(15.,33.,abs(a.x)))*smoothstep(-86.,-35.,a.y)*(1.-smoothstep(15.,39.,a.y))
	return lerpf(old,2.52-.0018*(a.x-94.)+.0015*a.y,maxf(m*side,cross))

# V8 merged non-indexed triangles. Remove only the ranges belonging to the three UIDs.
func cut(i,start,stop):
	var arrays=tile.parts[i][6]
	for j in [Mesh.ARRAY_VERTEX,Mesh.ARRAY_NORMAL,Mesh.ARRAY_TEX_UV,Mesh.ARRAY_COLOR]:
		if arrays[j]==null:continue
		var tmp=arrays[j].slice(0,start)
		tmp.append_array(arrays[j].slice(stop))
		arrays[j]=tmp

func prepare(d,id):
	tile=d
	cell=id
	name="CiurlionioQuarter"
	if id=="1,1":
		assert(d.b[1][0]==200030034 and d.b[2][0]==200030124)
		cut(0,48,336)
		cut(1,432,3132)
		cut(2,6,66)
		cut(3,0,6)
		d.parts=d.parts.slice(0,4)+d.parts.slice(10)
	if id=="2,0":
		assert(d.b[0][0]==200029866)
		cut(0,0,360)
		cut(1,0,84)
		cut(2,0,84)
		d.parts.remove_at(5)
		d.parts.remove_at(3)
	if id=="2,1":
		# After Entrance.prepare, remove the old floating signal dots and their pole decals.
		for i in [8,7,2,1,0]:d.parts.remove_at(i)
	for j in 25:
		for i in 25:
			var p=d.base+Vector2(i,j)*16
			d.h[j*25+i]=roundi(100.*level(p,d.h[j*25+i]*.01))
	d.park=d.park.filter(func(a):return not parked_area(Vector2(a[0],a[2])))
	d.lamps=d.lamps.filter(func(a):return not parked_area(Vector2(a[0],a[2])))
	for key in d.batch.keys():
		var tree=int(key) in [8,9,11,12,13]
		var raw=d.batch[key]
		var n=12 if tree else 36
		var keep=PackedByteArray()
		for i in range(0,raw.size(),n):
			var p=d.base+Vector2(raw.decode_s16(i),raw.decode_s16(i+4))/32. if tree else Vector2(raw.decode_float(i+4),raw.decode_float(i+12))
			if not zone(p):keep.append_array(raw.slice(i,i+n))
		d.batch[key]=keep
	# Split the customer apron into drivable bands around the two entrances.
	for rect in [[48,108,13,28],[109,178,12,21],[55,61,7,22],[109,115,7,28]]:
		var poly=PackedFloat32Array()
		for t in [[0,2],[1,2],[1,3],[0,3]]:
			var p=point(rect[t[0]],rect[t[1]])
			poly.append_array([p.x,p.y])
		d.lots.append([poly])

func paving(mat):
	var sh=Shader.new()
	var uniforms="uniform sampler2D quarter_plan : source_color,filter_linear_mipmap_anisotropic, repeat_disable;\n"
	sh.code=mat.shader.code.replace("varying vec3 world;",uniforms+"varying vec3 world;").replace("float turf=","""
 vec2 offset=p-vec2(840.,456.);
 vec2 coord=vec2(dot(offset,vec2(-.88047,-.47410)),dot(offset,vec2(-.47410,.88047)));
 vec2 st7=(coord+vec2(35.,100.))/vec2(250.,175.);
 vec4 paint=texture(quarter_plan,st7);
 float blend=paint.a*smoothstep(.0,.04,min(min(st7.x,st7.y),min(1.-st7.x,1.-st7.y)));
 if(coord.x<-.5 && coord.y>7.)blend*=smoothstep(-13.,-2.,coord.x);
 c=mix(c,paint.rgb,blend);
 float turf=""").replace("float pools=","""
 if(blend>.2 && fine){
    vec2 block=coord*vec2(3.9,7.);
    block.x+=.5*mod(floor(block.y),2.);
    vec2 gap=abs(fract(block)-.5);
    float joint=smoothstep(.439,.5,max(gap.x,gap.y));
    d*=1.-.21*sidewalk*joint;
    d*=mix(1.,.87+.28*texture(grass,p*.066).g,turf);
 }
 float pools=""")
	var params={}
	for key in ["diffuse","asphalt","grass","paving","wet","snow","fine","plan","area"]:
		var x=mat.get_shader_parameter(key)
		if x!=null:params[key]=x
	mat.shader=sh
	for key in params:mat.set_shader_parameter(key,params[key])
	mat.set_shader_parameter("quarter_plan",preload("res://Spots/CircleKEntrance/Quarter/Quarter.svg"))

func build(q,signals):
	paving(tile.mat)
	rng.seed=743018
	k=Kit.new(self)
	windows.shader=preload("res://Spots/CircleKEntrance/Quarter/Windows.gdshader")
	k.finishes.pane=windows
	k.finishes.leaf.metallic_specular=.04
	k.finishes.leaf.roughness=1.
	if cell=="1,1":
		shell(1,10.11,"b7b2a1")
		shell(2,8.81,"b9a883")
		retail()
		grocery()
	if cell=="2,0":
		shell(0,7.42,"ddbd76")
		school()
	k.frame=Transform3D.IDENTITY
	k.tier=0
	street(signals)
	k.flush()
	configure(q)

func configure(q):
	windows.set_shader_parameter("cheap",q<2)
	Kit.lod(self,q)

func climate(night):
	if dark==night:return
	dark=night
	for mat in signs:mat.emission_energy_multiplier=1.12 if dark else .13

func base(p,y,normal):
	k.frame=Transform3D(Basis(Vector3.UP,atan2(normal.x,normal.y)),Vector3(p.x,y,p.y))

func box(x,y,z,w,h,d,c,mat="stone"):
	k.box(x,y,z,w,h,d,c,mat)

func word(txt,x,y,z,w,h,color,backlit=true):
	var mesh=TextMesh.new()
	mesh.font=ThemeDB.fallback_font
	mesh.font_size=96
	mesh.text=txt
	mesh.depth=.044
	var size=mesh.get_aabb().size
	var n=MeshInstance3D.new()
	n.mesh=mesh
	n.transform=k.frame*Transform3D(Basis.from_scale(Vector3(w/size.x,h/size.y,1)),Vector3(x,y,z))
	var m=StandardMaterial3D.new()
	m.albedo_color=Color(color)
	if backlit:
		m.emission_enabled=true
		m.emission=Color(color)
		m.emission_energy_multiplier=.13
		signs.append(m)
	n.material_override=m
	n.set_meta("tier",k.tier)
	n.visibility_range_end=174 if k.tier==0 else 85
	add_child(n)

func shell(idx,h,tint):
	var flat=tile.b[idx][1][0]
	var poly=PackedVector2Array()
	for i in range(0,flat.size()-2,2):poly.append(Vector2(flat[i],flat[i+1]))
	if idx==0:
		roof_cap(poly.slice(0,24),h)
		roof_cap(PackedVector2Array([poly[0],poly[23],poly[24],poly[29]]),4.47)
		roof_cap(poly.slice(24),5.03)
		for edge in [[0,23,7.42],[24,29,5.03]]:
			var a=poly[edge[0]]
			var b=poly[edge[1]]
			var side=a.direction_to(b)
			base((a+b)*.5,2.52,Vector2(-side.y,side.x))
			box(0,(4.38+edge[2])*.5,0,a.distance_to(b),edge[2]-4.38,.26,"a38254")
	else:roof_cap(poly,h)
	for i in poly.size():
		var a=poly[i]
		var b=poly[(i+1)%poly.size()]
		var t=a.direction_to(b)
		var normal=Vector2(-t.y,t.x)
		if Geometry2D.is_point_in_polygon((a+b)*.5+normal*.2,poly):normal=-normal
		base((a+b)*.5,2.52,normal)
		var w=a.distance_to(b)
		var top=h
		if idx==0 and i>=23:top=4.47 if i in [23,29] else 5.03
		box(0,top*.5-1.6,-.18,w+.03,top+3.2,.36,tint)
		box(0,.1,.04,w,.77,.13,"827969")
		box(0,top,.024,w+.24,.23,.39,IRON,"metal")
		if w<9.:continue
		if idx==1 and i in [12,14]:continue
		if idx==2 and i in [3,4]:continue
		if idx==0 and i in [21,23,25]:continue
		if idx==2:
			for j in range(1,int(w/3.)):
				box(-w*.5+j*3,4.14,.02,.075,8.4,.09,"928570")
		else:
			k.tier=1
			var count=maxi(1,int(w/3.75))
			for j in count:
				var x=-w*.5+w*(j+.5)/count
				for l in (1 if top<6 else (2 if idx==0 else 3)):
					pane(x,1.98+l*(3.52 if idx==0 else 3.19),.08,w/count*.69,1.89,"ddd9ca" if idx==0 else IRON)
			k.tier=0

func roof_cap(poly,h):
	var roof=SurfaceTool.new()
	roof.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in Geometry2D.triangulate_polygon(poly):
		var p=poly[i]
		roof.set_normal(Vector3.UP)
		roof.add_vertex(Vector3(p.x,2.52+h,p.y))
	var m=StandardMaterial3D.new()
	m.cull_mode=BaseMaterial3D.CULL_DISABLED
	m.albedo_color=Color("616467")
	roof.set_material(m)
	var node=MeshInstance3D.new()
	node.mesh=roof.commit()
	add_child(node)

func pane(x,y,z,w,h,frame):
	box(x,y,z,w,h,.14,frame,"metal")
	box(x,y,z+.079,w-.13,h-.14,.035,["7d8687","acacb0","66777a","bab8b5"][absi(roundi(x*4.2))%4],"pane")
	var old=k.tier
	k.tier=maxi(1,old)
	box(x,y+.24*h,z+.109,w-.06,.05,.06,frame)
	box(x,y,z+.11,.057,h-.06,.06,frame)
	k.tier=old

func retail():
	# Wall 14 of 200030034. Left logo bay, directory, six two-storey window bays.
	base(Vector2(772,456.5),2.52,Vector2(.460, -.888))
	box(22.8,6.65,.051,45.55,7.05,.17,"c2bdad")
	box(22.85,1.69,.13,45.48,3.55,.37,"393e40")
	for j in 26:
		var x=.96+j*1.745
		pane(x,1.63,.37,1.69,2.94,"394045")
		if j in [6,7,16,17,23]:
			box(x,1.16,.54,.07,.63,.1,ICE,"steel")
		k.tier=2
		box(x,1.05,.509,1.59,.066,.029,"ced5d1")
		if j%4==0:box(x+.28,1.56,.506,.72,.83,.03,"976243")
		k.tier=0
	box(23.,3.23,1.52,46.6,.19,3.36,IRON,"metal")
	box(23.,3.14,3.19,46.6,.29,.12,"c5c6bf","metal")
	box(23.,2.85,.56,45.65,.55,.18,"27282d")
	for i in 12:
		box(.9+i*3.94,1.52,2.98,.108,3.06,.104,IRON,"steel")
		k.tier=1
		box(.9+i*3.94,3.05,1.64,.072,.15,3.03,ALU,"steel")
		k.tier=0
	for j in 6:
		var x=17.15+j*5.12
		box(x,6.56,.18,4.81,5.49,.18,"623e3c")
		for r in 2:
			for i in 4:
				pane(x+(i-1.5)*1.15,4.96+r*3.,.31,1.157,2.05,"34363a")
		box(x-2.52,6.77,.25,.32,6.42,.51,"d6d1bc")
		k.tier=1
		box(x,3.8,.47,4.8,.097,.34,ALU,"metal")
		k.tier=0
	for i in 6:
		k.tier=1
		var tint=["d0bf87","538549","987149","456da1","777995","e2d3bb"][i]
		for j in 4:
			box(11.93+.58*j,9.16-i*1.03,.435,.44,.28+.06*((i+j)%3),.06,tint)
	k.tier=0
	box(6.,6.63,.23,10.95,2.03,.22,"55453b")
	word("SENUKAI",6.,6.65,.41,9.76,1.34,"f8ca49")
	box(12.81,6.6,.21,3.47,6.23,.23,"7c796f")
	for j in 6:
		box(12.81,9.16-j*1.03,.35,3.34,.93,.12,["353031","ebede3","dfdfd8","f6efe0","f1f0eb","692039"][j])
	base(Vector2(784.5,466),2.52,Vector2(.461,-.887))
	box(7.5,6.5,.04,14.95,6.9,.16,"b6ad98")
	for j in 8:pane(.95+1.85*j,1.78,.21,1.79,2.91,IRON)
	box(7.55,3.36,.98,15.2,.23,2.15,ALU,"metal")
	k.tier=1
	for j in 17:box(.45+j*.88,6.5,.16,.031,6.48,.06,"998e7b")
	k.tier=0

func grocery():
	base(Vector2(725,421.5),2.52,Vector2(.4698,-.8827))
	for i in 5:
		box(4.+5.77*i,6.52,.38,5.52,1.82,.13,"505340")
		box(4.+5.77*i,6.52,.48,5.1,.12,.08,"c7caaa")
	box(30.8,2.19,.04,61.64,4.82,.31,"676457")
	box(30.8,6.56,.12,61.64,4.38,.42,"c6b58e")
	box(30.8,4.45,.32,61.82,.21,.45,"eee1c1")
	box(30.8,8.83,.08,61.95,.25,.53,IRON,"metal")
	for j in 15:
		pane(30.85+j*2.,1.95,.3,1.96,3.35,IRON)
		box(30.85+j*2.,1.72,.44,1.9,.16,.03,"73a749")
	for j in 20:
		k.tier=1
		box(1.38+j*3.,6.57,.344,.038,4.13,.05,"a39270")
	k.tier=0
	box(45.,3.92,1.27,32.24,.25,2.57,"cac3aa","metal")
	for x in [30.,42.,53.,60.]:box(x,1.79,2.36,.15,4.17,.16,IRON,"steel")
	for x in [48.]:
		box(x,6.46,.49,9.25,3.37,.39,ICE)
		word("IKI",x,6.5,.73,5.69,2.23,"267337")
		box(x,5.05,.72,5.74,.19,.09,"e7ba15")
	for x in [1.5,6.]:box(x,9.47,-2.81,.18,1.81,.18,IRON)
	box(3.68,11.06,-2.9,5.14,3.36,5.14,"e4e6d9")
	word("IKI",3.68,11.09,-.28,3.47,2.07,"34753b")
	base(Vector2(725,421.5),2.52,Vector2(.8805,.474))
	box(-18.94,6.5,.05,38.04,4.43,.17,"c3af8b")
	box(-18.94,2.14,.04,38.04,4.41,.2,"656354")
	word("PREKYBOS CENTRAS",-17.9,6.61,.17,18.9,.93,"46664f",false)
	word("IKI",-2.89,11.09,-1.018,3.47,2.07,"34753b")

func school():
	# SE wing, recessed glazed lobby, single-storey west wing. Front faces street.
	base(Vector2(748,360),2.52,Vector2(-.4803,.8771))
	box(23.93,3.54,.06,47.76,7.63,.18,"e8ce8e")
	box(23.93,5.61,.21,47.38,2.77,.16,"e9e9df")
	box(23.93,.36,.15,47.68,.64,.31,"a38c75")
	for i in 12:
		var x=2.44+i*3.89
		pane(x,5.62,.31,3.79,2.43,"f3f1e7")
		pane(x,2.23,.27,3.06,2.23,"f6f1e7")
		box(x,1.055,.43,3.18,.088,.42,ICE)
		box(x,4.36,.42,3.87,.096,.43,ICE)
		if i in [3,8]:
			box(x,2.22,.42,3.10,2.21,.04,"edeae2")
			pane(x,2.22,.46,1.8,2.1,ICE)
		k.tier=1
		box(x+.97,5.6,.47,.075,2.41,.084,ICE)
		box(x-.97,5.6,.47,.075,2.41,.084,ICE)
		k.tier=0
	for x in [.12,47.67]:
		box(x,3.64,.18,.55,8.35,.73,"936c48")
		box(x,7.86,.18,.74,.15,.86,"585656")
		k.tier=2
		for i in 32:box(x,.26+i*.227,.55,.49,.027,.037,"c69e75")
		k.tier=0
	for x in [9.,26.,42.]:
		box(x,7.72,-2.,3.1,.43,1.22,"686864","metal")
		box(x,8.01,-2.,3.3,.14,1.46,IRON,"metal")
	# Low connector and entrance behind a projecting cornice.
	base(Vector2(731,349),2.52,Vector2(-.477,.879))
	box(9.92,2.21,.18,20.13,4.69,.55,"d7b575")
	box(9.92,4.44,.43,20.47,.36,1.16,"f1e8cd")
	for j in 6:pane(1.59+j*2.35,2.29,.49,2.29,2.59,ICE)
	for j in 4:
		pane(14.86+j*1.23,1.93,.54,1.226,3.19,ICE)
		box(14.77+j*1.23,1.5,.69,.048,.73,.079,"8e948f","steel")
	box(16.74,3.89,1.66,6.94,.27,3.38,"755642","metal")
	box(16.74,4.41,1.66,6.94,.87,.41,"805a42")
	word("ATGIMIMO MOKYKLA",16.74,4.42,1.92,6.25,.42,ICE,false)
	for i in 4:box(16.7,.044+i*.112,2.46-i*.22,6.75,.14,4.3-i*.43,"aca69f")
	for x in [13.6,19.83]:
		box(x,2.18,2.88,.18,3.46,.21,ALU,"steel")
		k.rod(Vector3(x,.91,4.48),Vector3(x,1.35,3.15),.066,ALU)
	base(Vector2(710.5,342),2.52,Vector2(-.466,.885))
	box(10.64,2.51,.06,21.1,5.21,.26,"dbbc74")
	box(10.64,4.98,.12,21.38,.26,.54,"62554a","metal")
	for j in 7:pane(4.01+j*2.49,2.45,.29,2.44,2.91,ICE)
	box(20.93,2.46,.36,.63,5.43,1.05,"895a3e")

func at(u,v,y=0.):
	var p=point(u,v)
	# Surface samples at the boundaries use the same height profile as the adjacent cell.
	var t=p-tile.base
	var h=Ground.height(tile.h,t) if t.x>=0 and t.y>=0 and t.x<384. and t.y<384. else level(p,2.52)
	return Vector3(p.x,h+y,p.y)

func belongs(u,v):
	return Rect2(tile.base,Vector2(384,384)).has_point(point(u,v))

func curb(u,v,end,w):
	var n=ceili(Vector2(end-u,w-v).length()/1.82)
	for j in n:
		var t=float(j)/n
		var b=float(j+1)/n
		var a=at(lerpf(u,end,t),lerpf(v,w,t),.047)
		var c=at(lerpf(u,end,b),lerpf(v,w,b),.047)
		if not belongs(lerpf(u,end,(t+b)*.5),lerpf(v,w,(t+b)*.5)):continue
		k.add("box",(a+c)*.5,Vector3(a.distance_to(c)-.02,.16,.16),"b9b9af","stone",Basis(Quaternion(Vector3.RIGHT,(c-a).normalized())))

func street(signals):
	for edge in [[17,-8,108,-8],[116,-8,165,-8],[15,8,55,8],[61,8,109,8],[116,8,174,8],[7,-55,7,-17],[-7,-55,-7,-19],[8,16,8,44],[48,13,54,13],[61,13,109,13],[62,28,106,28],[119,21,173,21]]:
		curb(edge[0],edge[1],edge[2],edge[3])
	for a in [[21,-9],[19,9],[56,-9],[66,9],[71,-9],[119,9],[146,-9],[164,9],[8,-35],[-9,-17],[9,26],[80,25],[103,25]]:
		if not belongs(a[0],a[1]):continue
		var b=at(a[0],a[1])
		var pole=b+Vector3.UP*8.15
		k.rod(b-Vector3.UP*.17,pole,.123,"8c9295")
		var ray=V*signf(-a[1]) if absf(a[0])>10 else U*signf(-a[0])
		var tip=pole+Vector3(ray.x,0,ray.y)*2.12+Vector3.UP*.62
		k.rod(pole,tip,.074,ALU)
		k.add("bead",tip,Vector3(.68,.193,.47),"686c6c","metal")
		k.add("bead",tip-Vector3.UP*.073,Vector3(.58,.078,.38),ICE,"amber")
		tile.lamps.append([tip.x,tip.y,tip.z])
	for a in [[15,-11],[16,11],[9,-14],[-9,-14],[12,24],[9,17],[110,-10],[108,10],[64,14],[102,23]]:
		if not belongs(a[0],a[1]):continue
		var b=at(a[0],a[1])
		base(point(a[0],a[1]),b.y,(-V if a[1]<0 else V) if a[0]<14 else (U if a[1]>0 else -U))
		box(0,1.44,0,.063,3.15,.063,ALU,"steel")
		box(0,2.75,0,.87,.87,.1,ALU,"metal")
		box(0,2.75,.064,.79,.79,.04,"1d5396")
		if a[1]>13 and a[0]>25:word("P",0,2.75,.098,.43,.58,ICE,false)
		else:
			k.tier=0
			for i in 10:box(0,2.49+i*.056,.099,.621-.059*i,.059,.02,ICE)
			k.rod(Vector3(-.065,2.8,.124),Vector3(.036,2.64,.124),.078,INK)
			k.rod(Vector3(.036,2.64,.124),Vector3(.122,2.52,.124),.05,INK)
			k.rod(Vector3(.016,2.67,.124),Vector3(-.105,2.52,.124),.05,INK)
			k.add("bead",Vector3(-.082,2.87,.124),Vector3.ONE*.083,INK,"stone")
			k.tier=0
	k.frame=Transform3D.IDENTITY
	for lane in [[74,11.8],[111,-10.7]]:
		if not belongs(lane[0],lane[1]):continue
		base(point(lane[0],lane[1]),at(lane[0],lane[1]).y,U if lane[1]>0 else -U)
		box(0,1.71,0,.088,3.54,.088,ALU,"metal")
		box(0,3.12,.03,1.52,1.15,.095,ICE)
		box(0,3.12,.095,1.44,1.07,.043,"1d5396")
		for i in 3:
			var x=(i-1)*.46
			box(x,3.08,.14,.071,.71,.036,ICE)
			var tip=Vector3(x,3.49,.14)
			for side in [-1,1]:
				k.rod(tip,tip+Vector3(.119*side,-.16,0),.052,ICE,"stone")
	k.frame=Transform3D.IDENTITY
	if cell=="2,1":
		var idx=0
		for j in signals.size():
			if signals[j].x==840 and signals[j].z==456:idx=j
		for a in [[17,9,0,-1],[9,-16,-1,0],[-9,23,1,0]]:
			var b=at(a[0],a[1])
			var arm=U*a[2]+V*a[3]
			var far=b+Vector3.UP*6.395+Vector3(arm.x,0,arm.y)*13.2
			var top=b+Vector3.UP*6.395
			k.rod(b,top,.17,ALU)
			k.rod(top,far,.19,ALU)
			k.rod(top-Vector3.UP*.87,top.lerp(far,.109),.077,ALU)
			var facing=U if a[2]==0 else (V if a[1]>0 else -V)
			for j in 3:
				var p=top.lerp(far,.87-.047*j)-Vector3.UP*.58
				var basis=Basis(Vector3.UP,atan2(facing.x,facing.y))
				k.add("box",p,Vector3(.48,1.14,.36),INK,"metal",basis)
				for lamp in 3:
					var f="head"+str(absi(a[2]))+str(lamp)
					if not k.finishes.has(f):
						var m=StandardMaterial3D.new()
						m.albedo_color=Color("2b2824")
						m.emission_enabled=true
						k.finishes[f]=m
						tile.heads.append([m,idx,lamp,atan2(facing.x,facing.y)])
					k.add("bead",p+basis*Vector3(0,.34-lamp*.34,.182),Vector3(.264,.262,.113),ICE,f,basis)
		# Chain-linked bollards and advertising frame, no photo or made-up event copy.
		for j in 14:
			var b=at(11+j*1.82,10.1)
			k.add("tube",b+Vector3.UP*.26,Vector3(.29,.64,.29),"a69986","stone")
			for s in 4:
				if j==13:break
				var x=s*.25
				var t=x+.25
				k.rod(at(11+(j+x)*1.82,10.1,.56-.18*sin(x*PI)),at(11+(j+t)*1.82,10.1,.56-.18*sin(t*PI)),.026,INK)
		base(point(28,16),at(28,16).y,-U)
		for x in [-2.,2.]:box(x,1.31,0,.29,2.69,.29,IRON,"metal")
		box(0,3.93,0,7.18,3.91,.34,INK)
		box(0,3.93,.186,6.95,3.68,.05,"1c4451")
		for r in 5:
			k.rod(Vector3(-2.87,3.1+r*.22,.24),Vector3(2.8,3.7+r*.22,.24),.076,"6bafb4")
		k.frame=Transform3D.IDENTITY
	if cell=="2,0":
		for j in 2:
			var a=at(132+j*3,-29)
			k.rod(a,a+Vector3.UP*7.7,.083,ALU)
			if j==0:
				for s in 3:k.add("box",a+Vector3(.84,7.35-s*.36,0),Vector3(1.67,.353,.04),["e5ba2b","247947","a02d2c"][s],"stone")
	greenery()

func greenery():
	var grove=preload("res://Detail/Grove.gd").new()
	grove.make(k,rng)
	k.finishes.leaf.backlight_enabled=false
	k.finishes.leaf.roughness=1.
	k.finishes.leaf.metallic_specular=.0
	# Trees visible in the school verge and along the corner, then the pine stands.
	for t in [[68,-18,9],[45,19,10],[59,-27,11],[68,-32,8],[82,-27,5],[90,-29,4],[101,-30,4.5],[112,-31,5],[149,-32,9],[160,-34,11],[171,-29,8],[186,-17,9],[31,22,10],[38,27,9],[22,-38,11],[59,-15,6]]:
		if belongs(t[0],t[1]):grove.plant(k,at(t[0],t[1]),t[2],rng)
	for j in 3:
		for i in 9:
			var u=19+i*4.12+j*1.44
			var v=-26-j*6.23+1.6*sin(i*3.)
			if belongs(u,v):tree(u,v,11.+fmod(i*2.31+j*4.8,7.))
	for i in 10:
		if belongs(17+i*3.,-17):tree(17+i*3.,-17,10.+sin(i)*3.)
	for i in 8:
		if belongs(19+i*3.1,20+i*.56):tree(19+i*3.1,20+i*.56,11.+sin(i)*3.)
	k.tier=0
	for i in 24:
		var u=91+i*.78
		if belongs(u,-34):
			k.add("bead",at(u,-34,.32),Vector3(1.1,.79,.93),"4d6c34","leaf")
			k.tier=2
			k.add("bead",at(u,-34,.71),Vector3(.37,.23,.38),"aa5355","stone")
			k.tier=0

func tree(u,v,h):
	var o=at(u,v)
	k.tier=0
	k.rod(o-Vector3.UP*.35,o+Vector3.UP*h*.89,.263,"6c5040","stone")
	for i in 11:
		var a=i*2.41
		var offset=Vector3(sin(a),0,cos(a))
		var b=o+Vector3.UP*h*(.61+.032*i)+offset*(2.14-.125*i)
		k.tier=0
		k.add("bead",b,Vector3(3.12,2.05,3.47),"355737" if i<6 else "486337","leaf")
		k.tier=1
		k.rod(o+Vector3.UP*h*(.56+.032*i),b,.081,"735539","stone")
		k.add("crown",b,Vector3(4.6,2.82,4.6),"557342","leaf",Basis(Vector3.UP,a))
	k.tier=0

