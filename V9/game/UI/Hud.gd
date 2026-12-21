extends Control
const INK=Color("0c1624ed")
const LIME=Color("caff56")
const MUTED=Color("a8bbce")
var g
var panel
var controls={}
var picker
var location
var label
var touch=[]
var buttons=[]
var nav
var age=0.
var style
var stats
var loading=true

func box(bg,r=10):
	var b=StyleBoxFlat.new()
	b.bg_color=bg
	b.set_corner_radius_all(r)
	b.content_margin_left=12
	b.content_margin_right=12
	b.content_margin_top=5
	b.content_margin_bottom=5
	return b

func button(parent,t,fn,accent=false):
	var b=Button.new()
	b.text=t
	b.custom_minimum_size=Vector2(0,40)
	b.add_theme_font_size_override("font_size",15)
	b.add_theme_stylebox_override("normal",box(LIME if accent else INK))
	b.add_theme_stylebox_override("hover",box(Color("44617b")))
	b.add_theme_color_override("font_color",INK if accent else Color.WHITE)
	b.pressed.connect(fn)
	parent.add_child(b)
	return b

func text_node(parent,t,s=16,col=Color.WHITE):
	var n=Label.new()
	n.text=t
	n.add_theme_font_size_override("font_size",s)
	n.add_theme_color_override("font_color",col)
	parent.add_child(n)
	return n

func field(parent,title,key,options):
	var line=HBoxContainer.new()
	parent.add_child(line)
	line.custom_minimum_size.y=41
	var l=text_node(line,title)
	l.custom_minimum_size.x=168
	var ob
	if options is Array:
		ob=OptionButton.new()
		for o in options:ob.add_item(o)
		ob.item_selected.connect(func(i):
			if key=="place":
				g.travel(i)
				g.paused=false
				show_menu(false)
			else:
				g.cfg[key]=i
				if key=="model":picker.color=Color(g.cfg.colors[i])
				if key=="view":g.camera.focus(g.car)
				g.apply()
		)
	elif key=="paint":
		ob=ColorPickerButton.new()
		picker=ob
		ob.edit_alpha=false
		ob.color_changed.connect(func(c):
			g.cfg.colors[g.cfg.model]=c.to_html(false)
			g.rig.paint.albedo_color=c)
	elif key in ["volume","grip"]:
		ob=HSlider.new()
		ob.min_value=0 if key=="volume" else .55
		ob.max_value=100 if key=="volume" else 1.45
		ob.step=1 if key=="volume" else .01
		ob.value_changed.connect(func(v):
			g.cfg[key]=v
			g.car.grip=g.cfg.grip*[1.,.86,.72,1.][g.cfg.weather]
			l.text=title+"  "+str(roundi(v*(100 if key=="grip" else 1)))+"%")
	else:
		ob=CheckButton.new()
		ob.toggled.connect(func(v):
			g.cfg[key]=v
			g.apply())
	ob.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	line.add_child(ob)
	controls[key]=ob

