"""V9 terrain survey. Run from V9 with python BuildTools/terrain.py --gis /path/to/zip-folder --out /tmp/grade. See TERRAIN_AUDIT.md."""
import argparse,base64,csv,io,json,gzip,struct,zipfile
from collections import Counter,defaultdict
from pathlib import Path
import numpy as np
from scipy import ndimage as ndi

ap=argparse.ArgumentParser()
ap.add_argument('--root',type=Path,default=Path('game/GIS'))
ap.add_argument('--gis',type=Path,required=True)
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--bake',action='store_true')
ap.add_argument('--verify',action='store_true')
args=ap.parse_args()
out=args.out
out.mkdir(exist_ok=True,parents=True)
src=args.root
index=json.loads((src/'index.json').read_text())
bridges=json.loads(gzip.decompress((src/'routes.dat').read_bytes()[4:]))['bridges']
stats=Counter()
offset=984
size=2*offset+1
grid=np.full((size,size),np.nan)
tiles={}
roads=Counter()
bases=[]
marks=[]
trees=[]
fixtures=[]
spans=[]
park=[]
def raw(s):return np.frombuffer(base64.b64decode(s),'<f4')
def runs(ring):
    return zip(ring[::2],ring[1::2],ring[2::2],ring[3::2])
def load():
    support={}
    if args.verify:
        for k,(i,pos,n,raw_len) in json.loads((src/'footings.json').read_text()).items():
            with (src/f'plinth{i}.dat').open('rb') as f:
                f.seek(pos)
                support[k]=json.loads(gzip.decompress(f.read(n)))
    for k,(n,o,s,l) in index.items():
        with (src/(n+'.bin')).open('rb') as f:
            f.seek(o)
            data=gzip.decompress(f.read(s))
            assert len(data)==l
            d=json.loads(data)
        if (out/(k+'.base')).exists():d.update(json.loads((out/(k+'.base')).read_text()))
        x,z=map(int,k.split(','))
        x0,z0=x*24+offset,z*24+offset
        t=np.array(d['h']).reshape(25,25)*.01
        tiles[x,z]=t
        grid[z0:z0+25,x0:x0+25]=t
        stats['tiles']+=1
        for key in ('r','b','park','water','lots','parts','lamps'):stats[key]+=len(d[key])
        for r in d['r']:
            for u,v,w,y in runs(r[1]):
                if (u,v)==(w,y):stats['degenerate']+=1;continue
                roads[min((u,v,w,y),(w,y,u,v))]+=1
        for key,s in d['batch'].items():
            if int(key) in (8,9,11,12,13):
                a=np.frombuffer(base64.b64decode(s),'<i2').reshape(-1,6).astype(np.float32)
                a=a[:,:3].copy()/32+[384*x,0,384*z]-np.column_stack([np.zeros(len(a)),a[:,4]/32,np.zeros(len(a))])
                trees.append(a.astype('f'))
            else:
                a=raw(s).reshape(-1,9)
                c=a[:,0].astype(int)
                stats['props']+=len(a)
                if key=='0':
                    marks.append(a[np.isin(c,[0xfff6d8,0xece5ce,0xfaf6df,0xeeeece,0xf2eed9])])
                    fixtures.append(a[((c==0x67717a)&(a[:,5]==6))|np.isin(c,[0x555f69,0x303f46,0x303939,0x686b5c,0x4c554f,0xbab9ad,0x485865])])
                if key=='6':fixtures.append(a[(c==0x96948a)&(a[:,4]>1.5)])
        if d['park']:park.extend([p[:3] for p in d['park']])
        faces={}
        for j,m in enumerate(d['parts']):
            v=raw(m[6]).reshape(-1,3).copy()
            if args.verify and k in support:
                changes=support[k]['m'].get(str(j),[])
                for first,end,dy in zip(changes[::3],changes[1::3],changes[2::3]):v[first:end,1]+=dy
            if args.verify and (k in ['-4,-5','-4,-6','2,1']):continue
            if m[1]=='b4b3b0' and m[5]=='9dfdce51853ab7a4':spans.append(v.copy())
            if m[1]!='ffffff' or m[5] or not d['b']:continue
            for tri in v.reshape(-1,3,3):
                # Native V8 plinth triangle, two low vertices and one upper vertex.
                if tri[1,1]!=tri[2,1] or tri[0,1]-tri[1,1]<.9:continue
                a,b,c,e=map(float,(tri[1,0],tri[1,2],tri[2,0],tri[2,2]))
                if (a,b)==(c,e):continue
                pair=min((a,b,c,e),(c,e,a,b))
                faces[pair]=min(faces.get(pair,(1.e6,1.e6)),(float(tri[1,1]),float(tri[0,1])-.28))
        for i,b in enumerate(d['b']):
            for ring in b[1]:
                for a,c,e,f in runs(ring):
                    if (a,c)==(e,f):continue
                    pair=min((a,c,e,f),(e,f,a,c))
                    lo,fl=faces.get(pair,(np.nan,np.nan))
                    if args.verify and int(b[0]) in [200030034,200030124,200029866]:lo,fl=np.nan,np.nan
                    bases.append((int(b[0]),a,c,e,f,lo,fl))
    for (x,z),t in tiles.items():
        for other,right in [((x+1,z),True),((x,z+1),False)]:
            if other not in tiles:continue
            diff=np.abs(t[:,-1]-tiles[other][:,0]) if right else np.abs(t[-1]-tiles[other][0])
            stats['edges']+=1
            stats['broken_edges']+=int(max(diff)>.005)
            stats['bad_border_queries']+=int(np.sum(abs((t[:,-1]-t[:,-2]) if right else (t[-1]-t[-2]))>.05))
    stats['unique_segments']=len(roads)
    stats['repeated_segment_refs']=sum(roads.values())-len(roads)
    stats['height_nodes']=int(np.isfinite(grid).sum())
    ind=ndi.distance_transform_edt(~np.isfinite(grid),return_distances=False,return_indices=True)
    grid[:]=grid[tuple(ind)]
    return dict(mark=np.vstack(marks),object=np.vstack(fixtures),tree=np.vstack(trees),park=np.array(park),base=np.array(bases),road=np.array(list(roads)),deck=np.vstack(spans))
