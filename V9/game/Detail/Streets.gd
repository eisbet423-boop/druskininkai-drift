extends Node3D
const Kit=preload("res://Detail/Kit.gd")
const Ground=preload("res://Roads/Terrain.gd")
const IRON="465359"
const WHITE="e9e9df"
var k
var tile
var grid={}
var live={}

func setup(d,records,bridges,pos,q):
	name="Streets"
	tile=d
	# Keep scripts independent of V8's merged prop list. Heights come from the same triangles as tyres.
	for a in records:
		# Two Nemunas survey entries were snapped to the centre line at
		# the abutments. Actual light poles already belong to the side rails.
		if a[0]=="v4_street":
			var foot=Vector2(a[1],a[2])
			if foot.distance_to(Vector2(898,-1356.5))<.5 or foot.distance_to(Vector2(1068.5,-1253))<.5:continue
		var cell=Vector2i(floori(a[1]/96.),floori(a[2]/96.))
		if not grid.has(cell):grid[cell]=[]
		grid[cell].append(a)
		if a[0]=="v4_street":
			var p=point(Vector2(a[1],a[2]))
			var existing=false
			for r in tile.lamps:
				if Vector2(r[0]-p.x,r[2]-p.z).length()<3:existing=true
			if not existing:tile.lamps.append([p.x,p.y+6.46,p.z])
	k=Kit.new(self)
	for b in bridges:
		for j in range(2,b.p.size(),2):
			var a=Vector2(b.p[j-2],b.p[j-1])
			var end=Vector2(b.p[j],b.p[j+1])
			if Rect2(d.base,Vector2(384,384)).has_point((a+end)*.5):span(b,a,end)
	k.flush()
	k=null
	refresh(pos,q)

func refresh(pos,q):
	Kit.lod(self,q)
	for cell in grid:
		var delta=(Vector2(cell)*96.+Vector2(48,48)-pos).abs()
		var dist=(delta-Vector2(48,48)).max(Vector2.ZERO).length()
		var radius=[66.,78.,125.,154.,179.][q]
		if live.has(cell):
			if dist>radius+25. or live[cell].get_meta("quality")!=q:
				live[cell].free()
				live.erase(cell)
			else:continue
		if dist>radius:continue
		if q==0 and not grid[cell].any(func(a):return a[0] in ["bus","marker"]):continue
		var group=Node3D.new()
		group.set_meta("quality",q)
		add_child(group)
		live[cell]=group
		k=Kit.new(group)
		var rng=RandomNumberGenerator.new()
		rng.seed=absi(cell.x*98765+cell.y)
		if q>=2:preload("res://Detail/Grove.gd").new().make(k,rng)
		for a in grid[cell]:detail(a,q)
		k.flush()
		k=null

func point(v):
	return Vector3(v.x,tile.grade.surface(v),v.y)

func line(a,b,h,w,c,mat="stone"):
	var v=b-a
	if v.length()<.001:return
	k.add("box",(a+b)*.5,Vector3(v.length()+.01,h,w),c,mat,Basis(Quaternion(Vector3.RIGHT,v.normalized())))

