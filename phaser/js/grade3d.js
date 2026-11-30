// 3D-only (stage 5): one shared shader patch for every Lambert material. Adds (1) ambient-occlusion style darkening toward the street and where objects meet the roof,
// (2) cool shadows / warm lights split-tone, (3) a soft sky rim on silhouettes, (4) a moving glass glint on dark blue window colours. It does not raise brightness on purpose.
(function(){
  var seen=new WeakSet(), on=true, uni={uOn:{value:1}};
  function patch(m){
    m.onBeforeCompile=function(sh){
      sh.uniforms.gOn=uni.uOn;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 gWP;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n gWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\n gWP=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 gWP;\nuniform float gOn;').replace('#include <output_fragment>',
'vec3 gcol=outgoingLight;\n'+
'float gl=dot(gcol,vec3(.299,.587,.114));\n'+
'float canyon=mix(0.74,1.0,smoothstep(-14.0,-6.0,gWP.y));\n'+
'float foot=mix(0.84,1.0,smoothstep(0.0,0.45,gWP.y-step(-1.0,gWP.y)*0.0));\n'+
'float ao=(gWP.y<-1.5)?canyon:foot;\n'+
'vec3 tint=mix(vec3(0.84,0.9,1.12),vec3(1.07,1.03,0.93),smoothstep(0.22,0.8,gl));\n'+
'gcol*=tint*ao;\n'+
'float rim=pow(1.0-clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0),3.0);\n'+
'gcol+=rim*vec3(0.45,0.62,0.9)*0.12*smoothstep(0.1,0.5,gl);\n'+
'if(diffuseColor.b>diffuseColor.r*1.25&&diffuseColor.b<0.45&&diffuseColor.g<0.4){ float gs=smoothstep(0.55,1.0,sin(gWP.x*0.9+gWP.y*0.55+gWP.z*0.3)); gcol+=vec3(0.55,0.72,0.9)*(gs*0.28+rim*0.25); }\n'+
'outgoingLight=mix(outgoingLight,gcol,gOn);\n#include <output_fragment>');
    };
    m.customProgramCacheKey=function(){ return 'grade1'; }; m.needsUpdate=true;
  }
  function sweep(){ var sc=window.BLS_SCENE; if(!sc) return; sc.traverse(function(o){ var ms=o.material; if(!ms) return; (Array.isArray(ms)?ms:[ms]).forEach(function(m){ if(m&&m.isMeshLambertMaterial&&!seen.has(m)){ seen.add(m); patch(m); } }); }); }
  window.BLS_GRADE={sweep:sweep,set:function(v){ uni.uOn.value=v?1:0; }};
  setInterval(sweep,1200); setTimeout(sweep,300);
})();
