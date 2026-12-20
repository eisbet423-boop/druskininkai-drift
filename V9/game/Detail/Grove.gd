extends RefCounted

func make(k,rng):
	var st=SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in 330:
		var dir=Vector3(rng.randfn(),rng.randfn(),rng.randfn()).normalized()
		var p=dir*rng.randf_range(.27,.57)
		var side=dir.cross(Vector3.UP).normalized()*rng.randf_range(.03,.092)
		var tip=dir.cross(side)*1.3
		var tint=Color("719952").lerp(Color("ffffff"),rng.randf_range(.2,1.))
		for v in [p-side,p+side,p+tip,p+side,p-side,p-tip]:
			st.set_normal(dir.lerp(Vector3.UP,.42).normalized())
			st.set_color(tint)
			st.add_vertex(v)
	k.shapes.crown=st.commit()
	k.finishes.leaf.cull_mode=BaseMaterial3D.CULL_DISABLED
	k.finishes.leaf.backlight_enabled=true
	k.finishes.leaf.backlight=Color("34412b")

func plant(k,p,h,rng):
	k.tier=0
	k.rod(p-Vector3.UP*.28,p+Vector3.UP*h*.66,h*.039,"514032","stone")
	for i in 11:
		var a=i*2.39
		var u=i/11.
		var dir=Vector3(sin(a),0,cos(a))
		var top=p+h*(dir*(.245-.18*u)+Vector3.UP*(.49+.44*u))
		var tint=Color("47633a").lerp(Color("88984c"),u*.78+rng.randf_range(.0,.21))
		k.tier=0
		k.rod(p+Vector3.UP*h*(.27+u*.36),top,h*.012,"534439","stone")
		k.add("bead",top,Vector3(.271,.277,.26)*h,tint.darkened(.24),"leaf")
		k.tier=1
		k.add("crown",top,Vector3(.39,.411,.392)*h,tint,"leaf",Basis(Vector3.UP,a))
	k.tier=0
	k.add("bead",p,Vector3(2.5,.57,2.1),"526631","leaf")
	k.tier=2
	for j in 17:
		var a=j*2.39
		k.add("crown",p+Vector3(cos(a),.21,sin(a)),Vector3(.57,rng.randf_range(.18,.62),.56),"849041","leaf")