def tri(H,x,z):
    n=(len(H)-1)/(size-1)
    u=x*(n/16)+offset*n
    v=z*(n/16)+offset*n
    i,j=np.floor(u).astype(int),np.floor(v).astype(int)
    a,b=u-i,v-j
    return np.where(a+b<=1,H[j,i]*(1-a-b)+H[j,i+1]*a+H[j+1,i]*b,H[j+1,i+1]*(a+b-1)+H[j+1,i]*(1-a)+H[j,i+1]*(1-b))
def sample8(x,z):
    u=np.clip(x/64+241,0,481.999);v=np.clip(z/64+241,0,481.999)
    a=ndi.map_coordinates(coarse,[v,u],order=1,mode='nearest')
    u=x/20+770;v=z/20+770
    b=ndi.map_coordinates(fine,[v,u],order=1,mode='nearest')
    return a+(b-a)*np.clip(np.minimum(770-abs(770-u),770-abs(770-v))/16,0,1)-95
def deck(x,z,y):
    for b in bridges:
        for i,(u,v,p,q) in enumerate(runs(b['p'])):
            ix=np.flatnonzero((abs(x-u)<b['length']+10)&(abs(z-v)<b['length']+10))
            dx,dz=p-u,q-v
            l=np.hypot(dx,dz)
            t=((x[ix]-u)*dx+(z[ix]-v)*dz)/l**2
            keep=(t>=-.02)&(t<=1.02)&(np.hypot(x[ix]-u-dx*t,z[ix]-v-dz*t)<b['w']*.5+1.6)
            f=(b['cum'][i]+t[keep].clip(0,1)*l)/b['length']
            ids=ix[keep]
            y[ids]=np.maximum(y[ids],b['y0']+(b['y1']-b['y0'])*f+np.sin(np.pi*f)*min(3.2,b['length']*.022)+.07)
    return y
def metric(label,err,t=.1):
    e=np.asarray(err)
    print(label,len(e),'high',int(sum(e>t)),'low',int(sum(e< -t)),'absP50/95/max',np.round(np.percentile(abs(e),[50,95,100]),4))