func setup(game):
	g=game
	style=box(INK,13)
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter=Control.MOUSE_FILTER_IGNORE
	nav=HBoxContainer.new()
	add_child(nav)
	nav.add_theme_constant_override("separation",7)
	location=button(nav,"Druskininkai",func():g.action(KEY_ESCAPE))
	location.custom_minimum_size=Vector2(240,42)
	buttons.append(button(nav,"C   Kamera",func():g.action(KEY_C)))
	buttons.append(button(nav,"R   Grįžti",func():g.action(KEY_R)))
	buttons.append(button(nav,"M   Garsas",func():g.action(KEY_M)))
	buttons.append(button(nav,"Esc   Meniu",func():g.action(KEY_ESCAPE),true))
	for b in nav.get_children():b.focus_mode=Control.FOCUS_NONE
	for row in [["◀",KEY_A],["▶",KEY_D],["STABDYS",KEY_S],["GAS",KEY_W],["RANKINIS",KEY_SPACE]]:
		var key=row[1]
		var b=button(self,row[0],func():pass)
		b.custom_minimum_size=Vector2(109,76)
		b.focus_mode=Control.FOCUS_NONE
		b.button_down.connect(func():g.touches[key]=true)
		b.button_up.connect(func():g.touches[key]=false)
		touch.append(b)
	panel=PanelContainer.new()
	panel.add_theme_stylebox_override("panel",box(Color("0b1524fc"),18))
	add_child(panel)
	var col=VBoxContainer.new()
	col.add_theme_constant_override("separation",12)
	panel.add_child(col)
	var heading=HBoxContainer.new()
	col.add_child(heading)
	var title=text_node(heading,"   DRUSKININKAI   /   DRIFT",26)
	title.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	text_node(heading,"V9    •    PAUZĖ     ",15,LIME)
	var rows=HBoxContainer.new()
	col.add_child(rows)
	rows.add_theme_constant_override("separation",40)
	var a=VBoxContainer.new()
	var b=VBoxContainer.new()
	for column in [a,b]:
		column.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		rows.add_child(column)
	text_node(a,"01    VAŽIAVIMAS",14,LIME)
	text_node(b,"02    APLINKA",14,LIME)
	field(a,"Kelionė","place",g.store.routes.names.map(func(p):return p[0]))
	field(a,"Automobilis","model",g.store.routes.vehicles)
	field(a,"Kėbulas","paint",null)
	field(a,"Kamera","view",["Drift Chase","Gatvė · 1,6 m","Kapotas"])
	field(a,"Invertuoti","invert",["Ne","Vertikaliai","Horizontaliai","Abi ašis"])
	field(a,"Sukibimas","grip",null)
	field(a,"Rankinės pavaros","manual",null)
	field(a,"Lietimo mygtukai","touch",null)
	field(b,"Grafika","quality",g.prefs.PRESETS)
	field(b,"Paros laikas","time",["Diena","Auksinė valanda","Naktis","Paros ciklas"])
	field(b,"Orai","weather",["Giedra","Lietus","Sniegas","Rūkas"])
	field(b,"Eismas","traffic",null)
	field(b,"Adaptyvi raiška","adaptive",null)
	field(b,"Diagnostika","diagnostics",null)
	field(b,"Garsas","volume",null)
	field(b,"Nutildyti","mute",null)
	var detail=HBoxContainer.new()
	col.add_child(detail)
	detail.visible=false
	detail.add_theme_constant_override("separation",40)
	detail.custom_minimum_size.y=380
	var screen=VBoxContainer.new()
	var audio=VBoxContainer.new()
	for column in [screen,audio]:
		column.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		detail.add_child(column)
	text_node(screen,"03    VAIZDAS",14,LIME)
	field(screen,"3D raiškos riba","scale",["Pagal profilį","60 %","75 %","90 %","100 %"])
	field(screen,"Šešėliai","shadows",["Pagal profilį","Išjungta","Įjungta"])
	field(screen,"Dangų tekstūros","texture",["Pagal profilį","Paprastos","Detalios"])
	field(screen,"Efektai","effects",null)
	text_node(screen,"POTATO riboja vidinę raišką iki 720p.\nAdaptyvi raiška gali ją sumažinti.",14,MUTED)
	text_node(audio,"04    GARSAS IR VALDYMAS",14,LIME)
	field(audio,"Muzika","music",null)
	field(audio,"Aplinka","ambience",null)
	text_node(audio,"Z ir X   posūkiai    ·    H   avarinės\nPaspausk dar kartą, kad išjungtum.",16)
	text_node(audio,"Druskininkai  /  Alpha 7\n6 Circle K   7 A4   8 Senukai   9 Mokykla   0 Sankryža\nFasadų detalės ir želdiniai dalinai procedūriniai.",14,MUTED)
	var swap=button(heading,"Vaizdas ir garsas",func():pass)
	swap.pressed.connect(func():
		detail.visible=not detail.visible
		rows.visible=not detail.visible
		swap.text="Vairavimas ir aplinka" if detail.visible else "Vaizdas ir garsas"
	)
	stats=text_node(col,"",14,MUTED)
	text_node(col,"WASD / rodyklės    ·    Tarpas  rankinis    ·    Q / E  pavaros    ·    L  žibintai    ·    F11  visas ekranas    ·    F3  rodikliai",14)
	var bar=HBoxContainer.new()
	col.add_child(bar)
	var resume=button(bar,"TĘSTI VAŽIAVIMĄ",func():g.action(KEY_ESCAPE),true)
	resume.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	for choice in [["Senukai",KEY_8],["Atgimimo mokykla",KEY_9],["Sankryža",KEY_0],["Circle K",KEY_6]]:
		var shortcut=choice[1]
		button(bar,choice[0],func():
			g.action(KEY_ESCAPE)
			g.action(shortcut)
		)
	if not OS.has_feature("web"):button(bar,"Išeiti",func():g.prefs.save();get_tree().quit())
	panel.visible=false
	resized.connect(layout)
	layout()

