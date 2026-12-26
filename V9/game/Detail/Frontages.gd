extends RefCounted
const Kit=preload("res://Detail/Kit.gd")
const Store=preload("res://GIS/Store.gd")
var records=Store.record("frontages")
var windows=ShaderMaterial.new()
var wall=ShaderMaterial.new()

func _init():
	# Four packed procedural apertures. Alpha selects the glass lobe, not transparency.
	var im=Image.create(512,128,false,Image.FORMAT_RGBA8)
	im.fill(Color("26313b00"))
	for i in 4:
		var x=i*128
		var frame=Color(["e7ded200","cccac200","60413700","41464c00"][i])
		im.fill_rect(Rect2i(x+4,4,120,120),frame)
		im.fill_rect(Rect2i(x+9,9,110,110),Color.WHITE)
		if i<3:
			im.fill_rect(Rect2i(x+60,6,6,116),frame)
			im.fill_rect(Rect2i(x+7,34+i*9,114,4),frame)
		else:
			im.fill_rect(Rect2i(x+7,84,114,35),frame)
			im.fill_rect(Rect2i(x+87,62,18,4),Color("ccab7500"))
	im.generate_mipmaps()
	windows.shader=preload("res://Detail/Windows.gdshader")
	windows.set_shader_parameter("atlas",ImageTexture.create_from_image(im))
	wall.shader=preload("res://Detail/Plaster.gdshader")

func assign(id,d,survey):
	if RenderingServer.get_current_rendering_method()=="forward_plus":
		for a in survey.occ.get(id,[]):
			var oc=OccluderInstance3D.new()
			oc.occluder=BoxOccluder3D.new()
			oc.occluder.size=Vector3(a[4],a[3]-a[2],a[4])
			oc.position=Vector3(a[0],(a[2]+a[3])*.5,a[1])
			d.root.add_child(oc)
	var allowed=survey.front.get(id,{})
	d.clusters={}
	d.built={}
	for key in allowed:
		var b=d.b[int(key)]
		var row=records[id][key].duplicate()
		if int(b[0]) in [337028316,528608484]:continue
		var movement=d.footings.get(str(int(b[0])),0.)
		row[0]+=movement
		row[1]+=movement
		if b[0]!=row[5]:continue
		var ring=b[1][0]
		var cell=Vector2i((Vector2(ring[0],ring[1])/96.).floor())
		if not d.clusters.has(cell):d.clusters[cell]=[]
		d.clusters[cell].append([ring,row,allowed[key]])

func refresh(d,p,q):
	for cell in d.clusters:
		var delta=(Vector2(cell)*96.+Vector2(48,48)-p).abs()
		var range_m=[0.,64.,96.,131.,176.][q]
		var distance=(delta-Vector2(48,48)).max(Vector2.ZERO).length()
		var level=1 if distance>42. else mini(q,2)
		var prev=d.built.get(cell)
		if prev:
			if q==0 or distance>range_m+42. or prev.get_meta("q")!=level:
				prev.free()
				d.built.erase(cell)
			else:continue
		if q==0 or distance>range_m:continue
		var group=Node3D.new()
		group.name="Frontages_%s_%s"%[cell.x,cell.y]
		group.set_meta("q",level)
		d.root.add_child(group)
		d.built[cell]=group
		var k=Kit.new(group)
		k.finishes.window=windows
		k.finishes.plaster=wall
		for building in d.clusters[cell]:build(k,building[0],building[1],level,building[2])
		k.flush()
		for node in group.get_children():node.visibility_range_end=range_m+56.

func build(k,ring,record,q,edges):
	var poly=PackedVector2Array()
	for i in range(0,ring.size(),2):
		var p=Vector2(ring[i],ring[i+1])
		if poly.is_empty() or p!=poly[0]:poly.append(p)
	var flip=0.
	for i in poly.size():flip+=poly[i-1].cross(poly[i])
	var h=record[1]-record[0]
	var floors=int(record[2])
	var step=h/floors
	var flat=record[4]==1
	var id=absi(int(record[5]))
	var plaster=["b9a891","ede2c9","c59177","ccd0c4","d1b995","a4b3b0"][id%6]
	for i in poly.size():
		if not i in edges:continue
		var a=poly[i]
		var b=poly[(i+1)%poly.size()]
		var t=(b-a) if flip<0 else (a-b)
		var width=t.length()
		if width<4.2 or width>53:continue
		var center=(a+b)*.5
		k.frame=Transform3D(Basis(Vector3.UP,-t.angle()),Vector3(center.x,record[0],center.y))
		k.box(0,h*.5,.014,width-.025,h,.053,plaster,"plaster")
		k.box(0,h-.065,.094,width,.14,.212,"4a5357","metal")
		k.box(0,.154,.059,width,.32,.118,"706859")
		if q>=2:
			k.box(-width*.5+.132,h*.5,.13,.101,h,.11,"666868","metal")
			if flat and i==int(edges[0]):k.box(.0,h+.3,-1.7,1.3,.86,1.18,"a0a29b","metal")
		var n=clampi(roundi(width/3.3),1,14)
		var w=width/n
		for f in floors:
			if f and q>1:k.box(0,f*step,.06,width,.095,.15,"c2b9a8")
			for j in n:
				var entry=i==int(edges[0]) and f==0 and j==n/2
				var x=-width*.5+w*(j+.5)
				var y=f*step
				var wnd_width=minf(w*.65,2.1)
				var tint=Color(((id%3)+.5)/4.,.68,((id+j*7+f*13)%20)*.048)
				if entry:
					k.box(x,1.17,.105,1.49,2.34,.134,Color(.92,.9,.52),"window")
					k.box(x,2.47,.56,2.46,.11,1.15,"4d5256","metal")
					k.box(x,.044,.46,2.07,.145,.83,"97958c")
				else:
					k.box(x,y+step*.537,.079,wnd_width,step*.547,.089,tint,"window")
					if q>1:k.box(x,y+step*.261,.159,wnd_width+.14,.077,.26,"dad2be")
					if q>1 and f>=1 and j%3==1 and width>9 and floors<=6:
						k.box(x,y+.13,.53,2.48,.154,1.11,"918d80")
						k.box(x,y+.71,1.,2.46,.84,.061,"3f5458","glass")
						k.box(x,y+1.17,1.,2.48,.069,.092,"343535","metal")
						for side in [-1,1]:
							k.box(x+side*1.17,y+.7,1.,.04,1.,.06,"393939","metal")
							k.box(x+side*1.17,y+1.17,.53,.055,.061,1.,"393939","metal")