func span(b,a,end):
	if int(b.id)==36266416:
		nemunas(b,a,end)
		return
	var v=end-a
	if v.length()<.1:return
	var n=ceili(v.length()/3.5)
	var side=v.normalized().orthogonal()
	for i in n:
		var p=a.lerp(end,float(i)/n)
		var u=a.lerp(end,(i+1.)/n)
		var h1=tile.grade.surface(p)
		var h2=tile.grade.surface(u)
		if not is_finite(h1) or not is_finite(h2):continue
		var c1=Vector3(p.x,h1,p.y)
		var c2=Vector3(u.x,h2,u.y)
		var cross=Vector3(side.x,0,side.y)
		k.tier=0

		for s in [-1,1]:
			var offset=cross*(b.w*.5+.41)*s
			var x=c1+offset
			var y=c2+offset
			k.tier=0
			line(x,y,.23,.88,"99998e")
			line(x+Vector3.UP*1.14,y+Vector3.UP*1.14,.093,.132,"33545a","metal")
			line(x,x+Vector3.UP*1.14,.097,.109,IRON,"metal")
			k.tier=1
			line(x+Vector3.UP*.36,y+Vector3.UP*.36,.063,.095,"33545a","metal")
			for t in range(1,8):
				var r=x.lerp(y,t/8.)
				line(r+Vector3.UP*.355,r+Vector3.UP*1.12,.032,.048,IRON,"metal")
			if int(b.id)==36266418:
				k.tier=0
				line(x+Vector3.UP*1.227,y+Vector3.UP*1.227,.079,.159,"bda171","metal")
				k.box(x.x,x.y+.59,x.z,.37,1.37,.37,"aaa18e")
				k.box(x.x,x.y+1.28,x.z,.491,.143,.491,"ddd6bc")
				k.tier=1
				for j in 4:
					var centre=x.lerp(y,(j+.5)*.25)+Vector3.UP*.75
					var along=(y-x).normalized()*.359
					for sign in [-1,1]:
						var rise=Vector3.UP*.332*sign
						k.rod(centre-along-rise,centre+along+rise,.053,"345359")
					k.tier=2
					k.add("bead",centre,Vector3.ONE*.15,"b99a62","metal")
					k.tier=1
				k.tier=3
				k.add("bead",x+Vector3.UP*1.416,Vector3(.171,.216,.171),"a48b61","metal")
				k.tier=1
			if i%3==0:k.add("box",x+Vector3.UP*.92,Vector3(.14,.21,.17),"d78244","metal")
	k.tier=0

func seat(x):
	for j in 4:
		k.box(x,.475,-.217+.145*j,1.93,.074,.117,"a2754c")
		k.box(x,.64+.117*j,-.246,1.93,.087,.063,"92613c")
	for s in [-1,1]:
		k.box(x+.74*s,.214,0,.088,.53,.42,IRON,"metal")
		k.box(x+.74*s,.732,-.293,.067,.65,.063,IRON,"metal")

func bin_at(x):
	k.add("tube",Vector3(x,.41,0),Vector3(.49,.84,.49),IRON,"metal")
	k.add("tube",Vector3(x,.84,0),Vector3(.45,.02,.45),"14181b","rubber")
	k.box(x,.98,0,.57,.06,.52,"667677","metal")
	k.box(x,.79,-.23,.09,.38,.07,IRON,"metal")

func transit(a,q):
	k.rod(Vector3(-1.28,-.19,0),Vector3(-1.28,3.04,0),.072,IRON)
	k.box(-1.28,2.77,0,.57,.73,.079,"185899","metal")
	k.box(-1.28,2.77,.045,.45,.48,.027,WHITE)
	k.box(-1.28,2.77,.07,.35,.175,.038,"273136")
	k.box(-1.28,2.79,.094,.3,.076,.023,WHITE)
	for x in [-1.4,-1.17]:k.box(x,2.67,.08,.063,.064,.03,"273136")
	if q==0:return
	k.box(-1.28,1.54,.06,.35,.51,.063,WHITE,"metal")
	if a[4]:
		k.box(.12,2.51,-.14,3.74,.146,1.63,"536464","metal")
		for x in [-1.58,.12,1.82]:k.box(x,1.15,-.72,.083,2.74,.081,IRON,"metal")
		for x in [-.73,.97]:
			k.box(x,1.31,-.71,1.59,2.12,.062,"73949b","glass")
			k.box(x,1.42,-.661,1.58,.057,.032,WHITE)
	if a[5]:seat(.19)
	if a[6]:bin_at(1.71)

