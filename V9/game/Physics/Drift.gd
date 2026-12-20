extends RefCounted
var pos=Vector2.ZERO
var vel=Vector2.ZERO
var yaw=0.
var rate=0.
var speed=0.
var forward=0.
var slip=0.
var steer=0.
var rear=1.
var grip=1.
var gear=1
var manual=false
var rpm=900.
var hand=false
var braking=false
var lateral=0.
var longitudinal=0.
var score=0.
var combo=1.
var timer=0.
var drift=false
var safe=Vector2.ZERO
var safe_yaw=0.
var street="Druskininkai"
var paved=true
var gravel=false
var model=2

func reset():
	pos=safe
	yaw=safe_yaw
	vel=Vector2.ZERO
	rate=0.
	speed=0.
	forward=0.
	slip=0.
	steer=0.
	gear=1
	rear=1.
	timer=0.
	combo=1.
	hand=false
	drift=false
	lateral=0.
	longitudinal=0.

func contact(diff,radius):
	if diff.length_squared()>=radius*radius:return
	var n=diff.normalized()
	pos+=n*(radius-diff.length())
	if vel.dot(n)<0.:
		vel-=1.17*n*vel.dot(n)
		rate*=.68

func step(dt,input,gas,reverse,lock):
	var fwd=Vector2(sin(yaw),cos(yaw))
	var left=Vector2(fwd.y,-fwd.x)
	var f=vel.dot(fwd)
	var l=vel.dot(left)
	var v=vel.length()
	forward=f
	speed=v
	slip=atan2(l,max(1.5,absf(f)))
	hand=lock
	var brake=(reverse>.05 and f>.6) or (gas>.05 and f<-.6)
	braking=brake or lock
	if not manual:gear=clampi(1+floori(maxf(0,f-2)/10.),1,6)
	var redline=[0.,14.,24.,34.,44.,54.,68.][gear]
	rpm=clampf(850+absf(f)/redline*6150+gas*550,850,7600)
	var drive=0.
	if brake:drive=-signf(f)*14.*max(gas,reverse)
	elif gas>.02 and v<redline:
		drive=gas*[10.4,9.95,10.4,11.1][model]/(1.+v*.019)
		if manual:drive*=clampf((v+10.)/(redline-6.),.4,1.)
	elif reverse>.02 and f> -10:drive=-reverse*6
	var goal=.18 if hand else (clampf(.99-absf(slip)*.52,.62,1.) if gas>.05 and v>8 else 1.08)
	rear=lerpf(rear,goal,dt*(15 if hand else 4))
	var assist=clampf(slip*.56,-.52,.52) if f>4 else 0.
	steer=lerpf(steer,input*.59/(1.+v*.048)+assist,dt*9)
	var friction=grip*(.68 if gravel else 1.)
	var c=cos(steer)
	var s=sin(steer)
	var transfer=clampf(longitudinal*.055,-.66,.56)
	var loss=minf(.09,absf(lateral)*.0053)
	var lim=(8.4+(.75 if brake else 0.)-transfer)*(1.-loss*.55)
	var rear_limit=(8.7+transfer)*rear*(1.-loss)
	var front=-lim*tanh(((l+rate*1.27)*c-f*s)*8./lim)*friction
	var back=-rear_limit*tanh((l-rate*1.32)*8./rear_limit)*friction
	var power=drive-clampf(f*3.,-1.,1.)*(.46+(4. if hand else 0.))
	var acc=fwd*(power-front*s)+left*(front*c+back)-vel*(.035+v*.0018)
	var correction=clampf(slip,-1,1)*maxf(0.,absf(slip)-.34)*9. if f>2 else 0.
	rate+=dt*((front*c*1.27-back*1.32)*.6+correction-rate*(1.15+absf(rate)*.54))
	lateral=acc.dot(left)
	longitudinal=acc.dot(fwd)
	vel+=acc*dt
	yaw=wrapf(yaw+rate*dt,-PI,PI)
	pos+=vel*dt
	drift=paved and f>4 and v>6 and absf(slip)>.155 and absf(slip)<1.32
	if drift:
		timer=1.65
		combo=minf(5,combo+dt*.45)
		score+=dt*v*absf(slip)*15*combo
	else:
		timer=maxf(0,timer-dt)
		if timer<=0:combo=1.