def distribution(H):
    for key in ['tree','object','park','deck','mark']:
        a=data[key].astype(float)
        if key=='mark':
            m=np.isin(a[:,0],[0xeeeece,0xf2eed9])
            x,y,z=a[:,1:4].T
            error=[]
            for dx,dz in [(0,0),(-1,-1),(-1,1),(1,-1),(1,1)]:
                w,h=a[:,4]*dx/2,a[:,6]*dz/2
                u=x+np.cos(a[:,7])*w+np.sin(a[:,7])*h
                v=z-np.sin(a[:,7])*w+np.cos(a[:,7])*h
                error.append(y-h*np.sin(a[:,8])+a[:,5]/2-deck(u,v,tri(H,u,v)))
            err=np.array(error)
            for label,mask in [('stripe',~m&(a[:,0]!=0xfaf6df)),('zebra',a[:,0]==0xfaf6df),('deck paint',m),('paint all',np.ones(len(x),bool))]:
                hi=err[:,mask].max(0)>.08;lo=err[:,mask].min(0)<-.01
                print(label,len(hi),'high',int(hi.sum()),'low',int(lo.sum()),'union',int((hi|lo).sum()))
            print('paint duplicates',len(a)-len(np.unique(a[:,[0,1,3,4,6,7]].round(3),axis=0)))
        else:
            if key=='object':
                x,y,z=a[:,1:4].T
                y-=a[:,5]*.5
            else:x,y,z=a.T
            h=tri(H,x,z)
            if key=='deck':h=deck(x,z,h)
            metric(key,y-h)
            if key=='object':
                for c in np.unique(a[:,0]):metric(hex(int(c)),(y-h)[a[:,0]==c])
    a=data['base']
    print('footprint edges',len(a),'matched',int(np.isfinite(a[:,5]).sum()))
    a=a[np.isfinite(a[:,5])]
    ids,x,z,u,v,lo,fl=a.T
    gap=np.full(len(a),-np.inf)
    buried=np.full(len(a),-np.inf)
    for i in np.linspace(0,1,33):
        h=tri(H,x+(u-x)*i,z+(v-z)*i)
        gap=np.maximum(gap,lo-h);buried=np.maximum(buried,h-fl)
    for l,e,t in [('gap',gap,.05),('buried',buried,.5)]:
        print(l,len(np.unique(ids)),len(np.unique(ids[e>t])),int(sum(e>t)),round(e.max(),3))
        np.savetxt(out/(('post-' if args.verify else '')+l+'.csv'),np.column_stack([a[e>t],e[e>t]]),fmt='%.4f',delimiter=',',header='id,x,z,x2,z2,plinth,floor,error')
    x,z,u,v=data['road'].T
    n=np.ceil(np.hypot(u-x,v-z)/2.).astype(int).clip(1)
    j=np.repeat(np.arange(len(x)),n)
    f=(np.arange(len(j))-np.repeat(n.cumsum()-n,n))/n[j]
    X=x[j]+(u-x)[j]*f;Z=z[j]+(v-z)[j]*f
    h=tri(H,X,Z)
    metric('terrain vs V8 mixed DTM at road samples',h-sample8(X,Z))
    dh=deck(X,Z,h.copy())
    k=(j[:-2]==j[2:])
    metric('road second difference',np.diff(dh,2)[k])
    print('road step >0.4m / <=2m',int((abs(np.diff(dh)[j[:-1]==j[1:]])>.4).sum()))
    return X,Z
cache=out/('verify.npz' if args.verify else 'scan.npz')
if not cache.exists() or args.verify:
    data=load()
    np.savez(cache,grid=grid,**data)
    (out/'stats.json').write_text(json.dumps(stats))
else:
    data=dict(np.load(cache))
    grid=data.pop('grid')
    stats=json.loads((out/'stats.json').read_text())
print(dict(stats))
master=zipfile.ZipFile(args.gis/'DRUSKININKAI_MASTER_DATA.zip')
raw8=json.loads(master.read('DRUSKININKAI_MASTER_DATA/09_TERRAIN/game.json'))
fine=np.array(raw8['terrainFine'][4],float).reshape(1541,1541)*.1
coarse=np.array(raw8['heights'],float).reshape(483,483)*.5
if args.verify:
    # Only base triangles are replayed here. All props, bridge and paint use
    # runtime GDScript and are audited separately by SurfaceAudit.gd.
    H=np.load(out/'surface.npy')
    a=data['base']
    print('post footprint edges',len(a),'matched',int(np.isfinite(a[:,5]).sum()))
    a=a[np.isfinite(a[:,5])]
    ids,x,z,u,v,lo,fl=a.T
    gap=np.full(len(a),-np.inf)
    buried=np.full(len(a),-np.inf)
    for i in np.linspace(0,1,33):
        h=tri(H,x+(u-x)*i,z+(v-z)*i)
        gap=np.maximum(gap,lo-h);buried=np.maximum(buried,h-fl)
    for l,e,t in [('gap',gap,.05),('buried',buried,.5)]:
        print(l,len(np.unique(ids)),len(np.unique(ids[e>t])),int(sum(e>t)),round(e.max(),3))
        np.savetxt(out/('post-'+l+'.csv'),np.column_stack([a[e>t],e[e>t]]),fmt='%.4f',delimiter=',',header='id,x,z,x2,z2,plinth,floor,error')
    raise SystemExit(0)
X,Z=distribution(grid)


