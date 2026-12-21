shader_type spatial;
render_mode cull_disabled;
uniform sampler2D diffuse : source_color,filter_linear_mipmap_anisotropic,repeat_disable;
uniform sampler2D asphalt : filter_linear_mipmap,repeat_enable;
uniform sampler2D grass : filter_linear_mipmap,repeat_enable;
uniform sampler2D paving : filter_linear_mipmap,repeat_enable;
uniform float wet;
uniform float snow;
uniform bool fine;
uniform bool aidas=false;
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
 if(aidas) {
  vec2 rel=p-vec2(-131.5,-80.5);
  vec2 u=vec2(.894427,.447214),v=vec2(-.447214,.894427);
  vec2 lot=vec2(dot(rel,u),dot(rel,v));
  vec2 r=p-vec2(-135.5,-48.5);
  float fade=1.-smoothstep(80.,160.,distance(CAMERA_POSITION_WORLD,world));
  if(abs(lot.x)<13.4 && lot.y>0. && lot.y<12.5) {
   vec2 st=lot*vec2(4.5,8.5);
   st.x+=mod(floor(st.y),2.)*.5;
   vec2 seam=abs(fract(st)-.5);
   float joint=.19*smoothstep(.435,.49,max(seam.x,seam.y));
   float shade=smoothstep(.0,1.3,lot.y);
   c=vec3(.39,.391,.38)*(1.-joint)*(.44+.56*shade);
   float line=abs(mod(lot.x-1.6+1.38,2.76)-1.38);
   float aa=min(.16,fwidth(lot.x));
   if(lot.y>3.9 && lot.y<9.3)c=mix(c,vec3(.89),.75*(1.-smoothstep(.028,.057+aa,line)));
   if(abs(lot.x-.47)<1.36 && lot.y>9.45)c=mix(c,vec3(.90),.8*smoothstep(.45,.55,fract(lot.y*.85)));
   lake=0.;turf=0.;
  }
  float along=dot(r,vec2(.897,.441));
  float across=dot(r,along<0.?vec2(-.45433,.89084):vec2(-.42132,.90691));
  if(abs(along)<48. && abs(across)<3.86) {
   float tread=smoothstep(.10,.55,abs(abs(across)-1.9));
   float grit=texture(asphalt,p*.06).r;
   vec3 base=vec3(.347,.36,.38)*(.84+.26*grit+.08*tread);
   float paint=smoothstep(.48,.74,max(c.r,c.g));
   c=mix(c,mix(base,c,paint),fade*(1.-smoothstep(39.,48.,abs(along))));
   lake=0.;turf=0.;
  }
 }
 float pools=smoothstep(.255,.50,texture(asphalt,p*.035).r+.17*grain);
 float gloss=max(wet*(.31+.69*pools)*(1.-turf),lake*(1.-sidewalk));
 vec2 w=p*.6;
 float ripple=sin(w.x+TIME*.9+sin(w.y*1.9))*sin(w.y*1.8-TIME);
 ALBEDO=mix(c*d*.555*(1.0-.28*gloss),vec3(.76,.80,.85),snow*(.38+.48*turf)*(1.-lake));
 ROUGHNESS=clamp(.86-gloss*.73-lake*.10+(grain-.3)*.26,.12,1.);
 SPECULAR=.27+.32*gloss;
 NORMAL=normalize(NORMAL+vec3(dFdx(grain),dFdy(grain),0.)*.09+vec3(ripple,0.,0.)*lake*.06+vec3(ripple,ripple*.45,0.)*wet*pools*.019);
}
