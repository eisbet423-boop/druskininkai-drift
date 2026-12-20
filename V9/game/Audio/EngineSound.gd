extends Node
var motor=AudioStreamPlayer.new()
var tires=AudioStreamPlayer.new()
var bed=AudioStreamPlayer.new()
var radio=AudioStreamPlayer.new()
func loop(player,frequency,buffer):
	var wav=AudioStreamWAV.new()
	wav.format=AudioStreamWAV.FORMAT_16_BITS
	wav.mix_rate=frequency
	wav.loop_mode=AudioStreamWAV.LOOP_FORWARD
	wav.loop_end=buffer.size()/2
	wav.data=buffer
	player.stream=wav
	player.volume_db=-70.
	player.play()

func layers(rng):
	# A short original instrumental loop and filtered wind, generated once.
	var rate=11025
	var music=PackedByteArray()
	music.resize(rate*16)
	var air=PackedByteArray()
	air.resize(rate*16)
	var wind=0.
	var roots=[110.,87.307,130.8128,97.999]
	var notes=[2.,3.,4.75,6.,4.,3.,2.378,3.]
	for i in rate*8:
		var t=float(i)/rate
		var beat=fmod(t,.5)
		var pulse=fmod(t,.25)
		var bass=roots[floori(t*.5)]
		var noise=rng.randf_range(-1.,1.)
		var kick=.42*exp(-beat*16.)*sin(TAU*(beat*51.-.97*exp(-beat*46.)))
		var synth=sin(TAU*bass*notes[floori(t*4.)%8]*pulse)*.21*exp(-pulse*15.)
		var envelope=smoothstep(.0,.004,pulse)*(1.-smoothstep(.21,.25,pulse))
		var v=(kick+synth+.195*sin(TAU*bass*t)+.08*noise*exp(-pulse*33.))*envelope
		music.encode_s16(i*2,roundi(v*31000))
		wind=lerpf(wind,noise,.049)
		air.encode_s16(i*2,roundi(30000*wind*(.62+.23*sin(t*PI*.5))))
	loop(bed,rate,air)
	loop(radio,rate,music)

func _ready():
	add_child(bed)
	add_child(radio)
	if DisplayServer.get_name()=="headless":
		add_child(motor)
		add_child(tires)
		return
	var rng=RandomNumberGenerator.new()
	rng.seed=64
	layers(rng)
	for sound in [motor,tires]:
		var data=PackedByteArray()
		var rate=22050
		data.resize(rate*2)
		var prev=0.
		for i in rate:
			var x=TAU*60.*i/rate
			var noise=rng.randf_range(-1.,1.)
			var value=.4*sin(x)+.19*sin(2*x+.4*sin(x))+.13*sin(3*x)+.07*sin(5*x)+.04*noise+.08*sin(.5*x)
			if sound==tires:
				prev=lerpf(prev,noise,.43)
				value=.38*prev+.12*sin(15*x+prev)+.07*sin(16*x)
			data.encode_s16(i*2,roundi(clampf(value,-1,1)*30000))
		var wave=AudioStreamWAV.new()
		wave.format=AudioStreamWAV.FORMAT_16_BITS
		wave.mix_rate=rate
		wave.loop_mode=AudioStreamWAV.LOOP_FORWARD
		wave.loop_end=rate
		wave.data=data
		sound.stream=wave
		sound.volume_db=-60
		add_child(sound)
		sound.play()
func update(car,cfg,paused):
	var gain=0. if paused or cfg.mute else cfg.volume*.01
	bed.pitch_scale=.71+minf(car.speed*.026,1.)+(.43 if cfg.weather==1 else 0.)
	bed.volume_db=linear_to_db(maxf(.0001,gain*(.16+minf(car.speed*.016,.48)+(.29 if cfg.weather==1 else 0.)))) if cfg.ambience else -80.
	radio.volume_db=linear_to_db(maxf(.0001,gain*.32)) if cfg.music else -80.
	motor.pitch_scale=lerpf(motor.pitch_scale,clampf(car.rpm/1950.,.48,3.8),.19)
	motor.volume_db=linear_to_db(maxf(.0001,gain*(.24+car.rpm*.000068)))
	tires.pitch_scale=.88+minf(.4,car.speed*.01)
	var slide=clampf(absf(car.slip)*1.6+(.55 if car.hand else 0.),0.,1.)
	tires.volume_db=linear_to_db(maxf(.0001,gain*minf(1,car.speed*.16)*slide))


func _exit_tree():
	for sound in [motor,tires,radio,bed]:
		sound.stop()
		if not sound.is_inside_tree() and not sound.get_parent():sound.free()
