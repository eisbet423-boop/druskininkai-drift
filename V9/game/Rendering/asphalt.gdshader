shader_type spatial;
render_mode cull_disabled;
uniform sampler2D diffuse : source_color,filter_linear_mipmap_anisotropic,repeat_disable;
uniform sampler2D asphalt : filter_linear_mipmap,repeat_enable;
uniform sampler2D grass : filter_linear_mipmap,repeat_enable;
uniform sampler2D paving : filter_linear_mipmap,repeat_enable;
uniform float wet;
uniform float snow;
uniform bool fine;
varying vec3 world;
void vertex(){ world=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz; }
void fragment(){
 vec3 c=texture(diffuse,UV).rgb;
 vec2 p=world.xz;
 float turf=step(c.r*1.14,c.g)*step(c.b*1.18,c.g);
 float lake=step(c.r*1.38,c.b)*step(c.g*1.02,c.b);
 float sidewalk=step(c.b*1.065,c.r)*(1.0-turf);
 float grain=texture(asphalt,p*.19).g;
 float d=clamp(.65+grain*1.38,.68,1.22);
 if(fine){
  d=mix(d,.61+texture(grass,p*.22).g,turf);
  d=mix(d,.57+texture(paving,p*.32).r,sidewalk);
 }
 float gloss=max(wet*(1.-turf),lake);
 vec2 w=p*.6;
 float ripple=sin(w.x+TIME*.9+sin(w.y*1.9))*sin(w.y*1.8-TIME);
 ALBEDO=mix(c*d*.72*(1.0-.28*gloss),vec3(.76,.80,.85),snow*(.38+.48*turf)*(1.-lake));
 ROUGHNESS=clamp(.86-gloss*.57-lake*.10+(grain-.3)*.26,.12,1.);
 SPECULAR=.27+.32*gloss;
 NORMAL=normalize(NORMAL+vec3(dFdx(grain),dFdy(grain),0.)*.09+vec3(ripple,0.,0.)*lake*.06);
}
