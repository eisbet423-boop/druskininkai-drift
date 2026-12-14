import * as T from 'three'
import { quality } from './mapConfig'
import { nightWindows } from './buildings'
import { facadeNight } from './facadeV3'
import { World } from './world'
const themes = [
  [0x326cba, 0xe7f0f9, 0xfff6dc, 0xcbe5ff, 0xd1ae8d, 2.1, 1.9],
  [0x618fc5, 0xffd5a5, 0xffcc88, 0xe3ecff, 0xffc7a6, 2.6, 1.65],
  [0x08122c, 0x354269, 0xadc7ff, 0x829dd6, 0x7384a4, 1.05, 0.95],
]
export class Stage {
  renderer = new T.WebGLRenderer({
    antialias:
      !matchMedia('(pointer:coarse)').matches &&
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) >
        4,
    powerPreference: 'high-performance',
  })
  scene = new T.Scene()
  camera = new T.PerspectiveCamera(61, 1, 0.08, 850)
  sun = new T.DirectionalLight()
  hemi = new T.HemisphereLight()
  world = new World(this.scene)
  uniforms = {
    top: { value: new T.Color() },
    horizon: { value: new T.Color() },
    sunDir: { value: new T.Vector3() },
    night: { value: 0 },
    fastSky: { value: 0 },
  }
  sky = new T.Mesh(
    new T.SphereGeometry(780, 32, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: this.uniforms,
      vertexShader:
        'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir;uniform vec3 top,horizon,sunDir;uniform float night,fastSky;
 float randomCell(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
 }
 float field(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(randomCell(a),randomCell(a+vec2(1.,0.)),b.x),
 mix(randomCell(a+vec2(0.,1.)),randomCell(a+vec2(1.,1.)),b.x),b.y);
 }
 float clouds(vec2 p){
 float value=0.;
 for(int i=0;i<5;i++){
 if(fastSky>.5 && i>=3)break;
 value+=field(p)*exp2(-float(i+1));
 p=mat2(1.7,-1.23,1.23,1.7)*p+vec2(4.5,8.2);
 }
 return value;
 }
 void main(){
 vec3 d=normalize(dir);float l=max(dot(d,normalize(sunDir)),0.);
 vec3 sky=mix(horizon,top,pow(clamp(d.y*2.15,0.,1.),.42));
 if(d.y>.018){
 vec2 uv=1.48*d.xz/(d.y+.084);
 float noise=clouds(uv);
 float mask=smoothstep(.445,.616,noise)*smoothstep(.018,.19,d.y);
 vec3 cloud=mix(horizon*vec3(.66,.715,.8),horizon*1.18,smoothstep(.47,.67,noise+d.y*.28));
 sky=mix(sky,cloud,mask*(1.-.7*night));
 }
 sky+=vec3(1.,.72,.39)*(pow(l,12.)*.34+pow(l,250.)*.57+smoothstep(.9994,.9996,l))*(1.-night);
 gl_FragColor=vec4(sky,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    }),
  )
  constructor() {
    this.scene.add(this.sky, this.sun, this.sun.target, this.hemi)
    const sh = this.sun.shadow
    Object.assign(sh.camera, {
      left: -36,
      right: 36,
      top: 36,
      bottom: -36,
      near: 1,
      far: 180,
    })
    sh.camera.updateProjectionMatrix()
    sh.bias = -0.0003
    sh.normalBias = 0.045
    this.renderer.toneMapping = T.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.13
    this.renderer.shadowMap.type = T.PCFShadowMap
    document.body.prepend(this.renderer.domElement)
  }
  pixelRatio = 1
  adaptiveFloor = 0.55
  configure(q: number, mode: number) {
    const r = this.renderer,
      qt = quality[q]
    this.pixelRatio = Math.min(window.devicePixelRatio, qt.dpr)
    r.setPixelRatio(this.pixelRatio)
    r.setSize(innerWidth, innerHeight)
    this.camera.aspect = innerWidth / innerHeight
    this.camera.updateProjectionMatrix()
    const [sky, horizon, color, fill, bounce, sunlight, ambient] = themes[mode]
    const sun = this.sun
    sun.color.setHex(color)
    sun.intensity = sunlight
    this.hemi.color.setHex(fill)
    this.hemi.groundColor.setHex(bounce)
    this.hemi.intensity = ambient
    this.uniforms.top.value.setHex(sky)
    this.uniforms.horizon.value.setHex(horizon)
    this.uniforms.night.value = +(mode === 2)
    this.uniforms.fastSky.value = +(q === 0)
    facadeNight.value = nightWindows.value =
      mode === 2 ? 1 : mode === 1 ? 0.26 : 0
    this.uniforms.sunDir.value.set(-50, mode === 1 ? 32 : 75, -32).normalize()
    this.scene.fog = new T.Fog(horizon, qt.radius * 0.36, qt.radius * 1.1)
    sun.castShadow = r.shadowMap.enabled = qt.shadow > 0
    if (qt.shadow && sun.shadow.mapSize.x !== qt.shadow) {
      sun.shadow.mapSize.set(qt.shadow, qt.shadow)
      sun.shadow.map?.dispose()
      sun.shadow.map = null
    }
  }
  adapt(frameMs: number, q: number) {
    const limit = Math.min(window.devicePixelRatio, quality[q].dpr)
    const next =
      frameMs > 45
        ? Math.max(this.adaptiveFloor, this.pixelRatio - 0.12)
        : frameMs < 24
          ? Math.min(limit, this.pixelRatio + 0.05)
          : this.pixelRatio
    if (Math.abs(next - this.pixelRatio) > 0.035) {
      this.pixelRatio = next
      this.renderer.setPixelRatio(next)
      this.renderer.setSize(innerWidth, innerHeight)
    }
  }
  draw(x: number, y: number, z: number) {
    this.sky.position.copy(this.camera.position)
    this.sun.target.position.set(x, y, z)
    this.sun.position
      .copy(this.uniforms.sunDir.value)
      .multiplyScalar(90)
      .add(this.sun.target.position)
    this.renderer.render(this.scene, this.camera)
  }
}
