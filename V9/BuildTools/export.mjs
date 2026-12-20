// Run from the extracted V8.2 source folder using Node 22+.
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
fs.mkdirSync('cache',{recursive:true})
const patch={
 'world.ts':s=>s.replace('function build(', 'export function build(').replace('near ? [768, 1280, 1792][q] : 384','window.res'),
 'instancing.ts':s=>s.replace('buckets.forEach','group.userData.buckets=buckets; buckets.forEach').replace('m.instanceMatrix.needsUpdate','m.userData.kind=id; m.instanceMatrix.needsUpdate'),
 'surface.ts':s=>s.replace('void source','ground.userData.loading=source')
}
const server=await createServer({configFile:false,optimizeDeps:{include:['three','three/addons/utils/BufferGeometryUtils.js','@dimforge/rapier3d-compat']},plugins:[{name:'map-export',enforce:'pre',transform(s,id){if(id.includes('/src/environment/'))return patch[id.split('/').pop()]?.(s)}}],server:{hmr:false,watch:null,host:'127.0.0.1',port:5378}})
await server.listen()
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/chromium',args:['--disable-dev-shm-usage','--no-sandbox']})
try{
const p=await browser.newPage()
p.on('pageerror',console.error)
fs.writeFileSync('extract.html','<!doctype html><meta charset="utf-8">')
await p.goto(server.resolvedUrls.local[0]+'extract.html')
const save=(k,v)=>fs.writeFileSync('cache/'+k+'.gz',gzipSync(v,{level:2}))
const main=await p.evaluate(async()=>{
const {loadZone}=await import('/src/zoneLoader/index.ts'), z=await loadZone()
const {build}=await import('/src/environment/world.ts')
const {VehicleRig,createParkedShell,vehicles}=await import('/src/vehicles/vehicleRig.ts')
const {initSignals,signals}=await import('/src/signals.ts')
initSignals(z)
const {RoadGraph}=await import('/src/vehicles/traffic.ts')
const graph=new RoadGraph(z), idx=new Map(graph.edges.map((e,i)=>[e,i]))
const edges=graph.edges.map(e=>[e.a.x,e.a.z,e.b.x,e.b.z,e.offset,e.speed,e.b.out.map(o=>idx.get(o)),signals.indexOf(e.b.control),!!e.b.stop])
const names=z.places.map(([name,lat,lon,t],i)=>{
 const xy=z.point(lat,lon),l=z.nearest(...xy),r=i>=22&&isFinite(l.dist)?l:z.nearest(...xy,true)
 return [name,r.x,r.z,r.angle,t,lat,lon,...xy]
})
let textures={}, shapes={}
function image(m){
 const im=m.map?.image
 if(im?.data||!im||!im.width)return ''
 let key=m.map.uuid
 if(!(key in textures)){
 let c=im
 if(!im.toDataURL){c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0)}
 textures[key]=c.toDataURL('image/webp',.89).split(',')[1]
 }
 return key
}
function buf(a){
 if(!a)return ''
 let u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),s=''
 for(let i=0;i<u.length;i+=32000)s+=String.fromCharCode(...u.subarray(i,i+32000))
 return btoa(s)
}
function obj(m,local=false){
 let g=m.geometry
 if(g.index)g=g.toNonIndexed()
 if(!local)g=g.clone().applyMatrix4(m.matrixWorld)
 const a=g.attributes,mat=m.material
 if(!a.position.count)return
 if(!a.normal)g.computeVertexNormals()
 return [m.name||mat.name||'',mat.color?.getHexString()||'ffffff',mat.metalness||0,mat.roughness??.83,mat.opacity??1, image(mat), ...['position','normal','uv','color'].map(k=>buf(a[k]?.array)),mat.name]
}
window.car=i=>{
 const rig=new VehicleRig({model:i})
 let w=rig.wheelRig[0]
 const data=[rig.wheelRig.map(w=>[...w.hub.position.toArray(),w.side]),...[rig.exterior,rig.bonnet,w.spinGroup].map(o=>o.children.map(m=>obj(m,true))),[obj(w.caliper,true)]]
 return JSON.stringify(data)
}
const parked=createParkedShell()
shapes[14]=obj(parked.paint,true);shapes[15]=obj(parked.details,true)
window.assets=()=>JSON.stringify({textures,shapes})
window.tile=async key=>{
 const [i,j]=key.split(',').map(Number), t=z.tiles[key]
 const urban=Math.hypot(i+.5,j+.5)<5||names.some(a=>Math.floor(a[1]/384)==i&&Math.floor(a[2]/384)==j)
 const near=urban||t[1].length>0||t[0].length>0||t[7].some(a=>a[0].startsWith('v4'))
 window.res=urban?1792:t[1].length>6?896:t[0].length?512:192
 const {group,dispose,lamps}=build(z,i,j,urban?2:0,near)
 group.updateMatrixWorld(true)
 const ground=group.children[0]
 await ground.userData.loading
 const canvas=ground.material.map.image
 const items=group.userData.buckets
 const parts=[]
 group.traverse(m=>{
  if(m.isInstancedMesh){let k=m.userData.kind;if(k!=null&&!shapes[k])shapes[k]=obj(m,true);return}
  if(m.isMesh&&m!==ground)parts.push(obj(m))
 })
 const h=[]
 for(let a=0;a<=24;a++)for(let b=0;b<=24;b++)h.push(Math.round(100*z.height(i*384+b*16,j*384+a*16)))
 const result={h,items,parts,lamps:lamps.map(v=>v.toArray()),b:t[1].map(b=>[b[9],b[7]]),r:t[0].filter(r=>r[0]>=0).map(r=>[r[2],r[3],z.width(r),r[1],r[0]]),water:t[3],lots:t[4],park:z.bays(t).filter(b=>b.paint).map(b=>[b.x,z.height(b.x,b.z),b.z,b.a,b.paint]),im:canvas.toDataURL('image/webp',urban?.88:.67).split(',')[1]}
 dispose();canvas.width=1
 return JSON.stringify(result)
}
return JSON.stringify({keys:Object.keys(z.tiles).sort((a,b)=>Math.hypot(...a.split(','))-Math.hypot(...b.split(','))),names,vehicles,edges,signals,bridges:z.bridges})
})
save('main',main)
const {keys,names,edges}=JSON.parse(main)
console.log(keys.length,names.length,edges.length)
for(let i=0;i<4;i++)save('car'+i,await p.evaluate(i=>window.car(i),i))
for(let i=0;i<keys.length;i++){
 const k=keys[i]
 save(k,await p.evaluate(k=>window.tile(k),k))
 if(i%100===0||i===5){console.log(i,k,new Date());save('assets',await p.evaluate(()=>window.assets()))}
}
save('assets',await p.evaluate(()=>window.assets()))
}finally{await browser.close();await server.close()}