func layout():
	if not panel:return
	panel.size=Vector2(1090,604)
	panel.position=(size-panel.size)*.5
	nav.position=Vector2(24,22)
	for i in touch.size():
		touch[i].position=Vector2(24+i*120 if i<2 else size.x-370+(i-2)*119,size.y-105)

func show_menu(active):
	g.touches.clear()
	panel.visible=active
	nav.visible=not active
	if not active:
		g.prefs.save()
		queue_redraw()
		return
	for k in controls:
		var b=controls[k]
		if k=="paint":b.color=Color(g.cfg.colors[g.cfg.model])
		elif k=="place":b.select(g.destination)
		elif b is OptionButton:b.select(g.cfg[k])
		elif b is HSlider:b.set_value_no_signal(g.cfg[k])
		else:b.set_pressed_no_signal(g.cfg[k])
	stats.text=g.budget.report()+"    ·    "+str(g.world.tiles.size())+" dalys    ·    "+str(g.traffic.agents.size())+" eismo dalyviai"
	if controls.place.is_visible_in_tree():controls.place.grab_focus()
	else:controls.scale.grab_focus()
	queue_redraw()

func _process(dt):
	if g==null:return
	for b in touch:b.visible=g.cfg.touch and not g.paused
	if g.paused:return
	age+=dt
	if age<.045 and g.loaded:return
	age=0.
	location.text=g.world.location(g.car).left(32)
	buttons[2].text="M   Be garso" if g.cfg.mute else "M   Garsas"
	queue_redraw()

func txt(p,s,n,col=Color.WHITE):
	draw_string(ThemeDB.fallback_font,p,s,HORIZONTAL_ALIGNMENT_LEFT,-1,n,col)

