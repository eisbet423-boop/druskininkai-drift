shader_type spatial;
uniform float left_light=0.;
uniform float right_light=0.;
varying float side;
void vertex(){side=VERTEX.x;}
void fragment(){
 ALBEDO=vec3(.88,.22,.023);
 ROUGHNESS=.22;
 METALLIC=.28;
 EMISSION=vec3(1.,.303,.009)*(side>0.?left_light:right_light);
}
