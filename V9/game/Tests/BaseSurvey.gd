extends SceneTree
func _initialize():
	var st=preload("res://GIS/Store.gd").new()
	for k in [0,2,6,7,8,9,11,12,13,14,15]:
		print(k," ",st.shape(k).get_aabb())
	for id in ["2,1","7,2","1,0","1,1","2,0","-1,-3","2,-4","-1,-1"]:
		var d=st.read_tile(id)
		d.base=Vector2(id.get_slice(",",0).to_int(),id.get_slice(",",1).to_int())*384.
		preload("res://Spots/ResortWalk.gd").prepare(d,id)
		if id in ["2,1","7,2"]:
			var n=preload("res://Spots/CircleKEntrance/Spot.tscn").instantiate()
			n.prepare(d,id=="2,1")
			n.free()
		if id in preload("res://Spots/CircleKEntrance/Quarter/Quarter.gd").CELLS:
			var n=preload("res://Spots/CircleKEntrance/Quarter/Quarter.gd").new()
			n.prepare(d,id)
			n.free()
		var result={"batch":{},"h":d.h,"park":d.park}
		for key in d.batch:result.batch[key]=Marshalls.raw_to_base64(d.batch[key])
		var file=FileAccess.open(OS.get_environment("DD_GRID")+"/"+id+".base",FileAccess.WRITE)
		file.store_string(JSON.stringify(result))
		file.close()
	quit()
