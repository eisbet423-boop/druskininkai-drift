extends SceneTree
# Full data-path audit, independent of GPU, camera, textures and visibility range.
const Store=preload("res://GIS/Store.gd")
const Ground=preload("res://Roads/Terrain.gd")
const Paint=preload("res://Roads/Paint.gd")
const Anchors=preload("res://Roads/Anchors.gd")
const Quarter=preload("res://Spots/CircleKEntrance/Quarter/Quarter.gd")
var grade=preload("res://Roads/Grade.gd").new()
var figures={"tiles":0,"borders":0,"gaps":0,"tree":0,"tree_bad":0,"park":0,"park_bad":0,"paint":0,"paint_duplicates":0,"vertices":0,"paint_bad":0,"triangles":0,"interior_bad":0,"props":0,"high":0,"low":0,"piers":0,"pier_bad":0,"deck":0,"deck_bad":0,"coarse":0,"bld":0}
var worst=.0
var paths={}
var store=Store.new()

func _initialize():
	call_deferred("run")

func run():
	grade.setup(store.routes.bridges)
	var seen={}
	for id in store.index:
		var s=store.index[id]
		var f=FileAccess.open(Store.DIR+s[0]+".bin",FileAccess.READ)
		f.seek(int(s[1]))
		var d=JSON.parse_string(f.get_buffer(int(s[2])).decompress(int(s[3]),FileAccess.COMPRESSION_GZIP).get_string_from_utf8())
		var cell=Vector2i(id.get_slice(",",0).to_int(),id.get_slice(",",1).to_int())
		d.base=Vector2(cell)*384.
		for key in d.batch:d.batch[key]=Marshalls.base64_to_raw(d.batch[key])
		var full=id in ["2,1","7,2","1,0","1,1","2,0","-1,-3","2,-4","-1,-1","-4,-5"] or grade.supports.has(id) or grade.spans.has(cell)
		if full:
			for m in d.parts:Store.decode_mesh(m)
		else:d.parts=[]
		grade.foundations(id,d)
		preload("res://Spots/ResortWalk.gd").prepare(d,id)
		if id in ["2,1","7,2"]:
			var n=preload("res://Spots/CircleKEntrance/Spot.tscn").instantiate()
			n.prepare(d,id=="2,1")
			n.free()
		if id in Quarter.CELLS:
			var n=Quarter.new()
			n.prepare(d,id)
			n.free()
		if id=="-4,-5":
			d.snow_hall=true
			d.parts=d.parts.slice(2)
		grade.prepare(id,d)
		d.coarse=not d.r and not d.lots and not d.b and not d.water and not d.batch.has("0")
		if d.coarse:figures.coarse+=1
		figures.tiles+=1
		figures.bld+=d.footings.size()
		for key in d.batch:
			var k=int(key)
			var raw=d.batch[key]
			if k in [8,9,11,12,13]:
				for i in range(0,raw.size(),12):
					var p=Vector3(d.base.x+raw.decode_s16(i)/32.,0,d.base.y+raw.decode_s16(i+4)/32.)
					var h=raw.decode_s16(i+8)/16.
					var foot=Anchors.trees(d,p)
					p.y=foot+h*.5-.045
					figures.tree+=1
					if not is_finite(foot) or absf(p.y-h*.5-foot)>.10:figures.tree_bad+=1
				continue
			var paint=Paint.new()
			var a=Anchors.align(d,k,raw.to_float32_array(),paint)
			figures.paint+=paint.count
			figures.paint_duplicates+=paint.duplicates
			figures.vertices+=paint.v.size()
			for p in paint.v:
				var dist=p.y-grade.surface(Vector2(p.x,p.z))
				if dist<-.01 or dist>.08:figures.paint_bad+=1
			for i in range(0,paint.idx.size(),3):
				var center=(paint.v[paint.idx[i]]+paint.v[paint.idx[i+1]]+paint.v[paint.idx[i+2]])/3.
				var err=center.y-grade.surface(Vector2(center.x,center.z))
				figures.triangles+=1
				if err<-.01 or err>.08:figures.interior_bad+=1
				worst=maxf(absf(err),worst)
			for i in range(0,a.size(),9):
				var c=int(a[i])
				var pier=k==6 and c==0x96948a and a[i+4]>1.5
				if not pier and (k!=0 or not ((c==0x67717a and a[i+5]==6) or c in [0x555f69,0x303f46,0x303939,0x686b5c,0x4c554f,0xbab9ad,0x485865])):continue
				var p=Vector2(a[i+1],a[i+3])
				var err=a[i+2]-a[i+5]*.5-(grade.soil(p) if pier else grade.surface(p))
				figures.props+=1
				if err>.10:figures.high+=1
				if err<-.10:figures.low+=1
				if pier:
					figures.piers+=1
					if absf(err)>.1 or absf(a[i+2]+a[i+5]*.5-grade.surface(p)+.42)>.03:figures.pier_bad+=1
		for a in d.park:
			var p=Vector2(a[0],a[2])
			figures.park+=1
			if not is_finite(grade.surface(p)):figures.park_bad+=1
		for m in d.parts:
			if m[1]=="b4b3b0" and m[5]=="9dfdce51853ab7a4":
				for p in m[6][Mesh.ARRAY_VERTEX]:
					figures.deck+=1
					if absf(p.y-grade.surface(Vector2(p.x,p.z)))>.03:figures.deck_bad+=1
		for side in [Vector2i.RIGHT,Vector2i.DOWN]:
			var near=cell+side
			if not store.index.has(Store.key(near)):continue
			var other=grade.field(near)
			figures.borders+=1
			for j in 49:
				var a=(j*49+48 if side.x else 2352+j)
				var b=(j*49 if side.x else j)
				if absf(d.h[a]-other[b])>.01:
					figures.gaps+=1
					break
		if figures.tiles%500==0:print("PROGRESS ",figures.tiles)
	print("SURFACE ",JSON.stringify(figures)," paint centroid max ",worst)
	quit(1 if figures.gaps or figures.interior_bad or figures.paint_bad or figures.deck_bad or figures.tiles!=4935 else 0)
