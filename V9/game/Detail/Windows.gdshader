shader_type spatial;
uniform sampler2D atlas : source_color,filter_linear_mipmap,repeat_disable;
void fragment() {
 float id=min(3.,floor(COLOR.r*4.));
 vec2 uv=vec2((clamp(UV.x,.01,.99)+id)*.25,clamp(UV.y,.01,.99));
 vec4 panel=texture(atlas,uv);
 float glass=panel.a;
 vec3 horizon=mix(vec3(.05,.075,.09),vec3(.39,.54,.64),smoothstep(.2,.82,1.-UV.y));
 vec3 n=normalize(mat3(INV_VIEW_MATRIX)*NORMAL);
 vec3 ray=reflect(-normalize(VIEW),NORMAL);
 float sheen=pow(max(0.,1.-abs(dot(NORMAL,VIEW))),3.);
 float branch=.6+.4*smoothstep(-.1,.1,(mat3(INV_VIEW_MATRIX)*ray).y+.09*sin(n.x*14.+UV.x*3.));
 ALBEDO=mix(panel.rgb*(.6+.4*COLOR.g),horizon*(.4+COLOR.b*.54)*branch,glass);
 METALLIC=glass*.39; ROUGHNESS=mix(.51,.146,glass);
 SPECULAR=.26+sheen*.41;
}
