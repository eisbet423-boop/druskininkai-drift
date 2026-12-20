extends RefCounted
var target=60
var scale_cap=1.
var elapsed=0.
var count=0
var fps=0.
var scale=1.
var renderer=RenderingServer.get_current_rendering_method()
func apply(view,preset):
	target=[30,40,60,60,90][preset]
	Engine.max_fps=target
	scale_cap=[1.,1.,1.,1.,1.15][preset]
	if preset==0:scale_cap=minf(1.,720./maxf(1.,view.get_visible_rect().size.y))
	scale=scale_cap
	view.scaling_3d_scale=scale
	view.msaa_3d=Viewport.MSAA_2X if preset>=3 else Viewport.MSAA_DISABLED
	view.use_occlusion_culling=renderer=="forward_plus" and preset>=3
func sample(dt,view,active):
	elapsed+=dt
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
	return "%s   %d FPS   CPU %.1f ms   RAM %.0f MiB   VRAM %s   3D %d%%"%[renderer,roundi(fps),Performance.get_monitor(Performance.TIME_PROCESS)*1000,Performance.get_monitor(Performance.MEMORY_STATIC)/1048576.,("%.0f MiB"%gpu) if gpu>0 else "—",roundi(scale*100)]