func _draw():
	if not g:return
	if g.paused:
		draw_rect(Rect2(Vector2.ZERO,size),Color(0,0,.03,.55))
		return
	if not g.loaded:
		draw_rect(Rect2(Vector2.ZERO,size),INK)
		txt(size*.5-Vector2(185,15),"DRUSKININKAI   /   DRIFT",29)
		txt(size*.5-Vector2(185,-23),"KRAUNAMA   •   "+g.store.routes.names[g.destination][0],16,LIME)
		return
	var c=g.car
	var high=110 if g.cfg.touch else 0
	var p=size-Vector2(252,158+high)
	draw_style_box(style,Rect2(p,Vector2(228,132)))
	var tune=g.rig.tuning
	if tune.clock<.4:
		if tune.signal_mode in [1,2]:txt(p+Vector2(16,23),"◀",16,LIME)
		if tune.signal_mode in [-1,2]:txt(p+Vector2(196,23),"▶",16,LIME)
	txt(p+Vector2(17,63),"%03d"%roundi(c.speed*3.6),53)
	txt(p+Vector2(129,60),"KM/H",14,MUTED)
	txt(p+Vector2(182,57),"R" if c.forward<-.5 else str(c.gear),30,LIME)
	for i in 25:
		draw_rect(Rect2(p+Vector2(17+7.82*i,78),Vector2(6,7)),(LIME if i<21 else Color("ff735e")) if i<c.rpm/305 else Color("35435b"))
	txt(p+Vector2(17,112),"SLYDIMO KAMPAS",13,MUTED)
	txt(p+Vector2(156,113),str(roundi(absf(rad_to_deg(c.slip))))+"°",18)
	p=Vector2(size.x-252,22)
	draw_style_box(style,Rect2(p,Vector2(228,77)))
	txt(p+Vector2(16,25),"DRIFTO TAŠKAI",13,MUTED)
	txt(p+Vector2(16,60),str(int(c.score)),28)
	txt(p+Vector2(150,57),"×%.1f"%c.combo,22,LIME)
	draw_line(p+Vector2(13,73),p+Vector2(13+c.timer/1.65*201,73),LIME,3)
	var center=Vector2(121,size.y-134-high)
	draw_circle(center,98,INK)
	draw_arc(center,97,0,TAU,90,Color("61758b"),1.7,true)
	for d in g.world.tiles.values():
		if not Rect2(d.base,Vector2(384,384)).grow(180).has_point(c.pos):continue
		for road in d.r:
			var path=road[1]
			for i in range(2,path.size(),2):
				var u=(Vector2(path[i-2],path[i-1])-c.pos)*.55
				var v=(Vector2(path[i],path[i+1])-c.pos)*.55
				var t=Geometry2D.segment_intersects_circle(u,v,Vector2.ZERO,94)
				if u.length()>94:
					if t<0:continue
					u=u.lerp(v,t)
				if v.length()>94:
					var f=Geometry2D.segment_intersects_circle(v,u,Vector2.ZERO,94)
					if f<0:continue
					v=v.lerp(u,f)
				draw_line(center+u,center+v,Color("899aab") if road[4]>=2 else Color("536579"),clampf(road[2]*.63,1.3,9.),true)
	for car in g.traffic.agents:
		var diff=(car.pos-c.pos)*.55
		if diff.length()<94:draw_circle(center+diff,3.,Color("ffb96a"))
	var fwd=Vector2(sin(c.yaw),cos(c.yaw))
	var side=Vector2(fwd.y,-fwd.x)
	draw_colored_polygon(PackedVector2Array([center+14*fwd,center-9*fwd+8*side,center-5*fwd,center-9*fwd-8*side]),LIME)
	txt(center+Vector2(-5,-78),"N",13)
	txt(Vector2(24,size.y-10),"© OpenStreetMap contributors   •   GRPK, SSVA, NŽT   •   V9  /  ALPHA 7",11)
	if g.cfg.diagnostics:
		var id=g.store.key(g.store.cell(c.pos))
		var coverage=g.store.survey.get(id,[0,0])
		draw_style_box(style,Rect2(24,82,685,65))
		txt(Vector2(39,108),g.budget.report(),15)
		txt(Vector2(39,134),"GIS  %s    •    %d CSV taškų    •    %d sekų kadrų    •    %d dalių    •    %.1f %% nuolydis"%[id,coverage[0],coverage[1],g.world.tiles.size(),-tan(g.rig.rotation.x)*100],14,LIME)

func _input(e):
	if g and not g.paused and e is InputEventMouseButton and e.pressed and e.button_index==MOUSE_BUTTON_LEFT:
		if e.position.distance_to(Vector2(121,size.y-134-(110 if g.cfg.touch else 0)))<98:
			g.action(KEY_ESCAPE)
			get_viewport().set_input_as_handled()

