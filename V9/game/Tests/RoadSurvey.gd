extends SceneTree
# Compare the two runtime samplers on identical GIS polylines. Segment
# direction is fixed by the first occurrence, including the first endpoint.
const Store=preload("res://GIS/Store.gd")
var store=Store.new()
var roads={}
var old={}
var grade=preload("res://Roads/Grade.gd").new()
var history=OS.get_environment("DD_GRID")

func baseline(p):
	var cell=Store.cell(p)
	var q=(p-Vector2(cell)*384.)/16.
	var a=clampi(floori(q.y),0,23)*25+clampi(floori(q.x),0,23)
	var t=q-q.floor()
	var h=old.get(cell)
	if h==null:return NAN
	var y=0.
	if t.x+t.y<=1.:
		y=(h[a]+t.x*(h[a+1]-h[a])+t.y*(h[a+25]-h[a]))*.01
	else:
		y=(h[a+26]+(1-t.x)*(h[a+25]-h[a+26])+(1-t.y)*(h[a+1]-h[a+26]))*.01
	for b in grade.spans.get(cell,[]):
		for i in range(2,b.p.size(),2):
			var u=Vector2(b.p[i-2],b.p[i-1])
			var seg=Vector2(b.p[i],b.p[i+1])-u
			if seg.length_squared()<.001:continue
			var w=(p-u).dot(seg)/seg.length_squared()
			if w<-.02 or w>1.02:continue
			if (p-u-seg*w).length()<b.w*.5+1.6:
				var s=clampf((b.cum[i/2-1]+clampf(w,0,1)*seg.length())/b.length,0,1)
				y=maxf(y,lerpf(b.y0,b.y1,s)+sin(PI*s)*minf(3.2,b.length*.022)+.07)
				break
	return y

func _initialize():
	grade.setup(store.routes.bridges)
	for id in store.index:
		var s=store.index[id]
		var f=FileAccess.open(Store.DIR+s[0]+".bin",FileAccess.READ)
		f.seek(int(s[1]))
		var d=JSON.parse_string(f.get_buffer(int(s[2])).decompress(int(s[3]),FileAccess.COMPRESSION_GZIP).get_string_from_utf8())
		var cell=Vector2i(id.get_slice(",",0).to_int(),id.get_slice(",",1).to_int())
		var file=history+"/"+id+".base"
		old[cell]=JSON.parse_string(FileAccess.get_file_as_string(file)).h if history and FileAccess.file_exists(file) else d.h
		for road in d.r:
			var poly=road[1]
			for i in range(2,poly.size(),2):
				var a=Vector2(poly[i-2],poly[i-1])
				var b=Vector2(poly[i],poly[i+1])
				if a==b:continue
				var key=Vector4(a.x,a.y,b.x,b.y) if a<b else Vector4(b.x,b.y,a.x,a.y)
				if not roads.has(key):roads[key]=[a,b]
	var result={"segments":roads.size(),"samples":0,"missing":0,"before":0,"after":0,"before_max":0.,"after_max":0.,"fixed":0,"new":0,"worst":""}
	var table=OS.get_environment("DD_ROADS")
	var out=FileAccess.open(table,FileAccess.WRITE) if table else null
	if out:out.store_line("x,z,step_m,dy_old_m,dy_new_m")
	for pair in roads.values():
		var dir=pair[0].direction_to(pair[1])
		var length=pair[0].distance_to(pair[1])
		var n=ceili(length/2.)
		var last=0.
		var prev=0.
		var valid=false
		for i in n+1:
			var p=pair[0].lerp(pair[1],float(i)/n)
			var a=baseline(p)
			if not is_finite(a):
				valid=false
				result.missing+=1
				continue
			var b=grade.contact(p,grade.below(p,dir,false))
			if valid:
				result.samples+=1
				var dy=absf(a-prev)
				var delta=absf(b-last)
				if dy>.4:result.before+=1
				if delta>.4:result.after+=1
				if dy>.4 and delta<=.4:result.fixed+=1
				if dy<=.4 and delta>.4:result.new+=1
				result.before_max=maxf(result.before_max,dy)
				if delta>result.after_max:
					result.after_max=delta
					result.worst=str(p)
				if out and (dy>.4 or delta>.4):
					out.store_line("%.3f,%.3f,%.6f,%.7f,%.7f"%[p.x,p.y,length/n,a-prev,b-last])
			valid=true
			prev=a
			last=b
	if out:out.close()
	print("ROAD_SURVEY ",JSON.stringify(result))
	quit(0 if result.after<result.before else 1)
