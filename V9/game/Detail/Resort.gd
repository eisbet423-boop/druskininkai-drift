extends Node3D
# Positive local Z faces out of the selected surveyed edge. Y is world height.
const Kit=preload("res://Detail/Kit.gd")
const LIGHT="eadfca"
const INK="34434a"
var k
var assets
var uid
var glass=ShaderMaterial.new()

func wall(j):
	var a=assets.facades[uid][str(j)]
	var p=Vector3(a[0],0,a[1])
	var q=Vector3(a[2],0,a[3])
	k.frame=Transform3D(Basis(Vector3.UP,deg_to_rad(180.-a[4])),(p+q)*.5)
	return p.distance_to(q)

func sample_color(target,ratio):
	var rgb=assets.palette[uid].rgb
	return Color8(rgb[0],rgb[1],rgb[2]).lerp(Color(target),ratio)

func setup(id,survey,q):
	name="Resort"
	assets=survey
	k=Kit.new(self)
	glass.shader=preload("res://Detail/Facade.gdshader")
	k.finishes.ribbon=glass
	if id=="-2,-2":timber()
	if id=="-1,0":civic()
	if id=="-4,-5":arena()
	if id=="1,0":
		uid="1,0#21"
		market()
		uid="1,0#8"
		school()
	if id=="-1,-1":
		uid="-1,-1#0"
		church()
	if id=="-1,-3":
		uid="-1,-3#2"
		aqua()
	if id=="-2,-1":
		uid="-2,-1#12"
		villa()
		uid="-2,-1#11"
		hotel()
	if id=="0,0":
		uid="0,0#32"
		wall(2)
		k.box(0,3.54,.12,18.55,.29,.45,sample_color("862744",.8),"metal")
		for x in [-5.,1.,7.]:k.box(x,3.33,.38,.72,.07,.29,LIGHT,"amber")
	k.flush()
	k=null
	assets=null
	configure(q)

func configure(q):
	glass.set_shader_parameter("cheap",q<2)
	Kit.lod(self,q)

func lettering(label,x,y,z,w,h,color):
	var text=TextMesh.new()
	text.text=label
	text.font=ThemeDB.fallback_font
	text.font_size=64
	text.depth=.052
	text.pixel_size=.01
	var size=text.get_aabb().size
	var n=MeshInstance3D.new()
	n.mesh=text
	n.transform=k.frame*Transform3D(Basis.IDENTITY.scaled(Vector3(w/size.x,h/size.y,1)),Vector3(x,y,z))
	var m=StandardMaterial3D.new()
	m.albedo_color=Color(color)
	m.emission_enabled=true
	m.emission=Color(color)
	m.emission_energy_multiplier=.36
	n.material_override=m
	n.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	n.visibility_range_end=170
	add_child(n)

func rail(x,y,z,w,h,count,stone):
	var c=LIGHT if stone else INK
	k.box(x,y+h,z,w,.123,.16,c)
	k.box(x,y,z,w,.106,.165,c)
	for i in count+1:
		var col=x-w*.5+w*float(i)/count
		k.box(col,y+h*.5,z,.077,h,.077,c)
		if stone:k.add("bead",Vector3(col,y+h*.43,z),Vector3(.171,h*.55,.171),LIGHT,"stone")

func panes(x,y,z,w,h,n):
	var dx=w/n
	k.box(x,y,z,w,h,.098,INK,"metal")
	for j in n:
		k.box(x-w*.5+(j+.5)*dx,y,z+.064,dx-.081,h-.13,.064,Color(.31+.2*(j%3),0.,.25+.32*(j%2)),"ribbon")
	k.box(x,y+h*.23,z+.118,w,.066,.086,"899899","metal")

