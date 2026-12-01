// m59: file-texture pipeline. Tiles live in assets/tex/ (see assets/tex/manifest.json).
// If a tile file is missing or fails to load, materials keep their flat fallback colors.
// Surfaces get world-scale planar UVs so texel density is consistent across object sizes.
(function(){
  // tile: world meters per repeat (DESIGN CHOICE). ro/me: roughness/metalness (all matte except the tank's painted steel).
  // tint: material color when the map is loaded (palette fit). rvFix: forced vertical repeat for keepUV (curved) meshes.
  var MANIFEST={
    wood:    {file:'assets/tex/wood_planks.jpg', tile:0.55, fb:'#b98a52'},
    darkwood:{file:'assets/tex/dark_wood.jpg',   tile:0.55, fb:'#6a4a2c'},
    roof:    {file:'assets/tex/roof_tiles.jpg',  tile:0.75, fb:'#c9753f'},
    brick:   {file:'assets/tex/plaster_wall.jpg',tile:1.10, fb:'#e3cfa8'},
    stone:   {file:'assets/tex/stone.jpg',       tile:0.90, fb:'#b9a07a', tint:'#c8b294'},
    dirt:    {file:'assets/tex/dirt.jpg',        tile:1.60, fb:'#a98a58'},
    grass:   {file:'assets/tex/grass.jpg',       tile:1.80, fb:'#6f9438', tint:'#93896b'},
    burlap:  {file:'assets/tex/burlap.jpg',      tile:0.30, fb:'#d8c69c'},
    metal:   {file:'assets/tex/corrugated.jpg',  tile:0.70, fb:'#202629', ro:0.55, me:0.30, rvFix:1},
    straw:   {file:'assets/tex/straw.jpg',       tile:0.45, fb:'#e6bd48'}
  };
  // exact material color -> [texture key, keep original UVs (curved mesh: cylinder/sphere)]
  var COLORMAP={
    '#b98a52':['wood'],'#a87a44':['wood'],'#caa06a':['wood'],'#8a5f30':['wood'],
    '#a8743c':['wood'],'#c9904f':['wood'],'#7a4e26':['wood'],'#b9824a':['wood'],'#9d6a3c':['wood'],
    '#4a2e1c':['darkwood'],'#8a5a30':['darkwood'],'#8a5a2c':['darkwood'],'#6a4426':['darkwood'],'#5a3a1c':['darkwood'],
    '#6f93b8':['darkwood',1],'#9bb6d0':['darkwood',1],
    '#e9d7b6':['roof'],'#b5543a':['roof'],'#c4694a':['roof'],'#a4482f':['roof'],
    '#e3cfa8':['brick'],'#d9b98a':['brick'],'#ead9b8':['brick'],'#cfae7a':['brick'],'#e8c9a0':['brick'],'#d7bf98':['brick'],'#e5c79a':['brick'],
    '#b9a07a':['stone'],'#a8906a':['stone'],
    '#a98a58':['dirt'],'#9e8050':['dirt'],'#5a3b27':['dirt'],'#6e4830':['dirt'],'#4b3022':['dirt'],
    '#6f9438':['grass'],
    '#d8c69c':['burlap',1],
    '#202629':['metal',1],'#151a1c':['metal',1],'#30383a':['metal',1],
    '#e6bd48':['straw'],'#c99b2e':['straw'],'#d9ab3e':['straw'],'#b8892a':['straw']
  };
  var loader=new THREE.TextureLoader(), READY={}, WAIT={};
  function reg(key,m,ru,rv){ var w={m:m,ru:ru,rv:rv}; (WAIT[key]=WAIT[key]||[]).push(w); applyTex(key,w); }
  function applyTex(key,w){ var t0=READY[key]; if(!t0) return; var t=t0; if(w.ru){ t=t0.clone(); t.repeat.set(w.ru,w.rv); t.needsUpdate=true; } w.m.map=t; w.m.color.set(MANIFEST[key].tint||'#ffffff'); w.m.needsUpdate=true; }
  Object.keys(MANIFEST).forEach(function(key){
    loader.load(MANIFEST[key].file,
      function(t){ t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; READY[key]=t; (WAIT[key]||[]).forEach(function(w){ applyTex(key,w); }); },
      undefined,
      function(){ /* tile missing: keep flat fallback colors */ });
  });
  var SHARED={};
  function mat(key,fb){
    if(SHARED[key]) return SHARED[key];
    var e=MANIFEST[key]; var m=new THREE.MeshStandardMaterial({color:fb||e.fb,roughness:(e.ro!==undefined?e.ro:0.9),metalness:(e.me||0)});
    m.userData.tex=key; SHARED[key]=m; reg(key,m); return m;
  }
  var V=new THREE.Vector3(), NM=new THREE.Matrix3();
  // Rebuild UVs from world-space position + dominant normal so one tile = `tile` meters everywhere.
  // keepUV: curved mesh (cylinder/sphere) - leave its wrap UVs alone, just estimate a repeat.
  function retex(o,key,keepUV){
    var tile=MANIFEST[key].tile, g=o.geometry;
    o.updateWorldMatrix(true,false);
    var P=g.attributes.position, N=g.attributes.normal; if(!P||!N) return null;
    NM.getNormalMatrix(o.matrixWorld);
    var minx=1e9,miny=1e9,minz=1e9,maxx=-1e9,maxy=-1e9,maxz=-1e9;
    var wp=new Float32Array(P.count*3), wn=new Float32Array(P.count*3);
    for(var i=0;i<P.count;i++){
      V.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld); wp[i*3]=V.x; wp[i*3+1]=V.y; wp[i*3+2]=V.z;
      if(V.x<minx)minx=V.x; if(V.x>maxx)maxx=V.x; if(V.y<miny)miny=V.y; if(V.y>maxy)maxy=V.y; if(V.z<minz)minz=V.z; if(V.z>maxz)maxz=V.z;
      V.fromBufferAttribute(N,i).applyMatrix3(NM).normalize(); wn[i*3]=V.x; wn[i*3+1]=V.y; wn[i*3+2]=V.z;
    }
    if(keepUV){
      var dx=maxx-minx, dy=maxy-miny, dz=maxz-minz;
      return {ru:Math.max(1,Math.round(Math.PI*Math.max(dx,dz)/tile)), rv:(MANIFEST[key].rvFix||Math.max(1,Math.round(Math.max(dy,0.2)/tile)))};
    }
    var uv=new Float32Array(P.count*2);
    for(var j=0;j<P.count;j++){
      var nx=Math.abs(wn[j*3]), ny=Math.abs(wn[j*3+1]), nz=Math.abs(wn[j*3+2]), u, v;
      if(ny>=nx&&ny>=nz){ u=wp[j*3]; v=wp[j*3+2]; }
      else if(nx>=nz){ u=wp[j*3+2]; v=wp[j*3+1]; }
      else { u=wp[j*3]; v=wp[j*3+1]; }
      uv[j*2]=u/tile; uv[j*2+1]=v/tile;
    }
    var g2=g.clone(); g2.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); o.geometry=g2;
    return null;
  }
  function apply(root){
    if(!root) return;
    root.updateMatrixWorld(true);
    root.traverse(function(o){
      if(!o.isMesh||Array.isArray(o.material)) return;
      var m=o.material; if(!m||!m.color||m.visible===false) return;
      var key=m.userData.tex, keep=0;
      if(!key){ var c=COLORMAP['#'+m.color.getHexString()]; if(!c) return; key=c[0]; keep=c[1]||0; }
      var r=retex(o,key,keep);
      if(r){ var nm=mat(key).clone(); nm.userData.tex=key; reg(key,nm,r.ru,r.rv); o.material=nm; }
      else o.material=mat(key);
    });
  }
  window.BLS_TEX3D={mat:mat,apply:apply,MANIFEST:MANIFEST};
})();