def calibrate():
    geo=zipfile.ZipFile(args.gis/'DRUSKININKAI_GIS_3D.zip')
    def reader(z,f):
        k=next(n for n in z.namelist() if n.endswith('/'+f))
        return csv.DictReader(io.TextIOWrapper(z.open(k),encoding='utf-8-sig'))
    arr=np.array([[(float(r['longitude'])-23.98)*65490,(54.015-float(r['latitude']))*111315,float(r['elevation_m_as_published'])-95]
                    for r in reader(geo,'terrain_control_points.csv')])
    print('GRPK control points',len(arr))
    x,z,y=arr.T
    metric('DTM input residual at control coordinates',tri(grid,x,z)-y,1.)
    profiles=np.array([[(float(r['longitude'])-23.98)*65490,(54.015-float(r['latitude']))*111315,float(r['estimated_ground_m'])-95]
                       for r in reader(master,'ROAD_ELEVATION_PROFILES.csv') if r['estimated_ground_m']])
    x,z,y=profiles.T
    metric('V9 vs estimated road profiles',tri(grid,x,z)-y,.5)
    return arr,profiles
controls,profiles=calibrate()
if not args.bake:raise SystemExit(0)

def pack(name,payload):
    packet=struct.pack('<I',len(payload))+gzip.compress(payload,compresslevel=7,mtime=0)
    (out/(name+'.dat')).write_bytes(packet)