func market():
	var panel=sample_color("595d61",.68)
	for j in [0,1,2]:
		var w=wall(j)
		k.tier=0
		k.box(0,4.14,.28,w+.19,9.34,.83,panel,"metal")
		k.box(0,8.85,.42,w+.27,.25,1.08,"858889","metal")
		k.box(0,1.23,.76,w,1.28,.16,"797872")
		k.tier=1
		var n=roundi(w/1.26)
		for i in n:k.box(-w*.5+(i+.5)*w/n,5.27,.706,.036,6.91,.083,"24292e","metal")
		for y in [3.77,6.07]:k.box(0,y,.71,w,.047,.05,"1a2429","metal")
	k.tier=0
	wall(1)
	k.box(-13.,6.38,.88,18.9,2.38,.11,"243347","metal")
	lettering("MAXIMA",-13.,6.39,1.,16.8,1.52,"96baf8")
	lettering("X",-13.72,6.42,1.07,2.61,1.85,"ff442f")
	for x in [-1.17,1.17]:
		k.box(x,6.48,.88,1.92,1.89,.165,"edeae4")
		lettering("X",x,6.51,1.04,1.59,1.43,"dc3735")
	panes(14.55,3.54,.87,17.1,4.08,11)
	k.box(15.7,5.46,2.34,10.06,.37,3.87,"7b8081","metal")
	k.box(15.7,5.21,4.24,9.82,.05,.22,"ffecd6","amber")
	for x in [11.02,20.36]:k.rod(Vector3(x,.26,4.15),Vector3(x,5.33,4.15),.187,INK)
	for x in [14.52,16.9]:panes(x,2.92,1.09,2.35,3.17,2)
	k.box(15.65,.83,2.5,9.81,1.05,3.64,"a29e96")
	k.tier=1
	for x in [-27.,-8.,6.,24.]:
		k.box(x,7.53,1.23,.48,.13,.86,INK,"metal")
		k.box(x,7.44,1.51,.391,.052,.25,"f0ead4","amber")

func school():
	k.tier=1
	for j in [8,10,11]:
		var w=wall(j)
		k.box(0,6.11,.07,w,.19,.27,"ece5d1")
		k.box(.4*w,3.21,.08,w*.13,5.91,.212,sample_color("aa4c32",.58))
		if j==11:
			k.box(0,3.62,.73,w,.275,1.55,"d7d2c2")
			panes(0,1.87,.15,4.24,2.91,4)

func aqua():
	var panel=sample_color("738694",.6)
	for j in [0,1,2,3,4,5,6,7,10,11,15,16,17,18,19,20,21,22,32,33,34,35,46,47,48,49,50,51,52,53,54,55]:
		var w=wall(j)
		k.tier=0
		k.box(0,.41,.014,w+.116,20.13,.194,panel,"metal")
		k.box(0,10.7,.14,w+.32,.318,.57,"e1e2db","metal")
		var n=maxi(2,roundi(w/2.1))
		for level in [1.71,5.44,8.97]:
			panes(0,level,.157,w,2.72,n)
			k.box(0,level-1.42,.26,w+.22,.22,.46,"bcc4c3","metal")
		if j<=7 or j in [16,17,18,19,20,21]:
			panes(0,-6.02,.31,w,3.72,n)
			k.box(0,-3.78,.59,w+.51,.255,1.24,INK,"metal")
			k.box(0,-.58,.27,w+.202,.241,.598,"d6d4cd","metal")
		k.tier=1
		for h in [3.23,3.48,3.72,7.15,7.47,-1.05,-1.37,-2.8]:k.box(0,h,.267,w+.16,.118,.24,"bfc5bf","metal")
	k.tier=0
	wall(3)
	k.box(0,-2.13,.51,9.5,2.46,.21,"21576b","metal")
	lettering("AQUA",0,-2.14,.71,7.1,1.45,"d9f4ed")
	for x in [-1.04,1.04]:panes(x,-6.47,.47,2.03,3.18,2)
	# Keep the service road clear. Raised folding awnings only.
	for j in [2,3,4]:
		var w=wall(j)
		for i in 4:
			var x=(i-1.5)*w*.25
			k.box(x,-4.29,.94,w*.25-.18,.11,1.47,"d3a239","stone",Basis(Vector3.RIGHT,.29))
			k.box(x,-4.62,1.63,w*.25-.18,.24,.065,"bd7b29")

