shader_type spatial;
// Reflected skyline and weathered insulated glass. Each pane has a slightly different normal.
uniform bool cheap=false;
varying vec3 wp;
varying vec3 eye;
float hash(vec2 p){return fract(sin(dot(mod(p,100.0),vec2(77.03,29.3)))*4531.35);}
float noise(vec2 p){
 vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
}
void vertex(){
 wp=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
 eye=CAMERA_POSITION_WORLD-wp;
}
void fragment(){
 vec3 n=normalize(mat3(INV_VIEW_MATRIX)*NORMAL);
 vec3 dir=reflect(-normalize(eye),n);
 float t=atan(dir.x,dir.z)*6.0+COLOR.r*.045;
 float h=dir.y+.011*sin(UV.y*6.28)+.023*COLOR.b;
 float canopy=cheap?.089:.075*noise(vec2(t*4.,1.))+.165*noise(vec2(t,0.))-.016;
 float trees=smoothstep(canopy-.011,canopy,h);
 vec3 sky=mix(vec3(.48,.52,.56),vec3(.095,.21,.38),smoothstep(.0,.55,h));
 if(!cheap)sky+=.23*smoothstep(.33,.9,noise(vec2(t*1.5,h*22.)));
 vec3 dark=mix(vec3(.105,.142,.159),vec3(.194,.229,.24),cheap?.5:noise(vec2(t*16.,h*90.)));
 vec3 reflected=mix(dark,sky,trees);
 float blind=smoothstep(.72,.76,UV.y)*.13;
 vec2 grid=fract(wp.xy*vec2(.34,2.4));
 reflected+=vec3(.105,.084,.049)*(blind+.20*smoothstep(.9,1.,grid.y));
 float rim=smoothstep(.0,.065,min(min(UV.x,1.-UV.x),min(UV.y,1.-UV.y)));
 ALBEDO=(reflected*(.59+.34*COLOR.r)*(.65+.35*rim)+vec3(.018,.028,.05)) * mix(.65,1.,smoothstep(-2.,4.,wp.y));
 METALLIC=.21;
 ROUGHNESS=.155;
 SPECULAR=.27;
}
