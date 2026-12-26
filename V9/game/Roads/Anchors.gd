extends RefCounted
const Paint=preload("res://Roads/Paint.gd")
const DECK=[0x737572,0xc0bcb2,0x7f888b,0x9b9477,0x778389,0x8c866e]
const AT_BASE=[0x555f69,0x303f46,0x303939,0x686b5c,0x4c554f,0x485865,0x282e2e,0x293838,0x495964,0x727d7b,0x88867a]
const HEIGHTS={0x484944:.017,0x535550:.021,0x787970:.041,0x9ca49a:.91,0x996949:.55,0x946043:.84,0x394251:2.55,0x9a6549:.52,0x22262e:3.45,0x265999:2.14,0x777673:.044,0xf9f3dc:.086}
const Ground=preload("res://Roads/Terrain.gd")

static func trees(d,p):
	# A coarse woodland tile uses the same fan triangulation for the feet as for rendering.
	var local=Vector2(p.x,p.z)-d.base
	if not d.coarse:return Ground.height(d.h,local)
	var a=Vector2i((local/16.).floor()).clamp(Vector2i.ZERO,Vector2i(23,23))
	var f=local/16.-Vector2(a)
	var k=a.y*98+a.x*2
	var h=d.h
	if a.x in [0,23] or a.y in [0,23]:
		# Follow the outer fan, with two subedges on a tile boundary.
		var s=f-Vector2(.5,.5)
		var r=maxf(absf(s.x),absf(s.y))*2.
		if r<.00001:return h[k+50]*.01
		var q=s/r+Vector2(.5,.5)
		var left=absf(s.x)>absf(s.y)
		var edge=k+((0 if s.x<0 else 2) if left else (0 if s.y<0 else 98))
		var stride=49 if left else 1
		var split=(a.x==0 and s.x<0 or a.x==23 and s.x>=0) if left else (a.y==0 and s.y<0 or a.y==23 and s.y>=0)
		var t=q.y if left else q.x
		if split:
			if t>.5:
				edge+=stride
				t-=.5
			t*=2.
		else:stride*=2
		return lerpf(h[k+50],lerpf(h[edge],h[edge+stride],t),r)*.01
	if f.x+f.y<=1.:return (h[k]+f.x*(h[k+2]-h[k])+f.y*(h[k+98]-h[k]))*.01
	return (h[k+100]+(1-f.x)*(h[k+98]-h[k+100])+(1-f.y)*(h[k+2]-h[k+100]))*.01

static func align(d,k,a,paint):
	var out=PackedFloat32Array()
	var seen={}
	var grade=d.grade
	for i in range(0,a.size(),9):
		var c=int(a[i])
		var p=Vector2(a[i+1],a[i+3])
		var rot=a[i+7]
		var f=Vector2(sin(rot),cos(rot))
		var side=Vector2(f.y,-f.x)
		if k==0 and c in Paint.COLOURS:
			paint.stripe(grade,c,p,a[i+4],a[i+6],rot)
			continue
		if k==0 and d.has("snow_hall") and c in [0xe4e9ec,0x8cabbf]:continue
		var y=grade.surface(p)
		if k==0 and c==0xbab9ad:
			var key=Vector3(p.x,p.y,rot)
			if seen.has(key):continue
			seen[key]=true
			var edge=f*a[i+6]*.5
			var cuts=[0.,1.]
			for axis in [Vector2.RIGHT,Vector2.DOWN,Vector2.ONE]:
				var u=(p-edge).dot(axis)
				var v=(p+edge).dot(axis)
				for m in range(floori(minf(u,v)/8.)+1,ceili(maxf(u,v)/8.)):
					cuts.append((m*8.-u)/(v-u))
			cuts.sort()
			for j in range(1,cuts.size()):
				var start=p+edge*(cuts[j-1]*2.-1.)
				var end=p+edge*(cuts[j]*2.-1.)
				if start.distance_to(end)<.006:continue
				var low=grade.surface(start)
				var high=grade.surface(end)
				var center=(start+end)*.5
				var piece=a.slice(i,i+9)
				piece[1]=center.x
				piece[2]=grade.surface(center)+.042
				piece[3]=center.y
				piece[8]=-atan2(high-low,start.distance_to(end))
				piece[6]=Vector2(start.distance_to(end),high-low).length()
				out.append_array(piece)
			continue
		elif k==0 and c==0x67717a:
			a[i+2]=y+3. if a[i+5]>5. else grade.surface(p+side*.69)+6.27
		elif k==3 and c==0xffefd0:a[i+2]=grade.surface(p+side*1.5)+6.25
		elif k==5 and c==0xffffff:a[i+2]=y+2.55
		elif k==0 and c==0x96948a and a[i+5]<.02:a[i+2]=y+.033
		elif k==6 and c==0x96948a and a[i+4]>1.5:
			var bottom=grade.soil(p)-.08
			var top=y-.42
			if top<=bottom:continue
			a[i+2]=(bottom+top)*.5
			a[i+5]=top-bottom
		elif k==0 and c in DECK:
			var shift=0.
			var found=false
			for b in grade.spans.get(Vector2i((p/384.).floor()),[]):
				if not is_finite(Ground.deck(b,p)):continue
				for j in range(2,b.p.size(),2):
					var u=Vector2(b.p[j-2],b.p[j-1])
					var v=Vector2(b.p[j],b.p[j+1])
					var center=Geometry2D.get_closest_point_to_segment(p,u,v)
					if center.distance_to(p)>b.w*.5+2.35:continue
					var t=(b.cum[j/2-1]+u.distance_to(center))/b.length
					shift=y-(lerpf(b.y0,b.y1,t)+sin(PI*t)*minf(3.2,b.length*.022)+.07)
					found=true
					break
				if found:break
			if found:
				if c in [0x737572,0xc0bcb2]:
					var edge=f*a[i+6]*.5
					var low=grade.surface(p-edge)
					var high=grade.surface(p+edge)
					a[i+8]=-atan2(high-low,a[i+6])
					a[i+2]=(low+high)*.5+(-.356 if c==0x737572 else .082)
				else:a[i+2]+=shift
		elif c in AT_BASE:a[i+2]=y+a[i+5]*.5-.015
		elif c in HEIGHTS:a[i+2]=y+HEIGHTS[c]
		out.append_array(a.slice(i,i+9))
	return out