func lancet(x,y,w,h,z):
	k.box(x,y+h*.358,z,w,h*.716,.174,"293a40","glass")
	for i in 8:
		var t=(i+.5)/8.
		k.box(x,y+h*(.712+t*.288),z,w*sqrt(1.-t),h*.038,.17,"293a40","glass")
	for side in [-1,1]:
		k.box(x+side*w*.5,y+h*.358,z+.046,.181,h*.73,.273,"cc8b64")
		var last=Vector3(x+side*w*.5,y+h*.71,z+.09)
		for i in range(1,7):
			var t=i/6.
			var p=Vector3(x+side*w*.5*(1.-t),y+h*(.71+.29*(2.*t-t*t)),z+.09)
			k.rod(last,p,.205,"cf8968","stone")
			last=p
	k.box(x,y-.05,z+.042,w+.44,.255,.4,"c89a75")
	k.box(x,y+h*.477,z+.116,.091,h*.935,.096,"92735d")
	for i in range(1,5):k.box(x,y+h*i*.147,z+.118,w,.062,.098,"836e5a")

func church():
	var clay=sample_color("a6442e",.66)
	for j in [0,18]:
		var w=wall(j)
		k.tier=0
		k.box(0,8.64,.045,w,12.87,.24,clay)
		k.box(0,14.68,.22,w+.4,.38,.69,"914432")
		k.box(0,4.22,.197,w,.46,.54,"bd7150")
		for i in 5:
			var x=w*(i*.25-.5)
			k.box(x,8.08,.44,.765,11.38,.88,"a64a34")
			for h in [4.1,8.7,13.7]:k.box(x,h,.53,.912,.31,1.127,"d09a72")
			if i!=4:lancet(x+w*.125,4.75,2.96,8.67,.262)
	# Sloped clay roof planes over the nave. The original upper volume remains inside.
	wall(0)
	for side in [-1,1]:
		k.box(0,18.55,-10.93+side*5.61,24.94,.39,13.13,"98452c","stone",Basis(Vector3.RIGHT,side*.524))
		for j in 17:
			k.box(-11.9+j*1.49,18.77,-10.93+side*5.61,.062,.1,13.16,"ac593b","stone",Basis(Vector3.RIGHT,side*.524))
	k.box(0,21.98,-10.93,24.96,.28,.37,"bb6b49")
	for j in [20,21,22,23,24,25,26]:
		var w=wall(j)
		k.box(0,6.84,.086,w+.095,11.09,.24,clay)
		k.box(0,12.49,.076,w+.325,.34,.47,"773d32")
		k.box(0,4.1,.12,w+.27,.24,.55,"d78d67")
		k.box(-w*.45,6.94,.37,.45,10.34,.59,"a5492c")
		if w>=4.3:lancet(0,4.79,minf(1.75,w*.36),6.49,.31)
	wall(23)
	for s in [-1,1]:
		k.rod(Vector3(s*2.83,12.72,.47),Vector3(0,16.56,-.88),.275,"88442f","stone")
	k.rod(Vector3(0,15.6,-.78),Vector3(0,17.28,-.78),.083,"ac8850")
	k.rod(Vector3(-.43,16.82,-.78),Vector3(.43,16.82,-.78),.074,"ac8850")
	# Octagonal belfry around the retained spire, with recessed paired louvres.
	for j in 8:
		k.frame=Transform3D(Basis(Vector3.UP,j*PI*.25+.18),Vector3(-346.69,0,-266.95))
		k.box(0,24.57,3.28,2.95,7.88,.5,clay)
		for x in [-.54,.54]:
			k.box(x,25.39,3.56,.74,4.59,.094,"3c3431")
			for i in 12:k.box(x,23.36+.36*i,3.66,.745,.065,.187,"664838")
			for s in [-1,1]:
				k.rod(Vector3(x+s*.4,27.61,3.58),Vector3(x,28.28,3.58),.16,"c38862","stone")
		k.box(1.39,24.6,3.55,.24,8.,.33,"b4644b")
		for y in [20.94,22.72,28.54,29.52]:k.box(0,y,3.51,3.09,.215,.34,"ce8b63")
		k.rod(Vector3(1.43,29.29,3.54),Vector3(1.43,34.21,3.54),.098,INK)
		k.add("bead",Vector3(1.43,34.25,3.54),Vector3(.34,.34,.34),"c89c63","metal")
	wall(23)
	for h in [13.,13.4,13.8]:k.box(0,h,-.33,4.83,.21,.56,"ab604c")
	for j in [21,25]:
		wall(j)
		k.box(0,13.2,.07,5.6,.59,.65,"a2553d")
		for i in 7:k.box(-2.51+.84*i,12.81,.31,.31,.48,.35,"d68558")


