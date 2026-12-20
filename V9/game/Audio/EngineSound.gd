extends Node
var motor=AudioStreamPlayer.new()
var tires=AudioStreamPlayer.new()
func _ready():
	if DisplayServer.get_name()=="headless":
		add_child(motor)
		add_child(tires)
		return
	var rng=RandomNumberGenerator.new()
	rng.seed=64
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
	motor.pitch_scale=lerpf(motor.pitch_scale,clampf(car.rpm/1950.,.48,3.8),.19)
	motor.volume_db=linear_to_db(maxf(.0001,gain*(.24+car.rpm*.000068)))
	tires.pitch_scale=.88+minf(.4,car.speed*.01)
	var slide=clampf(absf(car.slip)*1.6+(.55 if car.hand else 0.),0.,1.)
	tires.volume_db=linear_to_db(maxf(.0001,gain*minf(1,car.speed*.16)*slide))


func _exit_tree():
	for sound in [motor,tires]:
		sound.stop()
		if not sound.is_inside_tree() and not sound.get_parent():sound.free()
