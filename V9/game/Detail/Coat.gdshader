shader_type spatial;
render_mode unshaded,blend_add,depth_draw_never,cull_disabled;
uniform float gain=1.;
varying vec3 world;
void vertex(){world=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec3 n=normalize(mat3(INV_VIEW_MATRIX)*NORMAL)*(FRONT_FACING?1.:-1.);
 vec3 v=normalize(CAMERA_POSITION_WORLD-world);
 vec3 r=reflect(-v,n);
 float a=atan(r.x,r.z);
 float f=.19+.78*pow(1.-abs(dot(v,n)),3.);
 // A second elongated clear-coat highlight above the skyline.
 float h=.13+.028*sin(14.*a)+.022*sin(28.*a)+.025*sin(71.*a);
 float soft=smoothstep(h,h+.05,r.y);
 float line=exp(-abs(r.y-h-.085)*13.)*soft;
 float strip=step(.24,fract(a*2.7))*exp(-abs(r.y+.04)*15.);
 vec3 c=vec3(.39,.66,.97)*(.23*soft+.88*line)+vec3(1.,.865,.59)*strip*.48;
 ALBEDO=c*f*gain;
 ALPHA=1.;
}