func villa():
	var shade=sample_color("ede2cd",.73)
	wall(9)
	k.tier=0
	k.box(0,1.12,.32,22.94,9.21,.97,shade)
	k.box(6.52,7.66,.24,7.04,5.5,.81,shade)
	for y in [-.42,4.48,5.24]:k.box(0,y,.68,23.33,.245,.691,LIGHT)
	for x in [-9.68,-7.01,6.03,8.67]:
		for h in [-1.59,2.07]:
			panes(x,h,.85,1.59,1.47 if h<0 else 2.75,2)
			k.box(x,h+(.87 if h<0 else 1.55),.91,1.97,.197,.429,LIGHT)
	for x in [4.47,6.52,8.57]:panes(x,7.62,.74,1.26,2.48,2)
	k.box(6.52,9.41,.63,7.57,.344,.8,LIGHT)
	for x in [-2.35,0,2.35]:panes(x,1.84,.865,1.93,3.91,2)
	for x in [-4.25,-1.27,1.27,4.25]:
		k.rod(Vector3(x,-.17,1.79),Vector3(x,4.67,1.79),.415,LIGHT,"stone")
		for y in [.08,4.22]:k.box(x,y,1.79,.645,.33,.664,"d4c8b7")
	k.box(0,4.67,1.61,9.69,.363,2.08,LIGHT)
	k.box(0,-1.59,1.78,9.45,3.15,2.08,shade)
	for i in 23:k.box(0,-.548-i*.184,2.98+i*.347,6.41,1.045,.356,"c3b9a7")
	rail(-3.19,5.49,.77,15.71,.84,36,true)
	for side in [-1,1]:
		var x=side*3.23
		k.rod(Vector3(x,.87,2.77),Vector3(x,-3.14,10.57),.241,LIGHT,"stone")
		for j in 22:k.box(x,.35-j*.183,2.98+j*.348,.173,1.14,.186,LIGHT)
	k.frame=Transform3D(Basis(Vector3.UP,2.689),Vector3(-450.54,0,-191.1))
	rail(2.62,4.98,.24,16.02,.92,32,true)
	for j in 8:k.box(-10.22+j*2.94,2.16,.19,.108,4.52,.23,"d0c4ae")
	k.box(-6.19,9.925,.22,7.8,.244,.66,LIGHT)

	k.frame=Transform3D(Basis(Vector3.UP,-1.107),Vector3(-463.5,0,-189.5))
	for x in [-4.6,-1.56,1.56,4.6]:
		k.box(x,3.98,.19,2.1,.195,.28,LIGHT)
		k.box(x,.66,.19,2.1,.195,.28,LIGHT)
	k.box(0,4.94,.17,13.6,.24,.46,LIGHT)
	rail(0,5.08,.14,13.27,.77,31,true)

func hotel():
	wall(1)
	k.tier=1
	for x in [-5.62,5.62]:
		for h in [3.97,7.01]:
			k.box(x,h,.53,6.63,.163,1.17,"dfded4")
			rail(x,h+.1,1.114,6.32,.82,13,true)
	for x in [-1.64,1.64]:k.rod(Vector3(x,-.45,1.19),Vector3(x,3.18,1.19),.119,LIGHT,"stone")
	k.box(0,3.225,.96,3.74,.19,1.68,"554438")

