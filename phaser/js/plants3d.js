// 3D-only (stage 4): faceted, lumpy foliage + forked trunks replace the ChatGPT-pack tree/bush/cypress builders (BLS_GPT). Same names, same sizes (tree ~2.3 high, cypress ~3.4, bush ~0.65).
(function(){
  if(!window.BLS_GPT||!window.THREE) return;
  var MC={}; function M(c){ return MC[c]||(MC[c]=new THREE.MeshLambertMaterial({color:c})); }
  var s0=777; function R(){ s0=(s0*16807)%2147483647; return (s0-1)/2147483646; }
  var LUMP=[]; function lump(i){ if(LUMP[i]) return LUMP[i]; var g=new THREE.IcosahedronGeometry(1,1), p=g.attributes.position, r=[]; for(var k=0;k<p.count;k++){ var x=p.getX(k),y=p.getY(k),z=p.getZ(k), key=((x*73.1+y*37.7+z*91.3+i*13.7)*12.9898); var n=Math.sin(key)*43758.5453; n=n-Math.floor(n); var f=0.88+n*0.26; p.setXYZ(k,x*f,y*f*0.92,z*f); } g.computeVertexNormals(); return (LUMP[i]=g); }
  function L(g,c,x,y,z,rx,ry,rz,v){ var m=new THREE.Mesh(lump(v||0),M(c)); m.scale.set(rx,ry,rz); m.position.set(x,y,z); m.rotation.y=(v||0)*1.7; g.add(m); return m; }
  var CG=null; function cylG(){ return CG||(CG=new THREE.CylinderGeometry(1,1,1,7)); }
  function C(g,c,x,y,z,rt,rb,h){ var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,7),M(c)); m.position.set(x,y,z); g.add(m); return m; }
  function branch(g,c,x0,y0,z0,x1,y1,z1,r0,r1){ var dx=x1-x0,dy=y1-y0,dz=z1-z0,len=Math.sqrt(dx*dx+dy*dy+dz*dz); var m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,len,6),M(c)); m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); m.lookAt(new THREE.Vector3(x1,y1,z1)); m.rotateX(Math.PI/2); g.add(m); return m; }
  var LFG=null; function leafG(){ if(LFG) return LFG; var g=new THREE.BufferGeometry(); // 4-tri folded leaf, tip at +x, base at -x
    var v=[-1,0,0, 0.1,0.05,-0.55, 0,0.14,0, -1,0,0, 0,0.14,0, 0.1,0.05,0.55, 1,0,0, 0,0.14,0, 0.1,0.05,-0.55, 1,0,0, 0.1,0.05,0.55, 0,0.14,0]; g.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); g.computeVertexNormals(); return (LFG=g); }
  var LM={}; function LMat(c){ return LM[c]||(LM[c]=new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide})); }
  function leaf(g,c,x,y,z,len,yaw,tilt){ var m=new THREE.Mesh(leafG(),LMat(c)); m.scale.set(len,len,len*0.55); m.position.set(x,y,z); m.rotation.order='YZX'; m.rotation.y=yaw; m.rotation.z=tilt; g.add(m); return m; }
  BLS_GPT.tree=function(){ var g=new THREE.Group(); s0=4242;
    C(g,'#6b4630',0,0.55,0,0.1,0.17,1.0); L(g,'#7d5636',0,0.12,0,0.24,0.12,0.24,1); for(var r=0;r<4;r++){ var a=r*1.57+0.4; branch(g,'#7d5636',Math.cos(a)*0.28,0.04,Math.sin(a)*0.28,Math.cos(a)*0.1,0.3,Math.sin(a)*0.1,0.05,0.09); }
    branch(g,'#6b4630',0,0.9,0,-0.38,1.4,0.1,0.09,0.05); branch(g,'#6b4630',0,0.9,0,0.4,1.38,-0.05,0.09,0.05); branch(g,'#6b4630',0,0.95,0,0.05,1.55,0.34,0.08,0.04);
    L(g,'#2f6a34',0,1.22,0,0.78,0.5,0.74,0); L(g,'#2f6a34',-0.5,1.3,0.12,0.5,0.4,0.48,1); L(g,'#357439',0.5,1.3,-0.1,0.5,0.4,0.46,2);
    L(g,'#3f8a3f',-0.34,1.62,0.1,0.52,0.42,0.5,1); L(g,'#44903f',0.36,1.65,-0.04,0.5,0.4,0.48,2); L(g,'#4a9a44',0.04,1.78,0.28,0.46,0.38,0.44,0);
    L(g,'#58ad4b',0,2.0,-0.02,0.5,0.38,0.48,1); L(g,'#6cc05a',-0.12,2.2,0.08,0.3,0.22,0.3,2);
    for(var i=0;i<12;i++){ var a2=i/12*6.283+R()*0.4, rr=0.7+R()*0.2, yy=1.35+R()*0.7; L(g,i%3?'#4a9a44':'#62b552',Math.cos(a2)*rr*0.8,yy,Math.sin(a2)*rr*0.75,0.17,0.12,0.17,i%3); }
    for(var q=0;q<46;q++){ var a3=R()*6.283, r3=0.82+R()*0.22, y3=1.1+R()*1.15; leaf(g,q%3?(q%2?'#79cc60':'#5db04c'):'#3d8a3c',Math.cos(a3)*r3*0.9,y3,Math.sin(a3)*r3*0.85,0.34+R()*0.16,-a3,0.7-R()*1.2); }
    g.name='leafy_tree'; g.userData.type='tree'; return g; };
  BLS_GPT.bush=function(){ var g=new THREE.Group(); s0=99;
    L(g,'#2d6a34',0,0.27,0,0.44,0.3,0.4,0); L(g,'#357439',-0.27,0.3,0.04,0.3,0.26,0.3,1); L(g,'#3a7e3b',0.27,0.3,-0.03,0.3,0.26,0.3,2); L(g,'#4a9644',0.02,0.5,0.02,0.3,0.24,0.28,1); L(g,'#5eaf50',-0.1,0.66,0.0,0.18,0.14,0.18,2);
    for(var i=0;i<26;i++){ var a=i/26*6.283+R()*0.3; leaf(g,i%3?(i%2?'#6cc05a':'#4aa043'):'#2f7a36',Math.cos(a)*(0.3+R()*0.12),0.2+R()*0.45,Math.sin(a)*(0.3+R()*0.12),0.3+R()*0.12,-a,0.5-R()*1.0); }
    for(var f=0;f<4;f++){ var af=f*1.6+0.5; L(g,f%2?'#ffb3c7':'#fff2a8',Math.cos(af)*0.38,0.42+f*0.05,Math.sin(af)*0.34,0.05,0.05,0.05,0); }
    g.name='rooftop_bush'; g.userData.type='bush'; return g; };
  BLS_GPT.cypress=function(){ var g=new THREE.Group(); s0=31;
    C(g,'#5e4430',0,0.3,0,0.07,0.11,0.6); var cols=['#1f4a30','#25573a','#2c6440','#235238','#316e46'];
    for(var i=0;i<11;i++){ var t=i/10, rad=0.5*(1-t*0.9), c=new THREE.Mesh(new THREE.ConeGeometry(rad,0.62,8),M(cols[i%5])); c.position.set((R()-0.5)*0.05,0.78+i*0.24,(R()-0.5)*0.05); c.rotation.y=i*0.7; g.add(c); }
    for(var j=0;j<10;j++){ var t2=j/10, a=j*2.4, r2=0.36*(1-t2*0.8); L(g,j%2?'#2f6a42':'#26573a',Math.cos(a)*r2,0.9+t2*1.7,Math.sin(a)*r2,0.2*(1-t2*0.6),0.2,0.2*(1-t2*0.6),j%3); }
    var tip=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.4,6),M('#3b7a4c')); tip.position.set(0,3.28,0); g.add(tip);
    g.name='cypress_tree'; g.userData.type='cypress'; return g; };
  var tank0=BLS_GPT.tank; BLS_GPT.tank=function(){ var g=new THREE.Group(), t=tank0(); t.position.y=0.62; g.add(t);
    function B(w,h,d,c,x,y,z){ var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c)); m.position.set(x,y,z); g.add(m); return m; }
    [[-0.38,-0.38],[0.38,-0.38],[-0.38,0.38],[0.38,0.38]].forEach(function(o){ B(0.07,0.68,0.07,'#5d6b78',o[0],0.34,o[1]); B(0.16,0.04,0.16,'#3a444e',o[0],0.02,o[1]); });
    B(0.76,0.04,0.04,'#8996a3',0,0.2,-0.38); B(0.76,0.04,0.04,'#8996a3',0,0.2,0.38); B(0.04,0.04,0.76,'#8996a3',-0.38,0.2,0); B(0.04,0.04,0.76,'#8996a3',0.38,0.2,0);
    B(0.9,0.03,0.04,'#8996a3',0,0.4,-0.38); B(0.9,0.03,0.04,'#8996a3',0,0.4,0.38); B(1.0,0.06,1.0,'#4a5662',0,0.66,0);
    for(var r=0;r<7;r++) B(0.34,0.03,0.03,'#c0c6cc',-0.62,0.1+r*0.1,0.2); B(0.04,0.78,0.04,'#c0c6cc',-0.62,0.4,0.04); B(0.04,0.78,0.04,'#c0c6cc',-0.62,0.4,0.36);
    var pp=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,0.55,8),M('#3d6fa0')); pp.position.set(0.47,0.3,0.1); g.add(pp); var el=new THREE.Mesh(new THREE.SphereGeometry(0.06,8,6),M('#3d6fa0')); el.position.set(0.47,0.02,0.1); g.add(el);
    B(0.1,0.7,0.03,'#cfe6f2',0,1.95,0.54); B(0.06,0.4,0.04,'#3aa6e8',0,1.8,0.545);
    g.name='rooftop_water_tank'; g.userData.type='water_tank'; return g; };
})();
