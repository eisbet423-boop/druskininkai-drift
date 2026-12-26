"""Make a deterministic contact test through the undirected road polylines, not a navigation service."""
import heapq,math,json,gzip
from pathlib import Path
from collections import defaultdict
def tour(root):
    roads=defaultdict(dict)
    for k,(n,o,s,_) in json.load(open(root/'index.json')).items():
        with (root/(n+'.bin')).open("rb") as f:
            f.seek(o);cell=json.loads(gzip.decompress(f.read(s)))
        for r in cell['r']:
            v=list(zip(r[1][::2],r[1][1::2]))
            for a,b in zip(v,v[1:]):
                if a!=b:roads[a][b]=roads[b][a]=math.dist(a,b)
    # The export overlaps cells by 24 m. Stitch clipped segments in this
    # diagnostic graph only, where an existing endpoint lies on another line.
    from shapely import LineString,Point,STRtree
    pairs=[(p,q) for p in roads for q in roads[p] if p<q]
    lines=[LineString(pair) for pair in pairs]
    ix=STRtree(lines)
    ends=[p for p in roads if len(roads[p])<3]
    import shapely
    a,b=ix.query(shapely.points(ends),predicate='dwithin',distance=.76)
    for j,k in zip(a,b):
        p=ends[j]
        if p in pairs[k]:continue
        for t in pairs[k]:
            roads[p][t]=roads[t][p]=math.dist(p,t)
    def search(x):
        todo=[(0,x)]
        pred={x:None}
        dist={x:0}
        while todo:
            d,u=heapq.heappop(todo)
            if d!=dist[u]:continue
            for v,w in roads[u].items():
                if d+w<dist.get(v,math.inf):
                    pred[v]=u
                    dist[v]=d+w
                    heapq.heappush(todo,(d+w,v))
        return pred
    component=search((898,-1356.5))
    def near(p):return min(component,key=lambda a:math.dist(a,p))
    stops=[(3014,837),(2987,859),(870,509),(840,456),(-135.5,-48.5),(-12.5,6.5),(-309,-136),(-464,-216),(-457,-996),(898,-1356.5),(1068.5,-1253),(-1084,-2048),(-1429,-1937),(-1376.5,-1826.5),(-1292.5,-1866),(-1344.5,-1760.5),(-1247.5,-1800.5),(-1344.5,-1760.5),(-1560,-1812.5)]
    path=[near(stops[0])]
    for p in stops[1:]:
        goal=near(p)
        print(p,goal,round(math.dist(goal,p),1))
        pred=search(path[-1])
        seq=[]
        while goal!=path[-1]:
            seq.append(goal);goal=pred[goal]
        path.extend(reversed(seq))
    return path
if __name__=="__main__":
    points=tour(Path("game/GIS"))
    print(len(points),round(sum(math.dist(u,v) for u,v in zip(points,points[1:]))))
    Path("game/Tests/grade_path.json").write_text(json.dumps(points,separators=(',',':'))+"\n")