func civic():
	# Archive observations for building 565363918 describe blue-grey cement panels and glazing.
	uid="-1,0#1"
	var w=wall(1)
	k.box(0,3.43,.123,w,6.52,.38,"748997")
	for i in 12:
		var x=(i-5.5)*3.73
		k.box(x,3.51,.324,3.69,5.92,.1,["8b9daa","778fa0","93a6af"][i%3])
		if i<4 or i>7:
			panes(x,2.1,.414,3.44,2.91,2)
			panes(x,5.39,.414,3.44,1.44,2)
		else:panes(x,3.21,.445,3.69,5.69,3)
	k.box(0,3.88,1.04,9.12,.28,1.79,"6e7980","metal")
	k.box(1.76,4.81,.738,10.22,.93,.27,"44586a","metal")
	lettering("BIBLIOTEKA",1.76,4.84,.927,8.4,.554,"e5eeeb")
	k.box(0,6.54,.35,w+.25,.14,.56,"c0c6c9","metal")
	for x in [-1.12,1.12]:panes(x,1.98,.651,2.09,3.17,2)
	for x in [-4.26,4.26]:k.rod(Vector3(x,.23,1.76),Vector3(x,3.82,1.76),.12,"818388")
	k.tier=1
	for i in 7:k.box(0,.71+i*.82,.384,w,.023,.042,"3c4950","metal")

func timber():
	uid="-2,-2#1"
	for j in [0,3,4,5]:
		var w=wall(j)
		k.tier=0
		k.box(0,1.06,.104,w+.034,7.44,.32,"79827d")
		for y in [-1.94,.738,4.24]:k.box(0,y,.252,w+.09,.15,.236,"f2e9d8")
		for i in 4:
			var x=(i-1.5)*w/4.
			for y in [-.63,2.388]:
				k.box(x,y,.294,1.753,2.04,.18,"e2ddcb")
				panes(x,y,.411,1.556,1.875,2)
				k.box(x,y-1.05,.422,2.07,.157,.35,LIGHT)
		k.tier=1
		for i in 12:
			var x=(i-5.5)*w/12.
			for side in [-1,1]:k.rod(Vector3(x-.53,3.835-.319*side,.415),Vector3(x+.53,3.835+.319*side,.415),.088,LIGHT,"stone")
	wall(4)
	k.tier=0
	k.box(0,-1.18,.525,1.63,2.62,.218,"4e4031")
	panes(0,-.8,.676,1.17,1.43,2)
	k.box(0,.272,.918,2.43,.138,1.41,INK,"metal")
	uid="-2,-2#39"
	wall(2)
	for x in [-4.48,-1.49,1.49,4.48]:
		k.box(x,.741,.19,1.74,2.074,.167,"dec997")
		panes(x,.741,.327,1.54,1.87,2)
		k.box(x,1.828,.36,2.01,.188,.32,LIGHT)
		for s in [-1,1]:k.box(x+s*1.028,.741,.215,.295,2.09,.126,"6c745e")
	k.box(0,2.31,.164,12.41,.189,.56,"cfc2a1")

func arena():
	uid="-4,-5#0"
	for j in [0,1,2,12]:
		var width=wall(j)
		k.tier=0
		k.box(0,21.64,.073,width+.1,18.12,.295,"939eaa","metal")
		k.box(0,30.77,.17,width+.39,.476,.72,"e5e9e9","metal")
		k.box(0,23.09,.261,width,.891,.208,"526e8d","metal")
		var n=roundi(width/4.15)
		for i in n:
			var x=(i+.5)*width/n-width*.5
			k.box(x,21.82,.38,.187,17.92,.466,"c7cccc","metal")
			k.box(x,25.33,.279,width/n-.18,2.91,.094,"354d64","glass")
			k.tier=1
			for r in 6:k.box(x,15.057+r*1.329,.268,width/n-.286,.059,.127,"5b6973","metal")
			k.tier=0
