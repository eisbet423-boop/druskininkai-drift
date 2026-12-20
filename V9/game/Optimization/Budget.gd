extends RefCounted
var target=60
var scale_cap=1.
var last_sample=0
var elapsed=0.
var count=0
var fps=0.
var scale=1.
var renderer=RenderingServer.get_current_rendering_method()
func apply(view,preset,res=0):
	target=[30,40,60,60,90][preset]
	Engine.max_fps=target
	scale_cap=[1.,1.,1.,1.,1.15][preset]
	if preset==0:scale_cap=minf(1.,720./maxf(1.,DisplayServer.window_get_size().y))
	if res>0:scale_cap=minf(scale_cap,[1.,.6,.75,.9,1.][res])
	scale=scale_cap
	view.scaling_3d_scale=scale
	view.msaa_3d=Viewport.MSAA_2X if preset>=3 else Viewport.MSAA_DISABLED
	view.use_occlusion_culling=renderer=="forward_plus" and preset>=3
func sample(dt,view,active):
	var now=Time.get_ticks_usec()
	if last_sample==0:last_sample=now
	elapsed+=(now-last_sample)*.000001
	last_sample=now
	count+=1
	if elapsed<1.5:return
	fps=count/elapsed
	count=0
	elapsed=0.
	if active:
		if fps<target*.8:scale=maxf(minf(scale_cap,.6),scale-.08)
		elif fps>target*.965:scale=minf(scale_cap,scale+.04)
	else:scale=scale_cap
	view.scaling_3d_scale=scale
func report():
	var gpu=Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED)/1048576.
	var ram=Performance.get_monitor(Performance.MEMORY_STATIC)/1048576.
	var rate=("%.1f FPS"%fps) if fps>0 else "FPS …"
	return "%s   %s   CPU %.1f ms   RAM %s   VRAM %s   3D %d%%"%[renderer,rate,Performance.get_monitor(Performance.TIME_PROCESS)*1000,("%.0f MiB"%ram) if ram>0 else "—",("%.0f MiB"%gpu) if gpu>0 else "—",roundi(scale*100)]