def terrain():
    # Build a sparse weight raster. No global recomputation of off-road heights.
    import shapely
    D=np.ones(grid.shape,bool)
    D[np.rint(Z/16).astype(int)+offset,np.rint(X/16).astype(int)+offset]=False
    dist=ndi.distance_transform_edt(D)
    water=np.zeros_like(D)
    for f in json.loads(master.read('DRUSKININKAI_MASTER_DATA/21_WATER/water.geojson'))['features']:
        poly=shapely.geometry.shape(f['geometry'])
        x0,y0,x1,y1=poly.bounds
        u=np.arange(np.ceil((x0-23.98)*65490/16),np.floor((x1-23.98)*65490/16)+1,dtype=int)
        v=np.arange(np.ceil((54.015-y1)*111315/16),np.floor((54.015-y0)*111315/16)+1,dtype=int)
        if len(u)*len(v)==0:continue
        water[np.ix_(v+offset,u+offset)]|=shapely.contains_xy(poly,u[None,:]*16/65490+23.98,54.015-v[:,None]*16/111315)
    # Symmetric curvature test is zero on a planar slope. Cap total displacement and
    # preserve existing water vertices, the two legacy graded spots and station apron.
    weight=np.clip(1.-dist*.55,0,1)
    weight[water]=0
    np.save(out/'water.npy',water)
    z,x=np.ogrid[-offset:offset+1,-offset:offset+1]
    for u,v,r in [(3003,851,58),(853,500,78),(729,383,111),(-131,-80,22),(-5876,6460,28)]:
        weight[(16*x-u)**2+(16*z-v)**2<=r*r]=0.
    H=grid.copy()
    # Fit only the low frequency discrepancy at trustworthy controls and profiles.
    # Reject large outliers before fitting. Density normalization keeps junctions
    # with many observations from overwhelming a neighbouring approach.
    obs=np.vstack([profiles,controls])
    x,z,y=obs.T
    valid=abs(tri(grid,x,z)-y)<2.8
    print('outliers excluded',int((~valid).sum()))
    x,z,y=x[valid],z[valid],y[valid]
    I,J=np.floor(x/16).astype(int)+offset,np.floor(z/16).astype(int)+offset
    a,b=x/16+offset-I,z/16+offset-J
    slices=[(I,J,(1.-a-b).clip(0)),(I+1,J,np.minimum(a,1-b)),(I,J+1,np.minimum(1-a,b)),(I+1,J+1,(a+b-1).clip(0))]
    count=np.zeros_like(grid)
    for i,j,w in slices:np.add.at(count,(j,i),w)
    for _ in range(3):
        residual=ndi.gaussian_filter(H,.84)-H
        change=H-grid+weight*residual*np.clip((abs(residual)-.046)/.35,0,.22)
        err=(y-tri(grid+change,x,z)).clip(-.9,.9)
        fit=np.zeros_like(grid)
        for i,j,w in slices:np.add.at(fit,(j,i),w*err)
        H=grid+np.clip(change+.83*weight*fit/count.clip(.26),-.85,.85)
    # Resolve implausible *longitudinal* grade spikes, not every slope.
    # Only network segments with a >21% grade and their adjacent shoulder
    # participate. No graph cut at a tile border. Weights taper symmetrically
    # across shared junctions. Water samples and bespoke grades remain frozen.
    P=data['road']
    xa,za,xb,zb=P.T
    distance=np.hypot(xb-xa,zb-za)
    pieces=np.ceil(distance/8).astype(int).clip(1)
    j=np.repeat(np.arange(len(xa)),pieces)
    u=(np.arange(len(j))-np.repeat(pieces.cumsum()-pieces,pieces))/pieces[j]
    dx=(xb-xa)[j]/pieces[j];dz=(zb-za)[j]/pieces[j]
    x=xa[j]+u*(xb-xa)[j];z=za[j]+u*(zb-za)[j]
    l=np.hypot(dx,dz)
    high=(abs(tri(H,x+dx,z+dz)-tri(H,x,z))>.21*l)&(l>2)
    high_mask=np.zeros_like(weight)
    high_mask[np.rint((z[high]+dz[high]/2)/16).astype(int)+offset,np.rint((x[high]+dx[high]/2)/16).astype(int)+offset]=1
    zone=np.clip((4.-ndi.distance_transform_edt(high_mask==0))*.5,0,1)*np.minimum(1,weight*3)
    # A bridge crosses water at a separate grade. Its ramps are fitted later.
    for b in bridges:
        for i,k,m,n in runs(b['p']):
            t=np.linspace(0,1,int(np.hypot(i-m,k-n)/8)+2)
            for x1,z1 in zip((i+(m-i)*t)/16+offset,(k+(n-k)*t)/16+offset):
                zone[round(z1)-1:round(z1)+2,round(x1)-1:round(x1)+2]=0
    z,x=np.where(zone>0)
    z0,x0=z-offset,x-offset
    a=H.copy()
    # Diffuse only excessive bends. This operator is zero on a constant
    # gradient. No off-road low-pass filter is applied.
    for loop in range(4):
        y=H[z,x]
        bend=(H[z-1,x]+H[z+1,x]+H[z,x-1]+H[z,x+1])*.25-y
        step=np.sign(bend)*np.maximum(0.,abs(bend)-.12)
        H[z,x]=a[z,x]+np.clip(y-a[z,x]+step*.52*zone[z,x],-.64,.64)
    # Restrict excessive along-road gradients in the coarse model with
    # local projections. Do not remove constant moderate grades, rebuild
    # a hilltop or fit the off-road land globally. Keep water, control
    # zones, and approaches to known bridges out of this intervention.
    from scipy.sparse import coo_matrix
    # Focus only on 16m triangles traversed by roads. Guard adjacent gentle
    # sections as well, so moving a single shared corner cannot create a step.

    xa,za,xb,zb=data['road'].T
    length=np.hypot(xb-xa,zb-za)
    pieces=np.ceil(length/4).astype(int).clip(1)
    j=np.repeat(np.arange(len(xa)),pieces)
    w=(np.arange(len(j))-np.repeat(pieces.cumsum()-pieces,pieces)+.5)/pieces[j]
    u=(xa[j]+w*(xb-xa)[j])/16+offset
    v=(za[j]+w*(zb-za)[j])/16+offset
    i=u.astype(int);k=v.astype(int)
    lower=(u-i+v-k)>1
    # Derivative in the direction of travel of each traversed triangle.
    # No shortening or lowering of the original road footprint.
    x=((xb-xa)/length)[j]
    z=((zb-za)/length)[j]
    s=k*size+i
    C=np.stack([s+lower*(1+size),s+1,s+size],axis=1)
    D=np.stack([np.where(lower,x+z,-x-z),np.where(lower,-z,x),np.where(lower,-x,z)],axis=1)
    # Include neighbours only in the vicinity of an excessive slope.
    slope=(H.ravel()[C]*D).sum(1)/16
    region=np.zeros(H.shape,bool)
    region[k[abs(slope)>.18],i[abs(slope)>.18]]=True
    region=ndi.binary_dilation(region,iterations=2)
    choose=region[k,i]
    cells,ix=np.unique(C[choose],return_inverse=True)
    N=choose.sum()
    A=coo_matrix((D[choose].ravel(),(np.arange(N).repeat(3),ix.ravel())),shape=(N,len(cells))).tocsr()
    inv=1./np.asarray(abs(A).sum(axis=0)).ravel().clip(1)
    max_change=np.minimum(1,weight.ravel()[cells]*3)*1.5
    for b in bridges:
        for i,k,m,n in runs(b['p']):
            t=np.linspace(0,1,int(np.hypot(i-m,k-n)/8)+2)
            for x1,z1 in zip((i+(m-i)*t)/16+offset,(k+(n-k)*t)/16+offset):
                region[round(z1)-1:round(z1)+2,round(x1)-1:round(x1)+2]=False
    max_change*=region.ravel()[cells]
    start=H.ravel()[cells]
    h=start.copy()
    for _ in range(23):
        dy=A@h
        over=dy-np.clip(dy,-.177*16,.177*16)
        h=np.clip(h-.56*inv*(A.T@over),start-max_change,start+max_change)
    H.ravel()[cells]=h
    print("steep patch",len(h),int(np.sum(abs(h-start)>.005)),np.max(abs(h-start)))

    # Long cut on Čiurlionio: estimate the embankment from dry approaches
    # at chainages -90 and +90 m, keep a depression along the valley.
    ax,az=1169.,693.
    dx,dz=.811,.585
    u,v=np.meshgrid(np.arange(64,85),np.arange(34,53))
    s=(u*16-ax)*dx+(v*16-az)*dz
    r=abs((u*16-ax)*dz-(v*16-az)*dx)
    y=H[v+offset,u+offset]
    ends=tri(H,ax+dx*np.array([-90.,90.]),az+dz*np.array([-90.,90.]))
    approach=ends.mean()+s*(ends[1]-ends[0])/180.
    goal=approach-4.1*(1.-np.cos(np.pi*(s+90.)/90.))*.5
    def ease(t):
        t=t.clip(0.,1.)
        return t*t*(3.-2.*t)
    y+=ease((105.-abs(s))/38.)*ease((39.-r)/23.)*(goal-y)*(~water[v+offset,u+offset])
    H[v+offset,u+offset]=y
    # Parking apron and connecting drive, based on the existing survey
    # centreline elevations instead of the forest canopy along the edge.
    u,v=np.meshgrid(np.arange(-95,-74),np.arange(-124,-105))
    sx=u*16+1354.;sz=v*16+1789.25
    along=sx*.887-sz*.462;across=sx*.462+sz*.887
    apron=ease((along+73.)/42.)*ease((142.-along)/53.)*ease((across+155.)/56.)*ease((81.-across)/44.)
    y=H[v+offset,u+offset]
    goal=15.7-.048*across+.008*along
    H[v+offset,u+offset]=y+apron*np.clip(goal-y,-4.5,4.5)*(~water[v+offset,u+offset])
    print("Steep corridor nodes adjusted",int(np.sum(abs(H-a)>.005)),"approach estimates",ends)
    H=np.round(H,2)
    print('Adjusted 16m nodes',int(np.sum(abs(H-grid)>.005)),'locked water nodes',water.sum(),'max water delta',abs((H-grid)[water]).max())
    for name,points in [('control',controls),('road profile',profiles)]:
        x,z,y=points.T
        metric(name+' after',tri(H,x,z)-y,1 if name=='control' else .5)
    for i,chunk in enumerate(np.array_split((H*100).round().astype('<i2'),20)):
        pack('grade%02d'%i,chunk.tobytes())
    return H

