import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {canvas,texture} from './surface'
import {height,clamp} from './map'
import {delta,type Drive} from './drive'

export function fade(color:string){
 const c=canvas(128),g=c.createRadialGradient(64,64,1,64,64,64)
 g.addColorStop(0,color);g.addColorStop(.58,color);g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(0,0,128,128);return texture(c)
}
const metal=(color:number,shininess=36)=>new T.MeshPhongMaterial({color,specular:0x5d6068,shininess})
const paint=metal(0xff4926,68),trim=metal(0x151820),glass=metal(0x172736,95),alloy=metal(0xd0cdc6),tire=new T.MeshLambertMaterial({color:0x101117})
const led=new T.MeshBasicMaterial({color:0xff1622}),white=new T.MeshBasicMaterial({color:0xfffce4})
const plate=canvas(256,58)
plate.fillStyle='#fffbec';plate.fillRect(0,0,256,58);plate.fillStyle='#204383';plate.fillRect(0,0,28,58);plate.font='bold 17px sans-serif';plate.fillStyle='white';plate.fillText('LT',4,51)
plate.fillStyle='#101620';plate.font='900 51px monospace';plate.fillText('DRF  001',32,47,218)
export class Car{
 root=new T.Group()
 shell=new T.Group()
 hood=new T.Group()
 wheels:T.Group[]=[]
 beams:T.SpotLight[]=[]
 look=0;pitch=0;follow=0;mode=0
 constructor(public scene:T.Scene,public cam:T.PerspectiveCamera){
 const root=this.root,shell=this.shell
 scene.add(root);root.add(shell,this.hood)
 const mesh=(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,parent:T.Object3D=shell)=>{
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o
 }
 const box=(m:T.Material,x:number,y:number,z:number,w:number,h:number,l:number,r=.012,parent:T.Object3D=shell)=>mesh(r?new RoundedBoxGeometry(w,h,l,2,r):new T.BoxGeometry(w,h,l),m,x,y,z,parent)
 // Cross sections follow the wheel arches and swept rear pillars.
 function loft(m:T.Material,rings:number[][]){
 const v:number[]=[],idx:number[]=[]
 rings.forEach(([z,bottom,top,w,roof],i)=>{
 const ring=[[-w,bottom],[w,bottom],[w,top-.12],[roof,top],[-roof,top],[-w,top-.12]]
 for(const [x,y] of ring)v.push(x,y,z)
 for(let k=0;k<6&&i;k++){const a=i*6+k,b=i*6+(k+1)%6;idx.push(a-6,b-6,a,b-6,b,a)}
 })
 for(let i=1,n=rings.length*6-6;i<5;i++)idx.push(0,i+1,i,n,n+i,n+i+1)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();mesh(g,m,0,0,0)
 }
 loft(paint,[[-2.2,.26,.88,.9,.81],[-2.06,.21,.97,1,.91],[-1.35,.2,1.02,1.03,.94],[-.65,.21,.99,.96,.91],[.78,.21,.92,.95,.9],[1.35,.2,.91,1,.89],[2.12,.24,.68,.94,.85],[2.24,.25,.58,.84,.78]])
 loft(glass,[[-1.42,.95,1.04,.87,.8],[-.63,.93,1.42,.79,.69],[-.38,.93,1.47,.78,.7],[.32,.9,1.45,.78,.68],[1.16,.83,.97,.86,.81]])
 box(paint,0,1.446,-.13,1.42,.066,1.01,.07)
 box(trim,0,.225,-2.14,1.93,.155,.25,.04)
 box(trim,0,.696,-2.185,1.85,.237,.079,.04)
 box(led,0,.71,-2.23,1.72,.026,.015,.005)
 box(paint,0,.9,-2.08,1.84,.086,.26,.03)
 box(trim,0,.444,-2.192,.735,.224,.029,.03)
 box(new T.MeshBasicMaterial({map:texture(plate)}),0,.45,-2.215,.65,.153,.022,0).rotation.y=Math.PI
 box(trim,0,1.166,-2.03,2.1,.062,.27,.021).rotation.x=.1
 box(led,0,1.125,-2.14,.42,.022,.035)
 for(const s of [-1,1]){
 box(paint,s*.79,1.18,-.99,.125,.095,.99,.035).rotation.x=-.48
 box(paint,s*.782,1.15,.72,.084,.093,.99).rotation.x=.54
 box(trim,s*.78,1.19,-.24,.05,.454,.073)
 box(trim,s*.68,1.028,-2,.052,.25,.12)
 box(trim,s*1.04,1.16,-2.03,.045,.18,.38)
 box(paint,s*1.02,1.02,.64,.27,.13,.21,.055)
 box(trim,s*.969,.18,0,.12,.128,2.24)
 box(trim,s*.905,.29,-2.18,.2,.09,.16)
 box(white,s*.65,.604,2.166,.47,.075,.069)
 for(let k=0;k<2;k++){
 const x=s*(.555+k*.215)
 mesh(new T.CylinderGeometry(.098,.098,.045,24),trim,x,.71,-2.24).rotation.x=Math.PI/2
 mesh(new T.TorusGeometry(.067,.017,6,24),led,x,.71,-2.27)
 mesh(new T.CylinderGeometry(.064,.064,.21,16),alloy,s*(.62+k*.145),.228,-2.196).rotation.x=Math.PI/2
 mesh(new T.CircleGeometry(.051,16),tire,s*(.62+k*.145),.228,-2.306).rotation.y=Math.PI
 }
 for(const z of [-1.34,1.34]){
 const wheel=new T.Group();wheel.position.set(s*.934,.365,z);shell.add(wheel);this.wheels.push(wheel)
 mesh(new T.CylinderGeometry(.37,.37,.31,28),tire,0,0,0,wheel).rotation.z=Math.PI/2
 mesh(new T.CylinderGeometry(.285,.285,.323,24),trim,0,0,0,wheel).rotation.z=Math.PI/2
 mesh(new T.TorusGeometry(.265,.022,6,24),alloy,s*.164,0,0,wheel).rotation.y=Math.PI/2
 for(let k=0;k<5;k++)box(alloy,s*.167,0,0,.023,.51,.035,0,wheel).rotation.x=k*Math.PI/5
 box(paint,s*.999,.814,z,.15,.167,.94,.068)
 }
 const light=new T.SpotLight(0xfff4db,0,57,.48,.8,1.35)
 light.position.set(s*.69,.75,2.27);light.target.position.set(s*2,-1.2,19);root.add(light,light.target);this.beams.push(light)
 }
 box(paint,0,.86,1.59,1.88,.12,1.24,.08,this.hood).rotation.x=.15
 const shadow=mesh(new T.PlaneGeometry(3.55,6.65),new T.MeshBasicMaterial({map:fade('#000'),transparent:true,opacity:.73,depthWrite:false}),0,.043,0,root)
 shadow.rotation.x=-Math.PI/2;shadow.castShadow=false
 }
 update(d:Drive,dt:number,night:boolean,snap=false){
 const {x,z,a,speed:v}=d,y=height(x,z),sn=Math.sin(a),cs=Math.cos(a)
 const slope=(height(x+sn,z+cs)-height(x-sn,z-cs))*.5
 const bank=(height(x+cs,z-sn)-height(x-cs,z+sn))*.5
 this.root.position.set(x,y+.01,z);this.root.rotation.set(-slope,a,bank,'YXZ')
 this.shell.rotation.z=clamp(d.slip*.08,-.05,.05)
 this.shell.visible=this.mode===0;this.hood.visible=this.mode===2
 for(const w of this.wheels){if(w.position.z>0)w.rotation.y=d.steer;w.rotation.order='YXZ';w.rotation.x+=d.forward*dt/.37}
 for(const light of this.beams)light.intensity=night?195:0
 led.color.setHex(d.hand||d.braking?0xff7570:0xff1525)
 const target=a+d.slip*clamp(d.forward*.05,0,.54)
 this.follow=snap?target:this.follow+delta(target,this.follow)*(1-Math.exp(-dt*6.2))
 const cam=this.cam,portrait=cam.aspect<.86
 if(!this.mode){
 const r=6.9+Math.min(1.7,v*.038)+(portrait?1.9:0),u=x-Math.sin(this.follow)*r,w=z-Math.cos(this.follow)*r
 cam.position.set(u,Math.max(height(u,w)+1.4,y+3.03-r*slope+Math.min(.6,v*.015)),w)
 cam.lookAt(x+sn*3,y+.74+3*slope,z+cs*3)
 }else{
 const eye=this.mode===1,offset=eye?.06:.85
 cam.position.set(x+sn*offset,y+(eye?1.6:1.14)+offset*slope,z+cs*offset)
 const dir=a+(eye?this.look:0)
 cam.lookAt(cam.position.x+Math.sin(dir),cam.position.y+slope+(eye?Math.tan(this.pitch):-.065),cam.position.z+Math.cos(dir))
 }
 const fov=(this.mode?74:portrait?63:54)+Math.min(12,v*.31)
 if(Math.abs(cam.fov-fov)>.02){cam.fov=fov;cam.updateProjectionMatrix()}
 }
}
