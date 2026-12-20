extends RefCounted
const PRESETS=["POTATO","LOW","MEDIUM","HIGH","ULTRA"]
var values={"scale":0,"shadows":0,"texture":0,"effects":true,"music":false,"ambience":true,"quality":0 if OS.has_feature("web") or OS.get_processor_count()<=4 else 2,"view":0,"invert":0,"time":0,"weather":0,"traffic":true,"adaptive":true,"volume":32.,"grip":1.,"manual":false,"model":2,"mute":false,"diagnostics":false,"touch":DisplayServer.is_touchscreen_available(),"colors":["bf3828","8c1821","264c86","adb3b8"]}
func _init():
	var file=ConfigFile.new()
	if file.load("user://v9.cfg")==OK:
		for k in values:values[k]=file.get_value("drive",k,values[k])
func save():
	var file=ConfigFile.new()
	for k in values:file.set_value("drive",k,values[k])
	file.save("user://v9.cfg")