func detail(a,q):
	var tag=a[0]
	if q==1 and tag=="crown":return
	if q==0 and tag not in ["bus","marker"]:return
	var v=Vector2(a[1],a[2])
	var p=point(v)
	k.frame=Transform3D(Basis(Vector3.UP,-a[3]),p)
	k.tier=0 if q==0 else 1
	match tag:
		"bus":transit(a,q)
		"bench":seat(0.)
		"v4_bin":bin_at(0.)
		"v4_parking":
			k.rod(Vector3.DOWN*.1,Vector3.UP*2.52,.066,IRON)
			k.box(0,2.49,0,.61,.61,.062,"205998","metal")
			k.box(-.11,2.49,.044,.069,.389,.036,WHITE)
			for y in [2.67,2.49]:k.box(0,y,.044,.23,.067,.036,WHITE)
			k.box(.11,2.58,.044,.069,.21,.036,WHITE)
		"v4_street":
			k.rod(Vector3.DOWN*.14,Vector3.UP*7.16,.135,IRON)
			k.rod(Vector3.UP*7.04,Vector3(0,7.53,1.38),.082,IRON)
			k.box(0,7.49,1.58,.42,.172,.94,IRON,"metal")
			k.box(0,7.391,1.58,.35,.058,.81,"ffdca3","amber")
			k.add("tube",Vector3.UP*.48,Vector3(.27,1.08,.27),IRON,"metal")
		"v4_bollard","marker":
			k.box(0,.41,0,.115,1.09,.16,WHITE)
			k.box(0,.79,0,.129,.232,.17,"323735")
			k.box(0,.79,0,.135,.13,.073,"efac55","metal")
		"v4_bike":
			for j in 5:
				var x=(j-2)*.58
				for z in [-.45,.45]:k.rod(Vector3(x,-.1,z),Vector3(x,.86,z),.045,IRON)
				k.rod(Vector3(x,.86,-.45),Vector3(x,.86,.45),.048,IRON)
		"v4_fountain":
			k.add("tube",Vector3.UP*.21,Vector3(2.4,.51,2.4),"908d81","stone")
			k.add("tube",Vector3.UP*.48,Vector3(2.16,.037,2.16),"5d8a90","glass")
			for j in 8:
				var dir=Vector3(cos(j*PI*.25),0,sin(j*PI*.25))
				for i in 8:
					var f=i/8.
					k.add("bead",dir*f+.49*Vector3.UP+Vector3.UP*4.*f*(1.-f),Vector3(.07,.17,.07),"abc2ca","glass")
		"walk":
			k.frame=Transform3D.IDENTITY
			var end=Vector2(a[3],a[4])
			var normal=Vector2(a[5],a[6])
			var side=normal*.92
			var u=point(end)
			var pad=Vector3.UP*.016
			if v.distance_to(Vector2(-135.5,-48.5))>72.:
				line(p,u,.195,.21,"9d9c94")
			line(point(v+side)-pad,point(end+side)-pad,.127,1.58,"a29f96")
		"bank":
			k.frame=Transform3D.IDENTITY
			var end=Vector2(a[3],a[4])
			var n=ceili(end.distance_to(v)/1.44)
			for i in n:
				var site=point(v.lerp(end,(i+.5)/n))
				k.add("bead",site,Vector3(1.67,.48,.85),"8c897c","stone",Basis(Vector3.UP,-(end-v).angle()))
				if q>1 and i%3==1:k.add("bead",site+Vector3.UP*.33,Vector3(1.34,.88,.92),"68743b","leaf")
		"tree","crown":
			if tag=="crown" and v.distance_to(Vector2(-135.5,-48.5))<58:return
			var h=clampf(a[3],3.7,14.)
			k.rod(Vector3.DOWN*.2,Vector3.UP*h*.73,h*.033,"64513d","stone")
			k.add("bead",Vector3.UP*h*.662,Vector3(.49,.68,.44)*h,"506735","leaf")
			if q>=2:
				for i in 4:
					var t=i*2.39
					var loc=Vector3(.151*cos(t),.559+.079*i,.151*sin(t))*h
					var tint=["4d6a39","718b43","627e39","829a54"][i]
					k.add("bead",loc,Vector3(.32,.39,.32)*h,tint,"leaf")
					k.add("crown",loc,Vector3(.5,.57,.49)*h,tint,"leaf",Basis(Vector3.UP,t))
		"cross","island":
			if tag=="cross" and v.distance_to(Vector2(-135.5,-48.5))<3:return
			# Retain the original traffic control and markings. Use the road width for margins only.
			var best=3.
			var width=0.
			for r in tile.r:
				for j in range(2,r[1].size(),2):
					var u=Vector2(r[1][j-2],r[1][j-1])
					var end=Vector2(r[1][j],r[1][j+1])
					if u==end:continue
					var dist=Geometry2D.get_closest_point_to_segment(v,u,end).distance_to(v)
					if dist<best:
						best=dist
						width=r[2]
			if width<3:return
			var side=Vector2(-sin(a[3]),cos(a[3]))
			for s in ([-1,1] if tag=="cross" else [-1]):
				var anchor=v+side*s*(width*.5+best+.57)
				k.frame.origin=point(anchor)
				if tag=="cross":
					k.box(0,-.077,0,3.25,.211,1.09,"a29e8e")
					for j in 9:k.box((j-4)*.35,.032,0,.337,.019,.88,"d1b25f" if a[5] else "bdb9ac")
				elif q>1:
					k.add("tube",Vector3.UP*.15,Vector3(.27,.44,.27),"657071","metal")
					k.rod(Vector3.UP*.29,Vector3.UP*1.06,.091,IRON)
					k.box(0,.899,0,.106,.145,.105,"e3dfd1","metal")