def refine(H):
    for axis in (1,0):
        A=np.swapaxes(H,axis,0)
        B=np.empty((2*len(A)-1,A.shape[1]),np.float32)
        B[::2]=A
        B[1::2]=(A[:-1]+A[1:])*.5
        a,b=A[1:-2],A[2:-1]
        # Reduce cubic overshoot on steep banks with reliable end heights.
        cap=np.clip((1.6-abs(b-a))/.9,0,1)
        B[3:-3:2]+=cap*(np.clip((9*(a+b)-A[:-3]-A[3:])/16,np.minimum(a,b),np.maximum(a,b))-(a+b)*.5)
        H=np.swapaxes(B,axis,0)
    return H

def footings(H):
    # A building is a rigid body. Find the uphill support and deepest downhill
    # clearance on every wall, sampling the same diagonal used by Terrain.gd.
    a=data['base']
    a=a[np.isfinite(a[:,5])]
    ids,x,z,u,v,lo,fl=a.T
    maxh=np.full(len(a),-np.inf)
    minh=np.full(len(a),np.inf)
    for f in np.linspace(0,1,65):
        y=tri(H,x+(u-x)*f,z+(v-z)*f)
        minh=np.minimum(minh,y)
        maxh=np.maximum(maxh,y)
    moves={}
    flagged=defaultdict(list)
    for i,b in enumerate(ids):flagged[int(b)].append(i)
    for b,ii in flagged.items():
        high=max(maxh[ii]-fl[ii])
        low=min(minh[ii]-fl[ii])
        if high>.49:
            # On long uphill walls allow a daylight basement, but don't
            # turn a dubious cliff sample into a multi-storey plinth.
            limit=max(3.55,min(5.6,.072*max(np.ptp(x[ii]),np.ptp(z[ii]))+3.))
            moves[b]=round(min(5.,max(.0,high-.28),max(.0,limit+low)),3)
    # Exclude fitted landmarks from automatic rigid translation. Only adjust
    # surfaces linked by exact footprint keys, never spatial nearest neighbour.
    excluded={'2,1','7,2','-4,-5','-4,-6'}
    fixed={'1,1':[1,2],'2,0':[0],'-1,-1':[0,10],'-1,-3':[2],'-2,-1':[11,12],'-2,-2':[1,39],'1,0':[21,8],'0,0':[32],'-1,0':[1]}
    changes={}
    applied={}
    for k,(n,o,s,l) in index.items():
        if k in excluded:continue
        with (src/(n+'.bin')).open('rb') as f:
            f.seek(o);d=json.loads(gzip.decompress(f.read(s)))
        if not d['b']:continue
        for i in fixed.get(k,[]):
            if i<len(d['b']):moves.pop(d['b'][i][0],None)
        # Exact shared corners form a connected structural block. A
        # party wall must have a single vertical shift on both sides.
        anchors={}
        graph=defaultdict(set)
        for b,rings in d['b']:
            for ring in rings:
                for p in zip(ring[::2],ring[1::2]):
                    other=anchors.setdefault(p,b)
                    if other!=b:
                        graph[b].add(other)
                        graph[other].add(b)
        protected={d['b'][i][0] for i in fixed.get(k,[]) if i<len(d['b'])}
        done=set()
        for b in graph:
            if b in done:continue
            block={b}
            todo=[b]
            while todo:
                node=todo.pop()
                for other in graph[node]-block:
                    block.add(other)
                    todo.append(other)
            done.update(block)
            uplift=max(moves.get(i,0.) for i in block)
            if protected & block or any(i not in flagged for i in block):uplift=0.
            if uplift:
                lowest=min(min(minh[flagged[i]]-fl[flagged[i]]) for i in block)
                uplift=round(max(0.,min(uplift,4.2+lowest)),3)
            for i in block:moves[i]=uplift
        if not any(moves.get(b,0)>0 or (b in flagged and min(minh[flagged[b]]-lo[flagged[b]])<.04) for b,rings in d['b']):continue
        rec={"y":{},"m":{}}
        for j,m in enumerate(d['parts']):
            if m[1]!='ffffff':continue
            v=raw(m[6]).reshape(-1,3)
            keys=np.fromiter((moves.get(anchors.get((p[0],p[2])),0) for p in v),dtype=float)
            # Shift shared vertices only when all their owners agree. Plinth
            # bottoms can only extend down. Keep top and facade coincident.
            dy=keys.copy()
            # Preserve the whole plane of each gable or roof triangle, including
            # inserted ridge vertices not present in the footprint.
            groups=dy.reshape(-1,3)
            groups[:]=groups.max(axis=1,keepdims=True)
            if np.any(groups):
                missing=(keys==0)&(dy!=0)
                shared={(float(p[0]),float(p[2])):h for p,h in zip(v[missing],dy[missing])}
                if shared:
                    for idx in np.flatnonzero(dy==0):
                        h=shared.get((v[idx,0],v[idx,2]))
                        if h:dy[idx//3*3:idx//3*3+3]=h
            if not m[5]:
                for t in range(0,len(v)-5,3):
                    a,b,c=v[t:t+3]
                    if b[1]!=c[1] or a[1]-b[1]<.9:continue
                    owner=anchors.get((a[0],a[2]))
                    if owner not in flagged:continue
                    if (a[0],a[2])!=(c[0],c[2]):continue
                    if not np.allclose(v[t+3:t+6,1],[a[1],b[1],a[1]],atol=.002):continue
                    h=min(minh[flagged[owner]])-.18
                    for idx in [t+1,t+2,t+4]:dy[idx]=min(0.,h-v[idx,1])
            ids2=np.flatnonzero(dy)
            if not ids2.size:continue
            limits=np.where((np.diff(ids2)!=1)|(np.diff(dy[ids2])!=0))[0]+1
            r=[]
            for g in np.split(ids2,limits):
                r.extend([int(g[0]),int(g[-1])+1,round(float(dy[g[0]]),3)])
            rec['m'][str(j)]=r
            for i in np.flatnonzero(keys):
                b=anchors.get((v[i,0],v[i,2]))
                rec['y'][str(b)]=moves[b];applied[b]=moves[b]
        if rec['m']:changes[k]=rec
    print('rigid support corrections',len(applied),'tiles',len(changes))
    directory={}
    for n in range(6):
        with (out/('plinth%d.dat'%n)).open('wb') as f:
            for i,(k,v) in enumerate(changes.items()):
                if i%6!=n:continue
                payload=json.dumps(v,separators=(',',':')).encode()
                chunk=gzip.compress(payload,compresslevel=7,mtime=0)
                directory[k]=[n,f.tell(),len(chunk),len(payload)]
                f.write(chunk)
    (out/'footings.json').write_text(json.dumps(directory,separators=(',',':')))
    print('unresolved floor >50 cm',len({int(b) for b,h in zip(ids,maxh-fl) if h-applied.get(int(b),0)>.5 and b!=337028316}))
H=terrain()
H=refine(H)
def ramps(H):
    # On a river the ground DTM follows the bank down to the water. Use a
    # tangent from dry land for the *road* at each large approach. Edit the
    # narrow embankment only, never the main channel or any water control.
    changes=defaultdict(list)
    def ease(t):
        t=np.clip(t,0.,1.)
        return t*t*(3.-2.*t)
    before=H.copy()
    # At GRPK 214809 the coarse DEM climbs a berm by 12.8 m inside a 2.78 m
    # warehouse/garage block. Four independent adjacent GRPK medians agree
    # within 0.21 m. Constrain the downhill cut to this site, preserve
    # the outer hillside and avoid applying it to any other building.
    import shapely
    edges=data['base'][data['base'][:,0]==782135076]
    observed=controls[(controls[:,0]>980)&(controls[:,0]<1230)&(controls[:,1]>250)&(controls[:,1]<410)]
    if len(edges)>2 and len(observed)>=4 and np.ptp(observed[:,2])<.3:
        line=shapely.LineString(np.vstack([edges[:,1:3],edges[-1,3:5]]))
        u,v=np.meshgrid(np.arange(120,165),np.arange(20,54))
        dist=shapely.distance(line,shapely.points(u*8,v*8))
        y=H[v+2*offset,u+2*offset]
        target=np.median(observed[:,2])
        y+=(target-y)*ease((58.-dist)/48.)
        H[v+2*offset,u+2*offset]=y
        print('GRPK 214809 control range',observed[:,2].min(),observed[:,2].max())
    for b in bridges:
        if b['length']<55:continue
        for sign in [1,-1]:
            a,q=np.array(b['p']).reshape(-1,2)[::sign][:2]
            vec=(q-a)/np.linalg.norm(q-a)
            probe=a-vec*48
            end=tri(H,*a)
            road=tri(H,*probe)
            if road-end<4.:continue
            u,v=np.meshgrid(np.arange(-10,11),np.arange(-10,11))
            u+=round(a[0]/8);v+=round(a[1]/8)
            x=u*8-a[0];z=v*8-a[1]
            L=x*vec[0]+z*vec[1]
            W=np.abs(x*vec[1]-z*vec[0])
            p=H[v+2*offset,u+2*offset]
            blend=ease((L+60.)/25.)*ease((22.-L)/14.)*ease((26.-W)/16.)
            p=p+np.maximum(0,road-.071*(L+48)-p)*blend
            H[v+2*offset,u+2*offset]=p
            print('ramp',b['id'],sign,round(end.item(),2),round(tri(H,*a).item(),2))
    # The riverside path crosses below bridge 134193397. Keep the land at
    # the path unchanged. Raise only the upper approach, tapering to zero
    # before the path. Engineering clearance estimate, not a measured level.
    u,v=np.meshgrid(np.arange(-46,-37),np.arange(-132,-122))
    x,z=u*8+320,v*8+1020.5
    L=.969*x-.247*z
    W=abs(.247*x+.969*z)
    H[v+2*offset,u+2*offset]+=1.62*ease((L+40.)/34.)*ease((9.-x)/9.)*ease((16.-W)/9.)
    H[::2,::2][np.load(out/'water.npy')]=before[::2,::2][np.load(out/'water.npy')]
    for j,i in zip(*np.where(abs(H-before)>.0001)):
        x,z=int(i)-2*offset,int(j)-2*offset
        for m in set([x//48,(x-1)//48]):
            for n in set([z//48,(z-1)//48]):
                changes[f'{m},{n}'].extend([x-48*m+49*(z-48*n),round(float(H[j,i]*100),4)])
    (out/'ramps.json').write_text(json.dumps(changes,separators=(',',':')))
    print('ramp cells',len(changes))
ramps(H)
footings(H)
np.save(out/'surface.npy',H)
