extends RefCounted
# Signed centimetres in a single lattice, contiguous in +X. Local queries
# never depend on the draw distance, thread order or GPU quality.
const Store=preload("res://GIS/Store.gd")
const Ground=preload("res://Roads/Terrain.gd")
const WIDTH=1969
const ORIGIN=984
var rows={}
var ramps=JSON.parse_string(FileAccess.get_file_as_string("res://GIS/ramps.json"))
var fields={}
var supports={}
var spans={}

func setup(bridges):
	supports=JSON.parse_string(FileAccess.get_file_as_string("res://GIS/footings.json"))
	var used={}
	for b in bridges:
		if used.has(b.id):continue
		used[b.id]=true
		for i in range(0,b.p.size(),2):
			var cell=Store.cell(Vector2(b.p[i],b.p[i+1]))
			for u in range(-1,2):
				for v in range(-1,2):
					var key=cell+Vector2i(u,v)
					if not spans.has(key):spans[key]=[]
					if not spans[key].has(b):spans[key].append(b)
		var a=Vector2(b.p[0],b.p[1])
		var z=Vector2(b.p[-2],b.p[-1])
		b.start=soil(a)
		b.finish=soil(z)
		# Interpolate estimated approaches. Keep the original estimated
		# camber only over the open span, using C1 tapers at the abutments.
		b.in_slope=clampf((b.start-soil(a-(Vector2(b.p[2],b.p[3])-a).normalized()*6.))/6.,-.15,.15)
		b.out_slope=clampf((soil(z+(z-Vector2(b.p[-4],b.p[-3])).normalized()*6.)-b.finish)/6.,-.15,.15)
		var n=ceili(b.length/2.)
		b.profile=PackedFloat32Array()
		for j in n+1:
			var s=b.length*j/n
			var h=Ground.arch(b,s)
			for k in range(2,b.p.size(),2):
				if s>b.cum[k/2]+.001:continue
				var p=Vector2(b.p[k-2],b.p[k-1])
				var dir=p.direction_to(Vector2(b.p[k],b.p[k+1]))
				var place=p+dir*(s-b.cum[k/2-1])
				h=maxf(h,soil(place))
				break
			b.profile.append(h)

func row(z):
	# numpy.array_split(1969,20) gives nine blocks of 99 rows, then eleven of 98.
	var i=z/99 if z<891 else 9+(z-891)/98
	if not rows.has(i):
		if rows.size()>=4:rows.erase(rows.keys()[0])
		rows[i]=Store.unpack("grade%02d"%i)
	return rows[i]

static func middle(a:float,b:float,c:float,d:float)->float:
	var h=clampf((9.*(b+c)-a-d)*.0625,minf(b,c),maxf(b,c))
	return lerpf((b+c)*.5,h,clampf((160.-absf(b-c))/90.,0.,1.))

func field(cell:Vector2i):
	if fields.has(cell):return fields[cell]
	# One real neighbour on each side, including at a mixed-LOD border.
	var tmp=PackedFloat32Array()
	tmp.resize(49*27)
	var h=PackedFloat32Array()
	h.resize(49*49)
	var x0=ORIGIN+cell.x*24
	for j in 27:
		var y=ORIGIN+cell.y*24+j-1
		var bytes:PackedByteArray=row(y)
		var p=((y%99 if y<891 else (y-891)%98)*WIDTH+x0)*2
		for i in 25:
			var k=j*49+i*2
			tmp[k]=bytes.decode_s16(p)
			if i<24:tmp[k+1]=middle(bytes.decode_s16(p-2),tmp[k],bytes.decode_s16(p+2),bytes.decode_s16(p+4))
			p+=2
	for j in 25:
		for i in 49:
			var k=j*98+i
			var t=(j+1)*49+i
			h[k]=tmp[t]
			if j<24:h[k+49]=middle(tmp[t-49],tmp[t],tmp[t+49],tmp[t+98])
	var patch=ramps.get(Store.key(cell),[])
	for j in range(0,patch.size(),2):h[int(patch[j])]=patch[j+1]
	if fields.size()>=40:fields.erase(fields.keys()[0])
	fields[cell]=h
	return h

func soil(p:Vector2):
	var c=Store.cell(p)
	return Ground.height(field(c),p-Vector2(c)*384.)

func surface(p:Vector2):
	var c=Store.cell(p)
	var h=Ground.height(field(c),p-Vector2(c)*384.)
	if spans.has(c):
		for b in spans[c]:
			var y=Ground.deck(b,p,h)
			if is_finite(y):h=maxf(y,h)
	return h

func foundations(id,d):
	d.footings={}
	if supports.has(id):
		var row=supports[id]
		var f=FileAccess.open("res://GIS/plinth%d.dat"%int(row[0]),FileAccess.READ)
		f.seek(int(row[1]))
		var block=f.get_buffer(int(row[2])).decompress(int(row[3]),FileAccess.COMPRESSION_GZIP)
		var fix=JSON.parse_string(block.get_string_from_utf8())
		d.footings=fix.y
		for key in fix.m:
			var m=d.parts[int(key)][6]
			var v:PackedVector3Array=m[Mesh.ARRAY_VERTEX]
			var runs=fix.m[key]
			for i in range(0,runs.size(),3):
				for j in range(int(runs[i]),int(runs[i+1])):v[j].y+=runs[i+2]
			m[Mesh.ARRAY_VERTEX]=v

func prepare(id,d):
	d.grade=self
	d.h=field(Store.cell(d.base))
	for part in d.parts:
		if part[1]!="b4b3b0" or part[5]!="9dfdce51853ab7a4":continue
		var a=part[6]
		var v:PackedVector3Array=a[Mesh.ARRAY_VERTEX]
		for i in v.size():
			var p=Vector2(v[i].x,v[i].z)
			v[i].y=surface(p)+.009
		# Legacy deck winding is reversed. Fix the actual triangles, so
		# backface lighting cannot invert the recomputed normal again.
		var normals=PackedVector3Array()
		var uv=PackedVector2Array()
		for i in range(0,v.size(),3):
			var n=(v[i+2]-v[i]).cross(v[i+1]-v[i]).normalized()
			if n.y<0:
				var tmp=v[i+1]
				v[i+1]=v[i+2]
				v[i+2]=tmp
				n=-n
			for j in 3:
				normals.append(n)
				uv.append(Vector2(v[i+j].x,v[i+j].z)/5.)
		a[Mesh.ARRAY_VERTEX]=v
		a[Mesh.ARRAY_NORMAL]=normals
		a[Mesh.ARRAY_TEX_UV]=uv

# Two physical lanes cross in plan at OSM 134193397. Latch a level
# at the portals. Turning the steering wheel under the deck is not an
# instruction to jump to the other level.
static func below(p,dir,previous):
	if absf(p.x+307.)>16. or absf(p.y+1023.)>24.:return false
	var a=Vector2(-310,-1034)
	var b=Vector2(-305,-1011)
	var delta=p-Geometry2D.get_closest_point_to_segment(p,a,b)
	var side=absf((p-Vector2(-320,-1020.5)).dot(Vector2(.247,.969)))
	if side>15. or delta.length_squared()>100.:return false
	if previous:return true
	return delta.length_squared()<25. and absf(dir.dot(a.direction_to(b)))>.7

func contact(p,under):
	return soil(p) if under else surface(p)