func nemunas(b,a,end):
	# The original GIS span has curbs at +-4.6 m. Outer railing and inside crash beam are distinct.
	var axis=(end-a).normalized()
	var side=Vector3(axis.y,0,-axis.x)
	var up=Vector3.UP
	var n=ceili(a.distance_to(end)/3.5)
	for i in n:
		var p=a.lerp(end,float(i)/n)
		var u=a.lerp(end,float(i+1)/n)
		var h=Vector3(p.x,tile.grade.surface(p),p.y)
		var t=Vector3(u.x,tile.grade.surface(u),u.y)
		for s in [-1,1]:
			var v=side*s
			var x=h+v*5.225
			var y=t+v*5.225
			k.tier=0
			line(x-up*.55,y-up*.55,1.14,.159,"33685f","metal")
			line(x+up*1.35,y+up*1.35,.116,.147,"42815b","metal")
			line(x+up*.255,y+up*.255,.091,.132,"818d88","metal")
			line(x,x+up*1.36,.097,.097,"889798","metal")
			var rail=v*3.985
			line(h+rail+up*.638,t+rail+up*.638,.31,.162,"929d9e","metal")
			line(h+rail,h+rail+up*.735,.153,.143,"747f82","metal")
			if i%9==2 and i<n-2:
				var foot=h+v*4.86
				var head=foot+up*9.24
				k.rod(foot,head,.176,"b7c3ca")
				for ht in [5.82,8.75]:
					k.rod(head-up*(9.24-ht),head-up*(9.24-ht)-v*1.26+up*.14,.074,"c1cbd2")
					line(foot+up*(ht+.14)-v*1.2,foot+up*(ht+.14)-v*2.39,.162,.384,"909fa6","metal")
					k.tier=1
					line(foot+up*(ht+.04)-v*1.35,foot+up*(ht+.04)-v*2.24,.059,.329,"ebddc2","amber")
					k.tier=0
				tile.lamps.append([head.x,head.y-.43,head.z])
			k.tier=1
			for j in range(1,13):
				var r=x.lerp(y,j/13.)
				line(r+up*.28,r+up*1.32,.04,.05,"9baaa6","metal")
			k.tier=2
			for j in [-1,1]:
				var w=rail+up*(.64+.106*j)-v*.089
				line(h+w,t+w,.055,.089,"bdc6c5","metal")
			k.tier=3
			line(x-up*1.05,y-up*1.05,.132,.39,"296155","metal")
			line(x-up*1.06,x-up*.03,.08,.28,"264e49","metal")
	k.tier=0
