extends RefCounted
const Anchor=preload("res://Roads/Anchors.gd")
const Paint=preload("res://Roads/Paint.gd")

static func create(root,store,d,base,q):
	for key in d.batch:
		var k=int(key)
		var is_tree=k in [8,9,11,12,13]
		var raw=d.batch[key]
		var forest=PackedByteArray()
		var props=PackedFloat32Array()
		if is_tree:forest=raw
		else:
			var paint=Paint.new()
			props=Anchor.align(d,k,raw.to_float32_array(),paint)
			if k==0:paint.flush(root)
		var count=forest.size()/12 if is_tree else props.size()/9
		if count==0:continue
		var m=MultiMesh.new()
		m.transform_format=MultiMesh.TRANSFORM_3D
		m.use_colors=true
		m.mesh=store.shape(k)
		m.instance_count=count
		var buffer=PackedFloat32Array()
		buffer.resize(16*count)
		for i in count:
			var p
			var size
			var rot
			var color
			if is_tree:
				var a=i*12
				p=Vector3(base.x+forest.decode_s16(a)/32.,forest.decode_s16(a+2)/32.,base.y+forest.decode_s16(a+4)/32.)
				var w=forest.decode_s16(a+6)/16.
				size=Vector3(w,forest.decode_s16(a+8)/16.,w)
				p.y=Anchor.trees(d,p)+size.y*.5-.045
				rot=Vector3(0,forest.decode_s16(a+10)/256.,0)
				color=Color.WHITE.lerp(Color("abc693"),absf(sin(p.x*.2+p.z))*.36)
			else:
				var a=i*9
				p=Vector3(props[a+1],props[a+2],props[a+3])
				size=Vector3(props[a+4],props[a+5],props[a+6])
				# Remove only the legacy AQUA sign and floating cafe set. Keep the service road open.
				if base==Vector2(-384,-1152) and k in [0,6,7] and absf(p.x+436.)<8. and absf(p.z+985.5)<3.3 and p.y>=-3.11 and p.y<=3.43:
					p.y=-40.
					size=Vector3.ONE*.0001
				if base==Vector2(384,0) and k==0 and absf(p.x-538.)<9 and absf(p.z-319.9)<4.:
					p.y=-40.
					size=Vector3.ONE*.0001
				# Hide the 31 legacy storefront pieces behind the fitted shopfront.
				if k==0 and base==Vector2(-384,-384):
					var diff=Vector2(p.x+131.5,p.z+80.5)
					if absf(diff.dot(Vector2(.894427,.447214)))<13.6 and absf(diff.dot(Vector2(-.447214,.894427)))<1.6:
						size=Vector3.ONE*.0001
						p.y=-40.
				rot=Vector3(props[a+8],props[a+7],0)
				color=Color.hex((int(props[a])<<8)|255)
			var b=Basis.from_euler(rot).scaled_local(size)
			var j=i*16
			buffer[j]=b.x.x
			buffer[j+1]=b.y.x
			buffer[j+2]=b.z.x
			buffer[j+3]=p.x
			buffer[j+4]=b.x.y
			buffer[j+5]=b.y.y
			buffer[j+6]=b.z.y
			buffer[j+7]=p.y
			buffer[j+8]=b.x.z
			buffer[j+9]=b.y.z
			buffer[j+10]=b.z.z
			buffer[j+11]=p.z
			buffer[j+12]=color.r
			buffer[j+13]=color.g
			buffer[j+14]=color.b
			buffer[j+15]=color.a
		m.buffer=buffer
		var ob=MultiMeshInstance3D.new()
		ob.multimesh=m
		ob.name="Batch"+str(k)
		if is_tree:
			ob.set_meta("trees",true)
			ob.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF if q<3 else GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		elif k==3:ob.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		root.add_child(ob)
	d.batch.clear()

static func parked(root,store,d):
	for k in [14,15]:
		if d.park.is_empty():break
		var m=MultiMesh.new()
		m.transform_format=MultiMesh.TRANSFORM_3D
		m.use_colors=true
		m.mesh=store.shape(k)
		m.instance_count=d.park.size()
		for i in d.park.size():
			var a=d.park[i]
			var p=Vector2(a[0],a[2])
			var f=Vector2(sin(a[3]),cos(a[3]))
			var side=Vector2(f.y,-f.x)
			var pitch=atan2(d.grade.surface(p-f)-d.grade.surface(p+f),2.)
			var roll=atan2(d.grade.surface(p+side)-d.grade.surface(p-side),2.)
			var basis=Basis.from_euler(Vector3(pitch,a[3],roll))
			m.set_instance_transform(i,Transform3D(basis,Vector3(p.x,d.grade.surface(p)-.013,p.y)))
			m.set_instance_color(i,Color.hex((int(a[4])<<8)|255) if k==14 else Color.WHITE)
		var ob=MultiMeshInstance3D.new()
		ob.multimesh=m
		root.add_child(ob)

static func lod(root,far,q):
	for n in root.get_children():
		if n.has_meta("trees"):
			n.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF if q<3 else GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			var factor=[.36,.47,.72,.92,1.][q]*(.38 if far else 1.)
			n.multimesh.visible_instance_count=ceili(n.multimesh.instance_count*factor)
		if n.has_meta("detail"): n.visible=not far

