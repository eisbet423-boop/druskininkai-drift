shader_type spatial;
varying vec3 wp;
void vertex(){wp=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec2 p=vec2(dot(wp.xz,vec2(.747,.937)),wp.y);
 vec2 grid=p*vec2(2.94,10.);
 grid.x+=mod(floor(grid.y),2.)*.5;
 vec2 v=abs(fract(grid)-.5);
 float brick=step(.24,COLOR.r-COLOR.b);
 float mortar=smoothstep(.435,.49,max(v.x,v.y)) * brick;
 float grain=fract(sin(dot(floor(p*87.),vec2(70.01,17.4)))*2281.);
 float ao=smoothstep(.0,.075,min(UV.y,1.-UV.y));
 ALBEDO=mix(COLOR.rgb,vec3(.59,.53,.44),.35*mortar)*(.80+.15*grain)*(.72+.28*ao);
 ROUGHNESS=.86+.11*mortar;
 NORMAL=normalize(NORMAL+vec3(dFdx(mortar),dFdy(mortar),0.)*.2);
}
