// Bird Life Simulator, stylized 3D scene (Three.js, MIT). Everything is built in code: no GLB, no images, no photo art.
// World axes: X = sim y (lateral), Y = sim z (height), Z = sim x (depth, larger = closer to the camera). 1 unit ~ 1 m of the game yard.
// Replaces BLS.Scene (same API the UI uses). The game logic (BLS.Sim) and the HTML UI are unchanged.
(function(){
  'use strict';
  var Sim=BLS.Sim, L=BLS.LAYOUT, C=BLS.CFG, Gen=BLS.Gen;
  // m50: in farm mode the WHOLE fenced yard is the birds' floor (the small L-shape stays in shared sim.js for 2D).
  // Fenced yard = world x -4.5..20.5, z -2.5..15.5 -> sim x -2.5..15.5, y -4.5..20.5 (0.5 margin kept). The loft block stays off-limits.
  if(window.BLS_FARM){ var YW={x0:-2.0,x1:15.0,y0:-4.0,y1:20.0};
    L.walkable=function(x,y){ return x>YW.x0&&x<YW.x1&&y>YW.y0&&y<YW.y1&&!(x<2.9&&y>0.7&&y<5.9); };
    L.randSpot=function(){ var best=null,bd=-1; for(var i=0;i<24;i++){ var x=YW.x0+0.3+Math.random()*(YW.x1-YW.x0-0.6), y=YW.y0+0.3+Math.random()*(YW.y1-YW.y0-0.6); if(!L.walkable(x,y)) continue; var md=9; var bs=Sim.G?Sim.G.birds:[]; for(var j=0;j<bs.length;j++){ if(bs[j].z>0.05) continue; var d=Math.hypot(bs[j].x-x,bs[j].y-y); if(d<md) md=d; } if(md>bd){ bd=md; best={x:x,y:y,z:0}; } if(bd>1.6) break; } return best||{x:5,y:5,z:0}; };
    // m51: the loft is movable in farm mode; nest and roof-perch spots follow its offset (shared sim.js untouched).
    var _np=L.nestPos; L.nestPos=function(i){ var p=_np(i); var G=Sim.G, m=G&&G.mv&&G.mv.loft; if(m){ p.x+=m[0]-2.2; p.y+=m[1]-3.325; } return p; };
    var _rp=L.roofPerch; L.roofPerch=function(){ var p=_rp(); var G=Sim.G, m=G&&G.mv&&G.mv.loft; if(m&&p.z===L.roofZ){ p.x+=m[0]-2.2; p.y+=m[1]-3.325; } return p; }; }
  var renderer, scene, camera, world, dyn, sun, hemi, moon, ray=new THREE.Raycaster(), V=new THREE.Vector3(), V2=new THREE.Vector3();
  var W=window.innerWidth, H=window.innerHeight, stats={draw:0,tris:0};
  var follow=false, sel=-1, home=null, rainOn=false;
  var cam={x:0,y:0,z:1,tx:null,ty:null,tz:null};            // z = zoom factor (UI uses cam.z*=1.25)
  var CS={tx:4.8,ty:0.5,tz:5.6,yaw:0,pitch:0.84,dist:22,gx:4.8,gz:6.2,gyaw:0,gpitch:0.84,gz_:1};
  var FOV=40, SPAN=11.5;
  var mats={}, geos={};
  var rnd=(function(){ var s=1234567; return function(){ s=(s*16807)%2147483647; return s/2147483647; }; })();

  // ---------- helpers
  function mat(col,o){ var k=col+(o?JSON.stringify(o):''); if(mats[k]) return mats[k]; var p={color:col}; if(o) for(var q in o) p[q]=o[q]; var m=new THREE.MeshLambertMaterial(p); mats[k]=m; return m; }
  function geo(n,f){ return geos[n]||(geos[n]=f()); }
  var GB=function(){ return geo('box',function(){ return new THREE.BoxGeometry(1,1,1); }); };
  var LOWSPH=false;
  var GS=function(r){ if(LOWSPH){ r=r||0; return r>0.12?geo('sphB',function(){ return new THREE.SphereGeometry(1,18,13); }):r>0.04?geo('sphM',function(){ return new THREE.SphereGeometry(1,12,9); }):geo('sphS',function(){ return new THREE.SphereGeometry(1,8,6); }); } return geo('sph',function(){ return new THREE.SphereGeometry(1,14,10); }); };
  // tapered feather leaf along +x (0..1), width profile with a rounded tip, slight arch; scaled by (len,thick,width)
  var FTHG=null; function FTH(){ if(FTHG) return FTHG; var g=new THREE.BoxGeometry(1,1,1,7,1,1), P=g.attributes.position; for(var i=0;i<P.count;i++){ var t=P.getX(i)+0.5, w=Math.sqrt(Math.max(0,1-Math.pow(t,2.4)))*(0.5+0.5*Math.min(1,t*6)); P.setXYZ(i,t,P.getY(i)+0.10*Math.sin(Math.PI*t)*0.5,P.getZ(i)*w); } g.computeVertexNormals(); FTHG=g; return g; }
  var GC=function(){ return geo('cyl',function(){ return new THREE.CylinderGeometry(1,1,1,14); }); };
  var GK=function(){ return geo('cone',function(){ return new THREE.ConeGeometry(1,1,10); }); };
  function put(m,x,y,z,par,cast,recv){ m.position.set(x,y,z); m.castShadow=cast!==false; m.receiveShadow=recv!==false; (par||world).add(m); return m; }
  function box(w,h,d,col,x,y,z,par,cast){ var m=new THREE.Mesh(GB(),typeof col==='object'?col:mat(col)); m.scale.set(w,h,d); return put(m,x,y,z,par,cast); }
  function sph(rx,ry,rz,col,x,y,z,par,cast){ var m=new THREE.Mesh(GS(Math.max(rx,ry,rz)),typeof col==='object'?col:mat(col)); m.scale.set(rx,ry,rz); return put(m,x,y,z,par,cast); }
  function cyl(r,h,col,x,y,z,par,cast){ var m=new THREE.Mesh(GC(),typeof col==='object'?col:mat(col)); m.scale.set(r,h,r); return put(m,x,y,z,par,cast); }
  function cone(r,h,col,x,y,z,par,cast){ var m=new THREE.Mesh(GK(),typeof col==='object'?col:mat(col)); m.scale.set(r,h,r); return put(m,x,y,z,par,cast); }
  var FTHLG=null; function FTHL(){ if(FTHLG) return FTHLG; var g=new THREE.BoxGeometry(1,1,1,3,1,1), P=g.attributes.position; for(var i=0;i<P.count;i++){ var t=P.getX(i)+0.5, w=Math.sqrt(Math.max(0,1-Math.pow(t,2.4)))*(0.5+0.5*Math.min(1,t*6)); P.setXYZ(i,t,P.getY(i),P.getZ(i)*w); } g.computeVertexNormals(); return (FTHLG=g); }
  function fthL(len,wid,col,x,y,z,par,yaw,rz,cast){ var m=new THREE.Mesh(FTHL(),typeof col==='object'?col:mat(col)); m.scale.set(len,0.012,wid); m.rotation.set(0,yaw||0,rz||0); return put(m,x,y,z,par,cast); }
  function fth(len,wid,col,x,y,z,par,yaw,rz,cast){ var m=new THREE.Mesh(FTH(),typeof col==='object'?col:mat(col)); m.scale.set(len,0.012,wid); m.rotation.set(0,yaw||0,rz||0); return put(m,x,y,z,par,cast); }
  function ctex(w,h,draw,rx,ry){ var c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; if(rx) t.repeat.set(rx,ry); t.anisotropy=2; t.encoding=THREE.sRGBEncoding; return t; }
  function hash(n){ var x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); }

  // ---------- textures (generated once)
  function texPave(){ return ctex(128,128,function(c,w,h){ c.fillStyle='#dcbc8c'; c.fillRect(0,0,w,h); for(var i=0;i<2;i++) for(var j=0;j<2;j++){ var v=hash(i*3+j)*0.08; c.fillStyle='rgba('+(v>0.04?'255,240,210':'90,60,30')+','+(0.05+v)+')'; c.fillRect(i*64,j*64,64,64); } c.strokeStyle='rgba(110,80,45,0.55)'; c.lineWidth=3; c.strokeRect(1.5,1.5,w-3,h-3); c.beginPath(); c.moveTo(64,0); c.lineTo(64,h); c.moveTo(0,64); c.lineTo(w,64); c.stroke(); }); }
  function texBrick(){ return ctex(128,64,function(c,w,h){ c.fillStyle='#c97a4a'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(235,205,170,0.8)'; c.lineWidth=2; for(var r=0;r<4;r++){ var y=r*16; c.beginPath(); c.moveTo(0,y); c.lineTo(w,y); c.stroke(); var off=r%2?0:32; for(var x=off;x<w;x+=64){ c.beginPath(); c.moveTo(x,y); c.lineTo(x,y+16); c.stroke(); } } for(var i=0;i<30;i++){ c.fillStyle='rgba(120,60,30,'+(0.05+hash(i)*0.1)+')'; c.fillRect(hash(i*2)*w,hash(i*3)*h,10,6); } }); }
  function texRoof(){ return ctex(64,64,function(c,w,h){ c.fillStyle='#cf6a3c'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(110,45,20,0.6)'; c.lineWidth=2; for(var x=0;x<w;x+=16){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,h); c.stroke(); } c.fillStyle='rgba(255,220,170,0.12)'; for(var x2=0;x2<w;x2+=32) c.fillRect(x2,0,8,h); }); }
  function texWood(){ return ctex(64,64,function(c,w,h){ c.fillStyle='#c98a4a'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(110,65,30,0.35)'; c.lineWidth=1.5; for(var y=6;y<h;y+=9){ c.beginPath(); c.moveTo(0,y); c.bezierCurveTo(20,y-3,40,y+3,w,y); c.stroke(); } }); }
  function texWin(){ return ctex(64,96,function(c,w,h){ c.fillStyle='#ffffff'; c.fillRect(0,0,w,h); for(var i=0;i<2;i++) for(var j=0;j<3;j++){ var x=8+i*30,y=8+j*30; c.fillStyle='rgba(60,70,95,0.85)'; c.fillRect(x,y,18,20); c.fillStyle='rgba(255,255,255,0.35)'; c.fillRect(x+2,y+2,6,8); c.fillStyle='rgba(120,80,40,0.7)'; c.fillRect(x-2,y+20,22,3); } }); }
  var _wmask=null; function winMask(rx,ry){ if(!_wmask) _wmask=ctex(64,96,function(c,w,h){ c.fillStyle='#000'; c.fillRect(0,0,w,h); c.fillStyle='#fff'; for(var i=0;i<2;i++) for(var j=0;j<3;j++) c.fillRect(8+i*30,8+j*30,18,20); }); var t=_wmask.clone(); t.needsUpdate=true; t.repeat.set(rx,ry); return t; }
  function texNum(n){ return ctex(32,32,function(c,w,h){ c.fillStyle='#f3e2bd'; c.fillRect(0,0,w,h); c.strokeStyle='#6a4426'; c.lineWidth=3; c.strokeRect(1,1,w-2,h-2); c.fillStyle='#4a2e1c'; c.font='bold 22px sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(String(n),16,17); }); }

  // ---------- static world
  var OBSTX=null, loftG=null, nestG=[], nestDoor=[], nestStraw=[], eggPool=[], feedG=[], waterG=[], perchG=[], dirtI, barrelG, barrelFill, aviaryG, avBG, avList=[], avSig='', selRing, lantern, tankMeshes=[], farLOD=null, farGlow=null, cloudG=[], windowMats=[];
  var NEST_Y=[0.45,1.35], NX=[1.75,2.8,3.85,4.9];
  var BARREL={x:3.9,z:9.3};
  // ---------- movable environment props: each is built once (code only), merged into ONE mesh, and offset from its home spot.
  // sim coords: x = depth (scene z), y = lateral (scene x). Saved as G.mv = {key:[x,y]}.
  var STAT=[], shellM=[], styleG=null, curLoft='';
  function applyLoft(G){ var k=G.loftStyle||''; if(k===curLoft) return; curLoft=k; if(styleG){ (loftG||world).remove(styleG); styleG.traverse(function(m){ if(m.isMesh) m.geometry.dispose(); }); styleG=null; } var ok=k&&window.BLS_LOFTS&&BLS_LOFTS.keys.indexOf(k)>=0; if(ok){ var g=new THREE.Group(); BLS_LOFTS.shell(k,g); styleG=mergeDeep(g); styleG.position.set(3.325,0,1.475); (loftG||world).add(styleG); } shellM.forEach(function(m){ m.visible=!ok; }); }
  function stat(k,ar,sx,sz,r,h,fn){ var tmp=new THREE.Group(), w0=world; world=tmp; try{ fn(); } finally { world=w0; } var g=mergeDeep(tmp,/^(palm|fan|tree|cyp|bush)/.test(k)?VCS:null); scene.add(g); STAT.push({k:k,ar:ar,ox:sz,oy:sx,x:sz,y:sx,r:r,h:h,g:g}); }
  function mv(k,ar,sx,sz,r,h,fn){ stat(k,ar,sx,sz,r,h,fn); }
  function syncStat(G){ var M=G&&G.mv||{}; STAT.forEach(function(s){ var p=M[s.k]; s.x=p?p[0]:s.ox; s.y=p?p[1]:s.oy; var E=window.BLS_EDIT, lift=(E&&E.on&&E.drag&&E.drag.id==='s_'+s.k)?0.22:0;
      if(s.abs) s.g.position.set(s.y,lift,s.x); else s.g.position.set(s.y-s.oy,lift,s.x-s.ox);
      if(s.k==='loft'&&OBST_LOFT.length===2){ OBST_LOFT[0].x=s.x-0.45; OBST_LOFT[0].y=s.y-1.425; OBST_LOFT[1].x=s.x-0.45; OBST_LOFT[1].y=s.y+1.275; } }); }
  function statObstacles(){ return STAT.map(function(s){ return {x:s.x,y:s.y,r:Math.min(s.r,s.k==='loft'?1.0:(s.k.indexOf('planter')===0?0.9:s.r))}; }); }
  function buildWorld(){
    world=new THREE.Group(); scene.add(world);
    var pave=texPave(); pave.repeat.set(18,13); var brick=texBrick(), roofT=texRoof(), woodT=texWood();
    // roof slab + ground (top has the paving texture)
    var slab=new THREE.Mesh(GB(),[mat('#b79a72'),mat('#b79a72'),new THREE.MeshLambertMaterial({map:pave,color:'#e2d6bf'}),mat('#8a6e4c'),mat('#b79a72'),mat('#b79a72')]);
    slab.scale.set(18,0.5,12.6); put(slab,8,-0.25,6.7,world,false,true); if(window.BLS_FARM&&window.BLS_FARM_API) window.BLS_FARM_API.ground(slab,{box:box,cone:cone,sph:sph,cyl:cyl,world:world});
    var bm=new THREE.MeshLambertMaterial({map:brick,color:'#ffffff'}), cap=mat('#e6cfa8');
    function wall(x,z,w,d,h){ var b=new THREE.Mesh(GB(),bm); b.scale.set(w,h,d); put(b,x,h/2,z,world); box(w+0.08,0.1,d+0.08,'#e6cfa8',x,h+0.05,z); }
    if(!window.BLS_FARM){     wall(8,0.55,18,0.35,1.2); wall(-0.85,6.7,0.35,12.6,1.0); wall(16.85,6.7,0.35,12.6,1.0); wall(8,12.85,18,0.3,0.42); }
    // loft
    var wd=BLS_TEX3D.mat('wood','#c98a4a'), dk=mat('#4a2e1c'), wdD=mat('#8a5a30');
    var _lw=world; world=loftG=new THREE.Group();   // m51: the loft builds into its own group so it can move as one piece
    var _sh0=world.children.length;
    box(4.65,2.3,1.15,wd,3.325,1.15,1.475);                                  // back body
    box(4.65,0.12,0.6,wdD,3.325,0.06,2.3);                                    // plinth
    var rf=BLS_TEX3D.mat('roof','#cf6a3c');
    box(5.6,0.3,2.9,rf,3.3,2.45,1.75);                                        // roof slab (birds perch at y=2.72)
    box(5.7,0.1,0.18,wdD,3.3,2.64,3.2); box(5.7,0.1,0.14,wdD,3.3,2.57,0.4);
    shellM=world.children.slice(_sh0);
    for(var r=0;r<3;r++){ box(4.65,0.07,0.62,wdD,3.325,NEST_Y[0]-0.035+r*0.9,2.31,world,false); }  // shelves
    box(4.65,0.07,0.62,wdD,3.325,2.25,2.31);
    for(var d=0;d<5;d++){ var vx=1.2+d*1.05; for(var rw=0;rw<2;rw++) box(0.07,0.82,0.6,wdD,vx,NEST_Y[rw]+0.38,2.3); }
    box(4.65,1.9,0.05,dk,3.325,1.25,2.02);                                    // dark back of the cubbies
    var nums=[]; for(var n=0;n<8;n++){
      var col=n%4,row=(n/4)|0, cx=NX[col], fy=NEST_Y[row];
      var st=cyl(0.38,0.05,'#e6bd48',cx,fy+0.03,2.3,world,false); nestStraw.push(st);
      for(var k=0;k<7;k++){ var a=k*0.9, rr=0.3; var s=box(0.2,0.015,0.015,'#c99b2e',cx+Math.cos(a)*rr*0.8,fy+0.065,2.3+Math.sin(a)*rr*0.8,world,false); s.rotation.y=a*1.7; }
      for(var k2=0;k2<8;k2++){ var a2=k2*0.785; box(0.15,0.055,0.045,k2%2?'#d9ab3e':'#b8892a',cx+Math.cos(a2)*0.37,fy+0.045,2.3+Math.sin(a2)*0.37,world,false).rotation.y=-a2; }
      var door=box(0.92,0.8,0.05,BLS_TEX3D.mat('darkwood','#7a6248'),cx,fy+0.4,2.58); door.userData.nest=n; nestDoor.push(door);
      var lk=sph(0.05,0.05,0.04,'#e8c46a',cx,fy+0.4,2.62,world,false); door.userData.lock=lk;
      var pl=new THREE.Mesh(new THREE.PlaneGeometry(0.2,0.2),new THREE.MeshBasicMaterial({map:texNum(n+1)})); pl.position.set(cx,fy-0.1+0.03,2.63); pl.rotation.x=0; world.add(pl);
      var hit=new THREE.Mesh(GB(),new THREE.MeshBasicMaterial({visible:false})); hit.scale.set(1.0,0.85,0.7); hit.position.set(cx,fy+0.42,2.4); hit.userData.nest=n; world.add(hit); nestG.push(hit);
    }
    // lantern
    lantern=box(0.14,0.22,0.14,new THREE.MeshBasicMaterial({color:'#ffd27a'}),5.9,1.6,2.1,world,false); box(0.18,0.04,0.18,'#4a2e1c',5.9,1.74,2.1); box(0.04,0.4,0.04,'#4a2e1c',5.9,1.95,2.1);
    // vine on the roof edge
    for(var v=0;v<10;v++){ sph(0.2+rnd()*0.12,0.14,0.18,v%2?'#34b83a':'#46d04e',0.7+v*0.45,2.68,3.0+rnd()*0.1,world,false); }
    // m52: loft detail pass (reference image): corrugated roof ridges, entry holes + perch dowels on the doors, side ramp, stone base, side window
    for(var cr=0;cr<9;cr++) box(5.7,0.045,0.09,wdD,3.3,2.615,0.55+cr*0.3,world,false);
    for(var n2=0;n2<8;n2++){ var c2=n2%4, r2=(n2/4)|0, cx2=NX[c2], fy2=NEST_Y[r2];
      var hl=cyl(0.09,0.03,dk,cx2,fy2+0.42,2.615,world,false); hl.rotation.x=1.5708;
      box(0.5,0.035,0.035,wdD,cx2,fy2+0.02,2.72,world,false); }
    box(0.55,0.05,1.5,wdD,5.35,0.45,3.35,world,false).rotation.x=-0.55;
    for(var rs2=0;rs2<4;rs2++) box(0.5,0.03,0.03,wdD,5.35,0.22+rs2*0.17,3.62-rs2*0.17,world,false).rotation.x=-0.55;
    for(var sb2=0;sb2<8;sb2++) box(0.55,0.22,0.12,sb2%2?'#b9a07a':'#a8906a',1.05+sb2*0.6,0.12,2.63,world,false);
    box(0.05,0.62,0.62,dk,5.68,1.45,1.5,world,false); box(0.04,0.5,0.5,'#7ec8e3',5.71,1.45,1.5,world,false);
    world=_lw; _lw.add(loftG);
    if(window.BLS_FARM){ OBST_LOFT.push(ob(1.75,1.9,1.25), ob(1.75,4.6,1.25)); STAT.push({k:'loft',ar:'الغية',ox:2.2,oy:3.325,x:2.2,y:3.325,r:2.0,h:2.9,g:loftG}); }  // m51: movable loft + following collision
    // water tank (grey drum on a stand) + planters, as in the 2D yard
    stat('tank','تانك المية',9.0,1.6,1.2,3.2,function(){ G3(BLS_GPT.tank(),9.0,1.6,1.7);});
    // m54: ground the tank (its base ring floats ~0.14) + tap downpipe into a clay pot
    box(1.7,0.14,1.7,'#7d8285',9.0,0.07,1.6,world,false); box(1.8,0.04,1.8,'#8d9295',9.0,0.02,1.6,world,false);
    cyl(0.03,0.42,'#777f7d',9.0,0.38,2.56,world,false);
    cyl(0.19,0.22,'#c8683c',9.0,0.11,2.56,world,false); cyl(0.21,0.04,'#d9794a',9.0,0.23,2.56,world,false); cyl(0.16,0.02,'#58b4e8',9.0,0.24,2.56,world,false);
    // planter bed, right front
    if(!window.BLS_FARM)     [0,1,2].forEach(function(n){ var cx=9.4+n*2.6; stat('planter'+n,'حوض زرع '+(n+1),cx,10.9,1.1,1.0,function(){ box(2.5,0.35,1.3,'#9d6a3c',cx,0.18,10.9); box(2.3,0.05,0.95,'#5a3a22',cx,0.37,10.9,world,false); for(var b=0;b<5;b+=2){ var bx=cx-1.0+b*0.5, bc=['#34b83a','#46d04e','#2a9a32'][b%3]; var pb=BLS_GPT.bush(); pb.scale.set(1.5+hash(b+n)*0.3,1.3+hash(b+n*3)*0.5,1.5); pb.rotation.y=b*1.3+n; pb.position.set(bx,0.36,10.9+(b%2?0.18:-0.12)); world.add(pb); if(b%2===0) sph(0.07,0.07,0.07,['#ff6a6a','#ffd45e','#fff','#ff9a3d'][(b+n)%4],bx+0.1,0.82+hash(b+9)*0.1,10.95+(b%2?0.3:-0.05),world,false); } }); });

    // pots and palms
    function pot(x,z,s){ cyl(0.26*s,0.36*s,'#c8683c',x,0.18*s,z); cyl(0.3*s,0.06*s,'#d9794a',x,0.38*s,z); sph(0.25*s,0.22*s,0.25*s,'#46d04e',x,0.55*s,z); }
    // aviary cage (right back): frame + translucent panels
    aviaryG=new THREE.Group(); var ax=12.3, aw=3.4, ad=1.8, ah=2.4, az=3.2; var fm=mat('#5c6a78');
    [[0,0],[1,0],[0,1],[1,1]].forEach(function(p){ box(0.07,ah,0.07,fm,ax+p[0]*aw,ah/2,az+p[1]*ad,aviaryG); });
    box(aw+0.1,0.07,0.07,fm,ax+aw/2,ah,az,aviaryG); box(aw+0.1,0.07,0.07,fm,ax+aw/2,ah,az+ad,aviaryG); box(0.07,0.07,ad,fm,ax,ah,az+ad/2,aviaryG); box(0.07,0.07,ad,fm,ax+aw,ah,az+ad/2,aviaryG);
    var gl=new THREE.MeshLambertMaterial({color:'#bfe6ff',transparent:true,opacity:0.18,depthWrite:false}); box(aw,ah,0.02,gl,ax+aw/2,ah/2,az+ad,aviaryG,false); box(0.02,ah,ad,gl,ax,ah/2,az+ad/2,aviaryG,false); box(0.02,ah,ad,gl,ax+aw,ah/2,az+ad/2,aviaryG,false);
    box(aw+0.1,0.1,ad+0.1,'#8a5a30',ax+aw/2,0.05,az+ad/2,aviaryG); box(0.06,ah*0.8,0.06,'#8a5a30',ax+aw/2,ah*0.4,az+ad/2,aviaryG); box(1.2,0.05,0.05,'#8a5a30',ax+aw/2,1.5,az+ad/2,aviaryG);
    // m25: real cage structure: wire bars, rails, gabled tin roof, framed door with latch, feet, hanging bell, nest box
    var wm=mat('#8896a4'), pm=mat('#44525f');
    for(var wb=1;wb<17;wb++){ box(0.018,ah-0.12,0.018,wm,ax+wb*aw/17,ah/2,az+ad,aviaryG,false); }
    for(var wc=1;wc<9;wc++){ box(0.018,ah-0.12,0.018,wm,ax,ah/2,az+wc*ad/9,aviaryG,false); box(0.018,ah-0.12,0.018,wm,ax+aw,ah/2,az+wc*ad/9,aviaryG,false); }
    [0.6,1.2,1.8].forEach(function(ry){ box(aw,0.03,0.03,pm,ax+aw/2,ry,az+ad,aviaryG,false); box(0.03,0.03,ad,pm,ax,ry,az+ad/2,aviaryG,false); box(0.03,0.03,ad,pm,ax+aw,ry,az+ad/2,aviaryG,false); });
    [[0,0],[1,0],[0,1],[1,1]].forEach(function(q){ box(0.14,0.1,0.14,pm,ax+q[0]*aw,0.12,az+q[1]*ad,aviaryG); box(0.12,0.12,0.12,pm,ax+q[0]*aw,ah+0.04,az+q[1]*ad,aviaryG); });
    [-1,1].forEach(function(sd){ var rf=box(aw+0.5,0.06,ad*0.62,new THREE.MeshLambertMaterial({color:'#e08a66',transparent:true,opacity:0.6,depthWrite:false}),ax+aw/2,ah+0.34,az+ad/2+sd*ad*0.28,aviaryG); rf.rotation.x=sd*0.42; for(var rb=0;rb<9;rb++) box(0.03,0.065,ad*0.62,'#a8482c',ax-0.15+rb*(aw+0.3)/8,ah+0.34,az+ad/2+sd*ad*0.28,aviaryG,false).rotation.x=sd*0.42; });
    box(aw+0.5,0.09,0.09,'#d9d2c0',ax+aw/2,ah+0.58,az+ad/2,aviaryG); box(0.08,0.5,0.08,pm,ax+aw*0.1,ah+0.2,az+ad/2,aviaryG); box(0.08,0.5,0.08,pm,ax+aw*0.9,ah+0.2,az+ad/2,aviaryG);
    box(0.9,ah-0.35,0.05,'#6a4a2c',ax+aw*0.5,(ah-0.35)/2+0.1,az+ad+0.04,aviaryG,false); box(0.78,ah-0.5,0.03,'#bfe6ff',ax+aw*0.5,(ah-0.35)/2+0.1,az+ad+0.06,aviaryG,false).material=gl; for(var db=1;db<6;db++) box(0.012,ah-0.55,0.012,wm,ax+aw*0.5-0.39+db*0.13,(ah-0.35)/2+0.1,az+ad+0.08,aviaryG,false);
    box(0.06,0.18,0.06,'#e8b83a',ax+aw*0.5+0.35,1.1,az+ad+0.1,aviaryG,false); box(0.12,0.04,0.06,'#44525f',ax+aw*0.5+0.35,1.22,az+ad+0.1,aviaryG,false);
    cyl(0.07,0.08,'#e8b83a',ax+aw*0.3,ah-0.62,az+ad*0.5,aviaryG,false); box(0.01,0.3,0.01,'#7a6a58',ax+aw*0.3,ah-0.4,az+ad*0.5,aviaryG,false);
    box(0.42,0.32,0.34,'#a8743c',ax+aw-0.3,1.0,az+0.3,aviaryG,false); box(0.5,0.05,0.4,'#6b4426',ax+aw-0.3,1.2,az+0.3,aviaryG,false); cyl(0.07,0.02,'#1a1008',ax+aw-0.3,1.0,az+0.48,aviaryG,false).rotation.x=1.57;
    // m55: cage redraw pass - close the open back face, true grid mesh, furnished interior
    box(aw,ah,0.02,gl,ax+aw/2,ah/2,az,aviaryG,false);
    for(var wbb=1;wbb<17;wbb++){ box(0.018,ah-0.12,0.018,wm,ax+wbb*aw/17,ah/2,az,aviaryG,false); }
    [0.3,0.9,1.5,2.1].forEach(function(ry){ box(aw,0.012,0.012,wm,ax+aw/2,ry,az+ad,aviaryG,false); box(aw,0.012,0.012,wm,ax+aw/2,ry,az,aviaryG,false); box(0.012,0.012,ad,wm,ax,ry,az+ad/2,aviaryG,false); box(0.012,0.012,ad,wm,ax+aw,ry,az+ad/2,aviaryG,false); });
    box(aw-0.2,0.03,ad-0.2,'#e6bd48',ax+aw/2,0.12,az+ad/2,aviaryG,false);
    for(var st2=0;st2<8;st2++){ var sa2=st2*1.9; box(0.3,0.012,0.012,st2%2?'#d9ab3e':'#c99b2e',ax+aw/2+Math.cos(sa2)*0.9,0.145,az+ad/2+Math.sin(sa2)*0.55,aviaryG,false).rotation.y=sa2; }
    cyl(0.18,0.06,'#a8743c',ax+0.6,0.16,az+0.5,aviaryG,false); cyl(0.15,0.03,'#d9b65c',ax+0.6,0.2,az+0.5,aviaryG,false);
    cyl(0.14,0.05,'#b5603c',ax+1.0,0.15,az+0.55,aviaryG,false); cyl(0.11,0.02,'#58b4e8',ax+1.0,0.18,az+0.55,aviaryG,false);
    // m13 interior: two perch rods, seed dish, water bowl, nest basket, swing (all inside the cage)
    box(aw-0.3,0.05,0.05,'#8a5a30',ax+aw/2,1.15,az+ad*0.35,aviaryG); box(aw-0.3,0.05,0.05,'#8a5a30',ax+aw/2,1.65,az+ad*0.7,aviaryG);
    box(0.05,1.15,0.05,'#8a5a30',ax+0.25,0.58,az+ad*0.35,aviaryG); box(0.05,1.65,0.05,'#8a5a30',ax+aw-0.25,0.83,az+ad*0.7,aviaryG);
    cyl(0.16,0.07,'#c8683c',ax+0.55,0.13,az+ad*0.8,aviaryG,false); cyl(0.13,0.02,'#d8b25a',ax+0.55,0.17,az+ad*0.8,aviaryG,false);
    cyl(0.15,0.09,'#6fb4dc',ax+aw-0.55,0.14,az+ad*0.25,aviaryG,false);
    sph(0.22,0.12,0.22,'#c9a05a',ax+aw-0.5,0.14,az+ad*0.78,aviaryG,false); cyl(0.2,0.03,'#8a5a30',ax+aw-0.5,0.2,az+ad*0.78,aviaryG,false);
    box(0.02,0.5,0.02,'#7a6a58',ax+aw*0.5,ah-0.25,az+ad*0.5,aviaryG,false); box(0.3,0.04,0.06,'#c0463a',ax+aw*0.5,ah-0.52,az+ad*0.5,aviaryG,false);
    avBG=new THREE.Group(); aviaryG.add(avBG);
    aviaryG.userData.aviary=true; world.add(aviaryG);
    if(window.BLS_FARM) STAT.push({k:'cage',ar:'القفص',ox:4.1,oy:14.0,x:4.1,y:14.0,r:2.0,h:2.4,g:aviaryG});  // m50: the cage is movable in the yard
    // neighbouring Egyptian skyline: varied buildings, water tanks, dishes, a mosque
    var wt=texWin(); var pal=['#ffd27a','#ff9f8a','#7fd6c2','#ffb36b','#9fd0ff','#f7e08a','#ff8fb0','#b5e08a','#f4a96a','#c9a6ff','#8fe0e8','#ffc9a0'];
    var trimC=['#d9402f','#1f7fa8','#f2a31b','#2f9e5a','#8a4fc9','#e8588a'];
    for(var i=0;i<(window.BLS_FARM?0:26);i++){
      var bw=2.2+rnd()*2.4, bd=2.4+rnd()*2.2, bh=3+rnd()*7.5, bx2=-9+i*1.35+rnd()*0.5, bz=-2.4-(i%3)*3.2-rnd()*1.5;
      var wtx=wt.clone(); wtx.needsUpdate=true; wtx.repeat.set(Math.max(1,Math.round((bw+bd)/2/1.8)),Math.max(2,Math.round((bh+13.7)/2.7))); var wm=new THREE.MeshLambertMaterial({map:wtx,color:pal[i%pal.length]}); wm.emissiveMap=winMask(wtx.repeat.x,wtx.repeat.y); windowMats.push(wm);
      var bb=new THREE.Mesh(GB(),wm); var HH=bh+13.7; bb.scale.set(bw,HH,bd); put(bb,bx2,(bh-0.5-14.2)/2,bz,world,true,true);
      box(bw+0.12,0.14,bd+0.12,trimC[i%6],bx2,bh-0.43,bz);
      box(bw+0.04,0.12,bd+0.04,trimC[(i+2)%6],bx2,1.3,bz);
      if(i%3!==2){ var lx=bx2-bw*0.3, lz=bz+bd/2+0.45, lc=['#ff4f6d','#ffd23f','#3fc1ff','#7be04f','#ffffff','#ff9a3f']; box(bw*0.7,0.02,0.02,'#555',bx2,Math.min(bh-1.2,4.2),lz); for(var lk=0;lk<4;lk++) box(0.2,0.3,0.03,lc[(i+lk)%6],lx+lk*bw*0.17,Math.min(bh-1.2,4.2)-0.17,lz); }
      if(i%4===3){ for(var fk=0;fk<5;fk++){ var fl2=box(0.16,0.2,0.02,['#d9402f','#f2c21b','#2f9e5a','#1f7fa8','#fff'][fk],bx2-bw*0.4+fk*bw*0.2,bh-0.1-Math.abs(fk-2)*0.05,bz+bd/2+0.05); } }
      if(i%4===1){ cyl(0.42,0.75,'#8793a3',bx2,bh+0.0,bz,world); for(var lg2=0;lg2<4;lg2++) box(0.04,0.4,0.04,'#5c6674',bx2+((lg2%2)?0.3:-0.3),bh-0.2,bz+((lg2>1)?0.3:-0.3)); }
      if(i%5===2){ var dish=new THREE.Mesh(new THREE.SphereGeometry(0.42,12,6,0,6.283,0,1.15),mat('#f2f2f2')); dish.rotation.x=-1.0; put(dish,bx2+0.5,bh-0.1,bz+bd/2-0.2,world); box(0.04,0.35,0.04,'#7a8490',bx2+0.5,bh-0.3,bz+bd/2-0.25); }
      if(i%6===4) box(0.9,0.5,0.9,'#d9b98e',bx2-0.5,bh-0.15,bz-0.3);
      if(i%2===0){ var nfl=Math.max(1,Math.floor(bh/3)); for(var fl=1;fl<=nfl&&fl<4;fl++){ var by=fl*2.7-0.9; if(by>bh-1) break; box(bw*0.55,0.09,0.42,'#cdb690',bx2,by,bz+bd/2+0.21); box(bw*0.55,0.3,0.03,'#7a6a58',bx2,by+0.17,bz+bd/2+0.4); } }
      // m25 skyline relief: corner pilasters, floor band courses, parapet lip, roof bulkhead / antenna on the front (+z) face
      [-1,1].forEach(function(sx){ box(0.22,HH,0.22,'#f6ead0',bx2+sx*bw/2,(bh-0.5-14.2)/2,bz+bd/2+0.02); });
      for(var bnd=0;bnd<3;bnd++){ var byb=-9+bnd*(bh+10)/3; if(byb<bh-1.5) box(bw+0.1,0.14,0.2,'#f1e2bc',bx2,byb,bz+bd/2+0.04); }
      box(bw+0.3,0.22,bd+0.3,'#efe2c0',bx2,bh-0.2,bz); if(i%2===0){ box(bw*0.3,0.8,bd*0.3,'#e3d2a8',bx2+bw*0.2,bh+0.4,bz-bd*0.15); } if(i%3===0){ cyl(0.02,2.0,'#6b6f78',bx2-bw*0.3,bh+1.0,bz); box(0.6,0.03,0.03,'#6b6f78',bx2-bw*0.3,bh+1.7,bz); }
      if(i%3===1){ var aw=box(bw*0.5,0.05,0.7,['#e0364a','#1fa6c4','#ffb81c','#3fbf6a','#a05ad8'][i%5],bx2-bw*0.15,1.3,bz+bd/2+0.35); aw.rotation.x=0.35; }
    }
    // mosque: minaret + dome (far left back)
    var mx=-5.5, mz=-9; box(3,13.7,3,'#f3e7cf',mx+2.8,-7.35,mz); cyl(0.5,13.7,'#f6efe0',mx,-7.35,mz); box(3,3.4,3,'#f3e7cf',mx+2.8,1.2,mz); var dome=new THREE.Mesh(new THREE.SphereGeometry(1.15,16,10,0,6.283,0,1.57),mat('#e9c56a')); put(dome,mx+2.8,2.9,mz,world); cyl(0.04,0.5,'#e9c56a',mx+2.8,4.15,mz);
    cyl(0.32,7.2,'#f6efe0',mx,3.1,mz); cyl(0.5,0.12,'#d9c8a4',mx,5.1,mz); cyl(0.4,1.0,'#f6efe0',mx,5.7,mz); cone(0.5,1.1,'#3f9a6a',mx,6.8,mz); cyl(0.03,0.4,'#e9c56a',mx,7.5,mz);
    // trees on the left horizon
    decorate();
    // clouds
    for(var c2=0;c2<7;c2++){ var cg=new THREE.Group(); for(var q=0;q<4;q++){ var s=sph(1.1+rnd()*0.8,0.65+rnd()*0.3,0.9,'#ffffff',q*1.2-1.8,rnd()*0.4,rnd()*0.6,cg,false); s.material=mat('#ffffff',{emissive:'#7a8a99'}); } cg.position.set(-20+c2*8+rnd()*3,16+rnd()*6,-16-rnd()*18); cg.userData.sp=0.15+rnd()*0.2; world.add(cg); cloudG.push(cg); }
    mergeStatic();
    try{ if(window.BLS_FARM&&window.BLS_FARM_API&&window.BLS_FARM_API.villageNear) window.BLS_FARM_API.villageNear({box:box,cone:cone,sph:sph,cyl:cyl,world:world,mat:mat});
      // m46: the far scenery (village, palms, trees, hills, fields) is built at half the true scale, so it is
      // built here inside a group scaled x2 about the yard centre. Sizes AND spacing grow together, so nothing overlaps.
      if(window.BLS_FARM&&window.BLS_FARM_API&&window.BLS_FARM_API.village){ var _VG=new THREE.Group(); _VG.scale.setScalar(2); _VG.position.set(-8,0,-6.7); world.add(_VG); var _wv=world; world=_VG; try{ window.BLS_FARM_API.village({box:box,cone:cone,sph:sph,cyl:cyl,world:_VG,mat:mat}); } finally { world=_wv; } }
      if(window.BLS_CITY&&!window.BLS_FARM) BLS_CITY.build(world,mergeDeep); }catch(e){ window.BLS_CITY_ERR=String(e.stack||e).slice(0,400); }
    world.traverse(function(o){ if(o.isMesh){ o.matrixAutoUpdate=false; o.updateMatrix(); } else if(o.isGroup){ o.updateMatrix(); } });
    cloudG.forEach(function(g){ g.matrixAutoUpdate=true; });
  }


  function mergeStatic(){
    world.updateMatrixWorld(true);
    var groups=new Map(), rm=[];
    world.traverse(function(o){
      if(!o.isMesh||Array.isArray(o.material)) return;
      var p=o, skip=false; while(p&&p!==world){ if(p===aviaryG||p===loftG||cloudG.indexOf(p)>=0||p.userData&&(p.userData.nest!==undefined||p.userData.pick)) skip=true; p=p.parent; }
      if(skip||o.userData.nest!==undefined||o.userData.lock||o.userData.pick) return;
      if(nestDoor.indexOf(o)>=0||nestStraw.indexOf(o)>=0||o===lantern||o.material.visible===false) return;
      var k=o.material; if(!groups.has(k)) groups.set(k,[]); groups.get(k).push(o); rm.push(o);
    });
    groups.forEach(function(list,m){
      var pos=[],nor=[],uv=[],idx=[],off=0, v=new THREE.Vector3(), nm=new THREE.Matrix3();
      list.forEach(function(o){ var g=o.geometry, P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv; nm.getNormalMatrix(o.matrixWorld);
        for(var i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld); pos.push(v.x,v.y,v.z); v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); nor.push(v.x,v.y,v.z); if(U) uv.push(U.getX(i),U.getY(i)); else uv.push(0,0); }
        if(g.index){ for(var j=0;j<g.index.count;j++) idx.push(g.index.getX(j)+off); } else { for(var j2=0;j2<P.count;j2++) idx.push(j2+off); }
        off+=P.count; });
      var G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); G.setIndex(idx);
      var me=new THREE.Mesh(G,m); me.castShadow=list[0].castShadow; me.receiveShadow=true; me.matrixAutoUpdate=false; me.frustumCulled=false; world.add(me); });
    rm.forEach(function(o){ if(o.parent) o.parent.remove(o); });
  }


  // ---------- richer vegetation + fill props (all static, merged into a few draw calls)
  var OBST=[];   // collision circles in SIM coords {x:depth,y:lateral,r}; read by main3d.js
  var OBST_LOFT=[];
  function ob(sx,sy,r){ var o={x:sx,y:sy,r:r}; OBST.push(o); return o; }
  function G3(g,x,z,sc,ry){ g.scale.setScalar(sc); g.position.set(x,0,z); if(ry) g.rotation.y=ry; world.add(g); return g; }
  function bush(x,z,s){ G3(BLS_GPT.bush(),x,z,s*1.1,hash(x*3+z)*6.28); }
  function tree(x,z,h){ G3(BLS_GPT.tree(),x,z,h/2.3,hash(x+z*5)*6.28); }
  function cypress(x,z,h){ G3(BLS_GPT.cypress(),x,z,h/3.4,hash(x*2+z)*6.28); }
  function bushOld(x,z,s,c1,c2,fl){ var y=0; sph(0.42*s,0.34*s,0.4*s,c1,x,0.3*s,z); sph(0.32*s,0.3*s,0.3*s,c2,x+0.3*s,0.26*s,z+0.1*s); sph(0.3*s,0.28*s,0.3*s,c2,x-0.28*s,0.25*s,z-0.08*s); sph(0.26*s,0.24*s,0.26*s,c1,x+0.05*s,0.55*s,z-0.1*s);
    if(fl){ for(var i=0;i<6;i++){ var a=i*1.1; sph(0.06*s,0.06*s,0.06*s,fl,x+Math.cos(a)*0.4*s,0.35*s+0.2*s*hash(i+x),z+Math.sin(a)*0.38*s,world,false); } } }
  // tree kinds: ficus (round, many leaf clumps), cypress (stacked cones), bougainvillea (pink canopy), date palm, fan palm
  function trunk(x,z,h,r,col){ var segs=4; for(var i=0;i<segs;i++){ var m=cyl(r*(1-i*0.14),h/segs*1.05,i%2?col:'#7a4c28',x,(i+0.5)*h/segs,z); } cone(r*2.0,0.35,'#7a4c28',x,0.17,z).scale.y=0.35; }
  function clump(x,y,z,r,c1,c2,n,seed){ for(var i=0;i<n;i++){ var a=i/n*6.283+seed, rr=r*(0.55+0.3*hash(seed+i)), cy=y+r*0.35*(hash(seed+i*3)-0.3); var q=r*(0.5+0.25*hash(seed+i*7)); sph(q,q*0.85,q,i%3===0?c2:c1,x+Math.cos(a)*rr,cy,z+Math.sin(a)*rr); } sph(r*0.8,r*0.7,r*0.8,c1,x,y+r*0.25,z); sph(r*0.5,r*0.4,r*0.5,c2,x+r*0.1,y+r*0.78,z); }
  function treeOld(x,z,h,c1,c2,fl){ trunk(x,z,h,0.14,'#8a5a30'); box(0.06,0.55,0.06,'#8a5a30',x+0.22,h*0.82,z).rotation.z=-0.8; box(0.06,0.55,0.06,'#8a5a30',x-0.22,h*0.78,z+0.05).rotation.z=0.8; box(0.06,0.5,0.06,'#8a5a30',x,h*0.8,z+0.2).rotation.x=0.8;
    clump(x,h+0.6,z,1.0,c1,c2,9,x*3+z); clump(x+0.55,h+0.1,z+0.2,0.6,c2,c1,6,x+1); clump(x-0.55,h+0.15,z-0.2,0.6,c1,c2,6,z+2);
    if(fl){ for(var k=0;k<22;k++){ var a=k*2.4,r=0.6+0.55*hash(k+x); sph(0.075,0.075,0.075,fl,x+Math.cos(a)*r,h+0.2+1.0*hash(k+5+z),z+Math.sin(a)*r,world,false); } } }
  function cypressOld(x,z,h,c1,c2){ cyl(0.09,0.4,'#6a4426',x,0.2,z); for(var i=0;i<5;i++){ var r=0.62-i*0.1; cone(r,h*0.28,i%2?c1:c2,x,0.35+i*h*0.17+h*0.14,z); } cone(0.12,0.35,c1,x,h+0.2,z); }
  function palm(x,z,h,lean){ lean=lean||0.12; var tx0=x+lean*h*0.3, top=h;
    for(var sg=0;sg<8;sg++){ var seg=h/8, f=(sg+0.5)/8, tx=x+lean*h*0.3*f*f; cyl(0.15-sg*0.01,seg*1.02,'#a8794a',tx,seg*(sg+0.5),z); if(sg>0) cyl(0.17-sg*0.01,0.05,'#7a5030',tx,seg*sg,z,world,false); }
    var cols=['#34b83a','#46d04e','#2a9a32','#5ede62'];
    for(var f2=0;f2<12;f2++){ var a=f2/12*6.283+0.2, p=0.9+0.2*hash(f2)-(f2%2)*0.35, cx=tx0, cy=top, cz=z, len=0.42, nseg=5;
      for(var j=0;j<nseg;j++){ var dx=Math.cos(a)*Math.cos(p), dy=Math.sin(p), dz=Math.sin(a)*Math.cos(p); var m=new THREE.Mesh(GB(),mat('#6a8a3a')); m.scale.set(len,0.035,0.035); m.rotation.order='YZX'; m.rotation.y=-a; m.rotation.z=p; put(m,cx+dx*len/2,cy+dy*len/2,cz+dz*len/2,world,false);
        var lw=0.34-j*0.045, ll=0.3-j*0.03; for(var sd=-1;sd<=1;sd+=2){ var lf=new THREE.Mesh(geo('leafD',function(){ var g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-1, 1,0,0, 0,0,1, 0,0,-1, 0,0,1, -1,0,0],3)); g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],3)); return g; }),mat(cols[(f2+j+(sd>0?1:0))%4],{side:THREE.DoubleSide})); lf.scale.set(0.1,1,ll); lf.rotation.order='YZX'; lf.rotation.y=-a+sd*(1.0+j*0.08); lf.rotation.z=p-0.25; put(lf,cx+dx*len*0.55-Math.sin(a)*sd*ll*0.45*0,cy+dy*len*0.55,cz+dz*len*0.55,world,false);
          lf.position.x+=Math.sin(a)*sd*ll*0.45; lf.position.z-=Math.cos(a)*sd*ll*0.45; lf.position.y-=0.03*j; }
        cx+=dx*len; cy+=dy*len; cz+=dz*len; p-=0.36; } }
    for(var d=0;d<3;d++) sph(0.12,0.16,0.12,d%2?'#d9822b':'#c96a1e',tx0+0.18*Math.cos(d*2.1),top-0.25,z+0.18*Math.sin(d*2.1)); }
  function fanpalm(x,z,h){ cyl(0.1,h,'#8a6038',x,h/2,z); for(var f2=0;f2<9;f2++){ var a=f2/9*6.283; var m=new THREE.Mesh(GS(),mat(f2%2?'#34b83a':'#46d04e')); m.scale.set(0.6,0.05,0.2); m.rotation.y=-a; m.rotation.z=0.5; put(m,x+Math.cos(a)*0.5,h+0.1,z+Math.sin(a)*0.5,world); } sph(0.2,0.2,0.2,'#5ede62',x,h+0.2,z); }
  function rug(x,z,w,d,c1,c2){ box(w,0.03,d,c1,x,0.015,z,world,false); box(w*0.86,0.035,d*0.82,c2,x,0.02,z,world,false); for(var i=0;i<4;i++) box(w*0.7,0.04,0.05,c1,x,0.025,z-d*0.3+i*d*0.2,world,false); }
  function chair(x,z,ry,col){ var g=new THREE.Group(); box(0.46,0.06,0.44,col,0,0.42,0,g); box(0.46,0.5,0.05,col,0,0.7,-0.2,g); [[-0.2,-0.18],[0.2,-0.18],[-0.2,0.18],[0.2,0.18]].forEach(function(p){ box(0.05,0.4,0.05,'#5a5048',p[0],0.2,p[1],g); }); g.position.set(x,0,z); g.rotation.y=ry; g.updateMatrix(); world.add(g); }
  function crate(x,y0,z,col){ box(0.7,0.5,0.55,col,x,y0+0.25,z); box(0.72,0.06,0.57,'#8a5a30',x,y0+0.5,z); for(var i=0;i<3;i++) box(0.72,0.03,0.58,'#6a4426',x,y0+0.12+i*0.17,z,world,false); }
  function jar(x,z,s){ var y=0; cyl(0.05*s,0.5*s,'#6a4426',x,0.25*s,z); sph(0.3*s,0.36*s,0.3*s,'#c9753f',x,0.75*s,z); cyl(0.17*s,0.1*s,'#b8642f',x,1.05*s,z); cyl(0.12*s,0.04*s,'#e8d4a8',x,1.12*s,z); }
  function laundry(x0,z0,x1,z1,y,cols){ var n=cols.length, dx=x1-x0, dz=z1-z0, L2=Math.hypot(dx,dz), ang=Math.atan2(dz,dx);
    [[x0,z0],[x1,z1]].forEach(function(p){ cyl(0.04,y+0.3,'#7a6a58',p[0],(y+0.3)/2,p[1]); cyl(0.12,0.06,'#6a6a6a',p[0],0.03,p[1]); });
    var ln=box(L2,0.015,0.015,'#e8e0d0',(x0+x1)/2,y+0.25,(z0+z1)/2,world,false); ln.rotation.y=-ang;
    for(var i=0;i<n;i++){ var t=(i+0.7)/(n+0.4), cx=x0+dx*t, cz=z0+dz*t; var sh=box(0.5,0.62+0.1*hash(i+x0),0.02,cols[i],cx,y+0.25-0.33,cz,world); sh.rotation.y=-ang+Math.PI/2*0.0; if(i%3===1){ box(0.14,0.3,0.02,cols[i],cx+0.3,y+0.25-0.2,cz); } } }
  function dishAt(x,y,z,s){ var d=new THREE.Mesh(new THREE.SphereGeometry(0.4*s,12,6,0,6.283,0,1.15),mat('#f4f4f4')); d.rotation.x=-1.0; put(d,x,y,z,world); box(0.04,0.3*s,0.04,'#7a8490',x,y-0.2*s,z-0.05); }
  function neighborRoof(x0,x1,z0,z1,y,col,seed){ var NH=y-0.5+14.2, ntx=texWin().clone(); ntx.needsUpdate=true; ntx.repeat.set(Math.max(1,Math.round(((x1-x0)+(z1-z0))/3.6)),Math.max(2,Math.round(NH/2.7))); var nb=new THREE.Mesh(GB(),new THREE.MeshLambertMaterial({map:ntx,color:col})); nb.scale.set(x1-x0-0.2,NH,z1-z0-0.2); put(nb,(x0+x1)/2,(y-0.5-14.2)/2,(z0+z1)/2,world,true,true); box(x1-x0+0.04,0.12,z1-z0+0.04,'#a8845a',(x0+x1)/2,1.3-1.4+y*0+(-0.2),(z0+z1)/2); 
    box(x1-x0,0.5,z1-z0,col,(x0+x1)/2,y-0.25,(z0+z1)/2); box(x1-x0+0.1,0.14,0.16,'#e6cfa8',(x0+x1)/2,y+0.07,z0); box(x1-x0+0.1,0.14,0.16,'#e6cfa8',(x0+x1)/2,y+0.07,z1); box(0.16,0.14,z1-z0,'#e6cfa8',x0,y+0.07,(z0+z1)/2); box(0.16,0.14,z1-z0,'#e6cfa8',x1,y+0.07,(z0+z1)/2);
    var cx=(x0+x1)/2, cz=(z0+z1)/2; cyl(0.38,0.7,'#8793a3',cx-0.8,y+0.35,cz-0.8); [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){ box(0.04,0.35,0.04,'#5c6674',cx-0.8+p[0]*0.28,y+0.0,cz-0.8+p[1]*0.28,world,false); });
    dishAt(cx+0.9,y+0.5,cz+0.6,1); bush(cx+0.2,cz-1.0,0.9,'#34b83a','#46d04e','#ff9ab0'); crate(cx-0.9,y,cz+0.9,'#c98a4a'); laundry(x0+0.5,z1-0.5,x1-0.5,z1-0.5,1.5,['#ff7a7a','#fff','#7ab8ff','#ffd45e','#9ad88a']); }
  function decorate(){
    box(220,0.5,220,'#b9a07e',8,-14.5,0,world,false);
    for(var q=0;q<(window.BLS_FARM?0:18);q++){ var ang=q/18*6.283, rr=24+hash(q)*10, bh=4+hash(q+3)*6; if(Math.sin(ang)>0.55&&false) continue; box(3+hash(q+7)*3,bh+13.75,3+hash(q+9)*3,['#e8c9a0','#d9a77a','#f0d8b4','#cfa07a'][q%4],8+Math.cos(ang)*rr*1.3,(bh-14.75)/2,6+Math.sin(ang)*rr*0.9+ (Math.sin(ang)>0?6:0)); }
    // distant city blocks fill the whole horizon (west, east, north, south); every block reaches the street/ground level
    var FD=new THREE.Group(), FG=new THREE.Group();
    (function(){ var pal2=['#ffd27a','#ff9f8a','#7fd6c2','#ffb36b','#9fd0ff','#f7e08a','#ff8fb0','#b5e08a'], wts=pal2.map(function(c){ var t=texWin().clone(); t.needsUpdate=true; t.repeat.set(2,5); var m=new THREE.MeshLambertMaterial({map:t,color:c}); m.emissiveMap=winMask(2,5); windowMats.push(m); return m; }), n=0;
      for(var gx=-34;gx<=52;gx+=4.5) for(var gz=-30;gz<=50;gz+=4.5){ if(window.BLS_FARM) continue; if(gx>-12&&gx<30&&gz>-15&&gz<32) continue; n++; var hh=9+hash(n*3.1)*17, w=3.1+hash(n*1.7)*1.2, d=3.1+hash(n*2.3)*1.2; var m2=new THREE.Mesh(GB(),wts[n%8]); var H2=hh+14.25; m2.scale.set(w,H2,d); put(m2,gx+hash(n*5.1)*0.8,(hh-14.25)/2,gz+hash(n*6.7)*0.8,world,false,false); box(w+0.1,0.15,d+0.1,['#d9402f','#1f7fa8','#f2a31b','#2f9e5a'][n%4],gx,hh-0.07,gz);
        var dd=Math.sqrt((gx-8)*(gx-8)+(gz-10)*(gz-10)); box(w+0.3,0.25,d+0.3,'#efe2c0',gx,hh+0.05,gz);   // parapet cap on every block
        if(dd>=30&&dd<95){ var wsv=world; world=FD; [-1,1].forEach(function(sx){ box(0.2,H2,0.2,'#f6ead0',gx+sx*w/2,(hh-14.25)/2,gz+d/2+0.02); }); for(var bn2=0;bn2<2;bn2++) box(w+0.1,0.13,0.18,'#f1e2bc',gx,-3+bn2*(hh+3)/2,gz+d/2+0.04); if(n%2===0) box(w*0.3,0.8,d*0.3,'#e3d2a8',gx+w*0.2,hh+0.5,gz); if(n%3===0) box(0.05,2.2,0.05,'#6b6f78',gx-w*0.3,hh+1.1,gz);
          // m25b city-view ring: real framed windows (frame, dark glass, sill), balconies every 3rd floor, shop awning, roof tank
          var zf=gz+d/2, fls=(dd<44)?Math.floor((hh+9)/2.7):0; if(dd>=44){ for(var rk=0;rk<Math.floor((hh+9)/2.7);rk++){ var ry=-9.5+rk*2.7; if(ry>hh-1.4) break; var rl=((n+rk)%4===0); world=rl?FG:FD; box(w*0.62,0.8,0.12,rl?'#ffd66a':'#2f4660',gx,ry,zf+0.06); world=FD; if(rk%3===1) box(w*0.8,0.1,0.4,'#f1e2c0',gx,ry-0.55,zf+0.2); } box(w+0.2,0.3,0.4,'#e8dcc0',gx,hh-0.3,zf+0.1); var wcol=['#ffd27a','#ff9f8a','#7fd6c2','#ffb36b','#9fd0ff','#f7e08a','#ff8fb0','#b5e08a'][n%8]; if(n%3===0){ box(w*0.68,2.4,d*0.68,wcol,gx,hh+1.2,gz); box(w*0.76,0.22,d*0.76,'#efe2c0',gx,hh+2.5,gz); box(w*0.3,0.5,0.1,'#2f4660',gx,hh+1.0,gz+d*0.34+0.03); } if(n%2===1){ box(0.5,0.4,0.3,'#d6dadf',gx-w*0.3,-6+((n%4)*2.7),zf+0.2); box(0.5,0.4,0.3,'#d6dadf',gx+w*0.32,-3.3+((n%3)*2.7),zf+0.2); } box(0.28,hh+9.8,0.28,'#e9dcb8',gx+w/2,(hh-14.25)/2+0.0,zf-d+0.02); box(0.28,hh+9.8,0.28,'#e9dcb8',gx-w/2,(hh-14.25)/2+0.0,zf-d+0.02); } for(var fk=0;fk<fls;fk++){ var wy=-9.5+fk*2.7; if(wy>hh-1.4) break; for(var wc=0;wc<2;wc++){ var wx=gx+(wc?1:-1)*w*0.22; var litw=((n+fk+wc)%5<2); world=litw?FG:FD; box(0.75,1.1,0.16,litw?'#ffd66a':'#2f4660',wx,wy,zf+0.08); world=FD; }
            if(fk%3===1) box(w*0.8,0.1,0.5,'#f1e2c0',gx,wy-0.62,zf+0.25); }
          box(w*0.8,0.1,0.7,['#e0364a','#1fa6c4','#ffb81c','#3fbf6a'][n%4],gx,-12.6,zf+0.3).rotation.x=0.4; if(n%4===2){ cyl(0.45,0.9,'#3b4a5e',gx+w*0.15,hh+0.8,gz-d*0.1); }
          world=wsv; }   // m25 LOD tier 2: only drawn when zoomed out / city view
        if(dd<30){ [-1,1].forEach(function(sx){ box(0.2,H2,0.2,'#f6ead0',gx+sx*w/2,(hh-14.25)/2,gz+d/2+0.02); }); for(var bn=0;bn<2;bn++) box(w+0.1,0.13,0.18,'#f1e2bc',gx,-3+bn*(hh+3)/2,gz+d/2+0.04); if(n%2===0) box(w*0.3,0.8,d*0.3,'#e3d2a8',gx+w*0.2,hh+0.5,gz); if(n%3===0) box(0.05,2.2,0.05,'#6b6f78',gx-w*0.3,hh+1.1,gz); if(n%4===1) box(0.8,0.9,0.8,'#3b4a5e',gx,hh+0.7,gz); } } })();
    if(!window.BLS_FARM){ farLOD=mergeDeep(FD,null); scene.add(farLOD); farGlow=mergeDeep(FG,new THREE.MeshBasicMaterial({vertexColors:true})); farGlow.children[0].castShadow=false; farGlow.children[0].receiveShadow=false; scene.add(farGlow); }
    // trees, palms, bushes (reference-style: chunky, saturated, flowers)
    if(!window.BLS_FARM){
    mv('palm1','نخلة',15.8,2.2,0.5,4.3,function(){ palm(15.8,2.2,3.8,0.1); }); mv('palm2','نخلة',-0.1,8.4,0.5,3.8,function(){ palm(-0.1,8.4,3.2,-0.1); }); mv('palm3','نخلة',16.2,9.6,0.5,3.6,function(){ palm(16.2,9.6,3.0,0.1); }); palm(17.8,5.6,3.4,-0.08); mv('fan1','نخلة مروحية',0.4,3.2,0.6,2.2,function(){ fanpalm(0.4,3.2,1.5); }); mv('fan2','نخلة مروحية',14.2,1.3,0.6,2.4,function(){ fanpalm(14.2,1.3,1.7); });
    tree(-2.6,2.2,2.1,'#46d04e','#2a9a32','#ff9ab0'); tree(19.6,-0.6,2.5,'#34b83a','#5ede62',null); tree(-2.8,10.5,1.9,'#5ede62','#34b83a','#ffd45e'); tree(20.5,8.0,2.2,'#e8458a','#ff7aa8','#fff0a0'); mv('tree1','شجرة',4.6,0.4,0.8,3.2,function(){ tree(4.6,0.4,1.7,'#46d04e','#34b83a','#ff7a7a'); });
    mv('cyp1','سرو',1.2,12.4,0.5,3.0,function(){ cypress(1.2,12.4,2.6,'#2f7a4a','#3f9a5a'); }); mv('cyp2','سرو',8.6,12.5,0.5,2.6,function(){ cypress(8.6,12.5,2.2,'#2f7a4a','#3f9a5a'); }); cypress(17.2,12.3,2.8,'#2f7a4a','#3f9a5a'); cypress(-1.6,6.2,2.4,'#2f7a4a','#3f9a5a');
    mv('bush0','شجيرة',7.6,1.1,0.45,0.9,function(){ bush(7.6,1.1,1.0,'#34b83a','#46d04e','#ff9ab0'); }); mv('bush1','شجيرة',9.4,1.15,0.45,0.9,function(){ bush(9.4,1.15,0.9,'#46d04e','#34b83a',null); }); mv('bush2','شجيرة',11.2,1.1,0.45,0.9,function(){ bush(11.2,1.1,1.1,'#34b83a','#5ede62','#ffd45e'); }); mv('bush3','شجيرة',0.7,1.2,0.45,0.9,function(){ bush(0.7,1.2,1.0,'#46d04e','#34b83a','#fff'); }); mv('bush4','شجيرة',16.1,11.4,0.45,0.9,function(){ bush(16.1,11.4,1.0,'#34b83a','#46d04e','#ff9ab0'); }); mv('bush5','شجيرة',0.5,12.2,0.45,0.9,function(){ bush(0.5,12.2,1.1,'#46d04e','#5ede62','#ffd45e'); });
    }
    // clay jar (zeer) on its stand near the tank, stair house with a door and a tank, rug + tea corner, crates and sacks, laundry lines
    stat('stairs','بيت السلم',15.0,8.0,1.5,3.4,function(){
    box(2.3,2.5,2.2,'#e5c79a',15.0,1.25,8.0); box(2.45,0.14,2.35,'#e9d7b6',15.0,2.55,8.0); box(0.7,1.5,0.06,'#4a8a9a',14.3,0.75,6.88); box(0.5,0.5,0.05,'#4a3a2a',15.7,1.6,6.88); box(0.62,0.06,0.2,'#c9753f',15.7,1.9,6.84);
    cyl(0.42,0.7,'#8793a3',15.5,2.95,8.4); box(0.9,0.05,0.9,'#6a7480',15.5,2.62,8.4);
    // m25: finish every face of the stair house (was blank): plinth, corner pilasters, banding, framed door with canopy + steps, slit windows with sills, vents, AC, cable conduit, roof kit
    var X0=13.85,X1=16.15,Z0=6.9,Z1=9.1,CX=15.0,CZ=8.0;
    box(2.5,0.22,2.4,'#b9a07a',CX,0.11,CZ); box(2.4,0.1,2.3,'#cdb590',CX,0.27,CZ);
    [[X0,Z0],[X1,Z0],[X0,Z1],[X1,Z1]].forEach(function(q){ box(0.2,2.5,0.2,'#f0dcb4',q[0],1.25,q[1]); });
    box(2.4,0.12,2.3,'#f0dcb4',CX,1.6,CZ); box(2.4,0.1,2.3,'#cdb590',CX,2.35,CZ);
    box(1.0,0.12,0.5,'#c9753f',14.3,1.65,6.66).rotation.x=0.3; box(0.9,0.1,0.35,'#cdb590',14.3,0.14,6.66); box(0.8,0.1,0.25,'#b9a07a',14.3,0.05,6.5);
    box(0.78,1.6,0.05,'#f6ead0',14.3,0.82,6.9);
    [[X1+0.03,7.4],[X1+0.03,8.6],[X0-0.03,7.6],[X0-0.03,8.5],[14.4,Z1+0.03],[15.7,Z1+0.03]].forEach(function(w,i){ var side=(i<4); var gw=side?0.05:0.5, gd=side?0.5:0.05; box(side?0.07:0.62,0.62,side?0.62:0.07,'#f6ead0',w[0],1.5,w[1]); box(gw,0.5,gd,'#33475c',w[0]+(side?(i<2?0.02:-0.02):0),1.5,w[1]+(side?0:(i<4?0:0.02))); box(side?0.1:0.7,0.07,side?0.7:0.1,'#cdb590',w[0]+(side?(i<2?0.05:-0.05):0),1.15,w[1]+(side?0:0.05)); for(var sb=-1;sb<=1;sb++) box(side?0.02:0.02,0.5,side?0.02:0.02,'#f6ead0',w[0]+(side?(i<2?0.04:-0.04):sb*0.14),1.5,w[1]+(side?sb*0.14:0.04)); });
    box(0.5,0.4,0.3,'#d8dde3',X1+0.15,0.55,7.9); cyl(0.12,0.04,'#7a8088',X1+0.31,0.55,7.9).rotation.z=1.57;
    cyl(0.04,2.2,'#3a3f48',X0-0.1,1.1,8.7); cyl(0.04,0.5,'#3a3f48',X0-0.1,2.4,8.7); box(0.14,0.14,0.14,'#3a3f48',X0-0.1,0.6,8.7);
    // m57: parapet around the stair-house roof edge (visual only)
    box(2.5,0.3,0.08,'#e9d7b6',CX,2.77,CZ-1.14); box(2.5,0.3,0.08,'#e9d7b6',CX,2.77,CZ+1.14); box(0.08,0.3,2.35,'#e9d7b6',CX-1.21,2.77,CZ); box(0.08,0.3,2.35,'#e9d7b6',CX+1.21,2.77,CZ);
    box(0.4,0.22,0.03,'#2a7a6a',15.7,2.0,6.88); box(0.3,0.1,0.01,'#fff',15.7,2.0,6.86);
    [0,1].forEach(function(k){ cyl(0.05,0.4+k*0.2,'#8a8f99',15.0+k*0.5-0.6,2.78+k*0.1,8.8); cyl(0.07,0.06,'#6a6f79',15.0+k*0.5-0.6,3.0+k*0.2,8.8); });
    [[14.2,7.6],[15.8,7.6],[14.2,8.5],[15.8,8.5]].forEach(function(q){ box(0.05,0.35,0.05,'#6b6f78',q[0]-0.0,2.8,q[1]); });
    box(0.9,0.2,0.9,'#c9611f',14.5,3.0,7.9); cyl(0.03,1.6,'#6b6f78',14.0,3.3,7.4); box(0.7,0.03,0.03,'#6b6f78',14.0,3.8,7.4); box(0.45,0.03,0.03,'#6b6f78',14.0,3.55,7.4);
    });

    // (all loose decoration was removed from the starting roof: it is bought in the shop and placed with the move mode)
    // neighbouring rooftops (left, right, front-left) with their own props
    neighborRoof(-6.6,-1.8,2.4,9.4,-0.4,'#d9b88a',1); neighborRoof(17.8,23.2,1.0,8.6,-0.6,'#cfa07a',2); neighborRoof(-6.0,3.0,15.0,19.5,-1.4,'#e0c8a0',3); neighborRoof(10.0,19.5,15.5,20.0,-1.6,'#d9a77a',4);
  }

  function mkGauge(){ var c=document.createElement('canvas'); c.width=192; c.height=80; var t=new THREE.CanvasTexture(c); var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false})); sp.renderOrder=20; sp.scale.set(0.95,0.4,1); sp.userData={c:c,t:t,key:''}; return sp; }
  function setGauge(sp,f,label){ var u=sp.userData, key=Math.round(f*100)+'|'+label; if(u.key===key) return; u.key=key; var x=u.c.getContext('2d'), w=192, h=80; x.clearRect(0,0,w,h);
    x.fillStyle='rgba(32,24,14,0.9)'; rr(x,2,2,w-4,h-4,18); x.fill(); x.strokeStyle='#f1d38a'; x.lineWidth=3; x.stroke();
    var col=f>0.35?'#58c878':f>0.1?'#f0b232':'#e8574a'; x.fillStyle='#14100a'; rr(x,12,48,w-24,20,10); x.fill(); x.fillStyle=col; if(f>0.01){ rr(x,12,48,Math.max(14,(w-24)*f),20,10); x.fill(); }
    x.fillStyle='#fff6dc'; x.font='bold 30px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(label,w/2,26); u.t.needsUpdate=true; }
  function rr(x,a,b,w,h,r){ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); }

  // ---------- dynamic props (dishes, drinkers, barrel, perches, eggs, dirt, selection ring)
  function buildProps(){
    dyn=new THREE.Group(); scene.add(dyn);
    for(var i=0;i<4;i++){ var f=new THREE.Group();
      // stylized wooden trough on legs, with a plank rim, dark inside, scattered seed
      var bowl=box(1.9,0.30,0.62,'#a8743c',0,0.51,0,f); var rim=box(1.98,0.07,0.70,'#c9904f',0,0.68,0,f);
      box(1.72,0.03,0.48,'#4a2e1c',0,0.66,0,f,false);
      [[-0.8,-0.22],[0.8,-0.22],[-0.8,0.22],[0.8,0.22]].forEach(function(q){ box(0.14,0.36,0.14,'#7a4e26',q[0],0.18,q[1],f,false); });
      box(0.14,0.30,0.66,'#8a5a30',-0.98,0.51,0,f,false); box(0.14,0.30,0.66,'#8a5a30',0.98,0.51,0,f,false); box(1.86,0.02,0.02,'#5a3a1c',0,0.58,0.32,f,false); box(1.86,0.02,0.02,'#d9a469',0,0.71,0.35,f,false);
      var gr=sph(1,1,1,'#c19a3e',0,0.595,0,f,false); gr.scale.set(0.86,0.075,0.25); var gr2=sph(1,1,1,'#d9b65c',0,0.615,0,f,false); gr2.scale.set(0.66,0.06,0.18);
      var sdg=new THREE.Group(); f.add(sdg);
      for(var s3=0;s3<20;s3++){ var ax=hash(s3*1.7)*1.64-0.82, az=hash(s3*3.3)*0.44-0.22; sph(0.075,0.05,0.07,['#f0cf7a','#e8c25a','#ffe9a8','#d9a43a','#f5dd94','#c9952c'][s3%6],ax,0.615+hash(s3*5.5)*0.05,az,sdg,false); }
      for(var sd=0;sd<9;sd++){ var sa=sd*2.4; sph(0.04,0.02,0.04,'#d9a43a',Math.cos(sa)*(0.85+sd*0.06),0.012,Math.sin(sa)*(0.34+sd*0.03),f,false); }
      for(var pl2=0;pl2<3;pl2++){ box(1.84,0.015,0.015,'#8a5a2c',0,0.42+pl2*0.09,0.315,f,false); box(1.84,0.015,0.015,'#8a5a2c',0,0.42+pl2*0.09,-0.315,f,false); }
      [[-0.93,-0.3],[0.93,-0.3],[-0.93,0.3],[0.93,0.3]].forEach(function(q){ box(0.08,0.1,0.08,'#5a5a5a',q[0],0.62,q[1],f,false); });
      var gg=mkGauge(); gg.position.set(0,1.35,0); gg.scale.set(1.15,0.48,1); f.add(gg);
      f.userData={bowl:bowl,rim:rim,grain:gr,grain2:gr2,seeds:sdg,gauge:gg,pick:'feeder'}; dyn.add(f); feedG.push(f); [bowl,gr,gr2,rim,gg].forEach(function(m){ m.userData.pick='feeder'; }); }
    for(var j=0;j<4;j++){ var w=new THREE.Group();
      // stylized clay basin on a wooden stand, with a jug-style level column
      var tray=cyl(0.55,0.20,'#b5603c',0,0.10,0,w); box(0.001,0.001,0.001,'#000',0,0,0,w,false); cyl(0.60,0.06,'#d07a4c',0,0.21,0,w); cyl(0.52,0.18,'#8a4a2c',0,0.05,0,w,false);
      cyl(0.565,0.025,'#a0502c',0,0.14,0,w,false); cyl(0.555,0.02,'#c06a42',0,0.05,0,w,false);
      var wat=cyl(0.47,0.03,'#58b4e8',0,0.225,0,w,false); cyl(0.38,0.006,'#bfe8f8',0,0.02,0,wat,false);
      var bt=new THREE.Mesh(GC(),mat('#e0efe8',{transparent:true,opacity:0.4,depthWrite:false})); bt.scale.set(0.22,0.8,0.22); put(bt,0,0.6,0,w,false);
      var lvl=cyl(0.19,1,'#3aa6e8',0,0.3,0,w,false); var capm=cyl(0.25,0.1,'#8a5a30',0,1.04,0,w); cyl(0.3,0.04,'#b9824a',0,1.1,0,w,false);
      [-1,1].forEach(function(sx){ box(0.09,0.8,0.09,'#8a5a30',sx*0.36,0.5,0,w,false); box(0.09,0.08,0.62,'#6a4426',sx*0.36,0.09,0,w,false); }); box(0.8,0.06,0.10,'#b9824a',0,0.9,0,w,false);
      var gg=mkGauge(); gg.position.set(0,1.5,0); w.add(gg);
      w.userData={water:wat,lvl:lvl,gauge:gg}; [tray,wat,bt,lvl,capm,gg].forEach(function(m){ m.userData.pick='water'; }); dyn.add(w); waterG.push(w); }
    for(var p=0;p<4;p++){ var pg=new THREE.Group(); cyl(0.06,0.95,'#8a5a30',0,0.475,0,pg); box(0.9,0.07,0.12,'#b9824a',0,0.95,0,pg); cyl(0.2,0.04,'#6a4426',0,0.02,0,pg); cyl(0.075,0.05,'#6a4426',0,0.7,0,pg,false); box(0.1,0.1,0.15,'#8a5a30',-0.46,0.95,0,pg,false); box(0.1,0.1,0.15,'#8a5a30',0.46,0.95,0,pg,false); box(0.8,0.02,0.1,'#d9a469',0,0.99,0,pg,false); dyn.add(pg); perchG.push(pg); }
    barrelG=new THREE.Group(); var bd=cyl(0.45,1.35,'#6f93b8',0,0.675,0,barrelG); [0.25,0.68,1.1].forEach(function(y){ cyl(0.475,0.08,'#4a6684',0,y,0,barrelG); }); cyl(0.43,0.05,'#9bb6d0',0,1.37,0,barrelG);
    cyl(0.12,0.07,'#d84a3a',0,1.44,-0.12,barrelG,false); cyl(0.05,0.16,'#4a6684',0.34,0.30,0.24,barrelG,false).rotation.z=1.57; sph(0.12,0.07,0.12,'#e8c46a',0.46,0.17,0.24,barrelG,false);
    cyl(0.5,0.05,'#3a4f66',0,0.03,0,barrelG,false);
    box(0.38,1.0,0.05,'#2a2018',0,0.66,0.46,barrelG,false);              // gauge window frame (faces the camera)
    barrelFill=box(0.30,1.0,0.04,'#58c878',0,0.16,0.48,barrelG,false);   // fill, scaled and moved by the level
    for(var tk=0;tk<5;tk++) box(0.14,0.018,0.03,'#f4f0e0',0.22,0.22+tk*0.24,0.48,barrelG,false);
    box(0.5,0.22,0.03,'#f0c040',0,1.25,0.2,barrelG,false).rotation.x=-1.0;
    var bgg=mkGauge(); bgg.position.set(0,1.95,0); bgg.scale.set(1.15,0.46,1); barrelG.add(bgg); barrelG.userData.gauge=bgg;
    // m54: burlap feed sack leaning on the barrel, scoop on the lid, spilled grain (inside barrelG so they move with it)
    var sk=new THREE.Group(); sk.position.set(0.72,0,0.12); sk.rotation.z=-0.32; sk.rotation.y=0.4; barrelG.add(sk);
    sph(0.27,0.36,0.22,'#c8a878',0,0.32,0,sk,false); sph(0.22,0.14,0.18,'#c8a878',0,0.6,0,sk,false);
    sph(0.1,0.07,0.09,'#a8885c',0,0.72,0,sk,false); box(0.07,0.09,0.07,'#8a6c42',0.05,0.76,0,sk,false);
    for(var sg=0;sg<6;sg++) sph(0.03,0.02,0.03,['#f0cf7a','#e8c25a','#d9a43a'][sg%3],0.95+hash(sg*2.3)*0.3,0.02,0.3+hash(sg*4.1)*0.3,barrelG,false);
    box(0.12,0.05,0.12,'#d9d2c0',-0.32,1.45,0.12,barrelG,false); box(0.03,0.03,0.16,'#d9d2c0',-0.32,1.45,0.26,barrelG,false);
    barrelG.traverse(function(o){ if(o.isMesh||o.isSprite) o.userData.pick='sacks'; }); barrelG.position.set(BARREL.x,0,BARREL.z); dyn.add(barrelG); STAT.push({k:'barrel',ar:'برميل العلف',ox:9.3,oy:3.9,x:9.3,y:3.9,r:0.55,h:2.0,g:barrelG,abs:true});
    for(var e=0;e<14;e++){ var eg=sph(0.085,0.11,0.085,'#fff6dc',0,0,0,dyn,true); eg.visible=false; eggPool.push(eg); }
    dirtI=new THREE.InstancedMesh(new THREE.CircleGeometry(0.1,6),new THREE.MeshLambertMaterial({color:'#8a7f66'}),48); dirtI.rotation.x=-Math.PI/2; dirtI.count=0; dyn.add(dirtI);
    selRing=new THREE.Mesh(new THREE.RingGeometry(0.33,0.44,28),new THREE.MeshBasicMaterial({color:'#ffe27a',side:THREE.DoubleSide,transparent:true,opacity:0.9,depthWrite:false})); selRing.rotation.x=-Math.PI/2; selRing.visible=false; dyn.add(selRing);
    // rain
    var rg=new THREE.BufferGeometry(); var pts=new Float32Array(300*6); rg.setAttribute('position',new THREE.BufferAttribute(pts,3)); rainL=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:'#bcd8f0',transparent:true,opacity:0.6})); rainL.frustumCulled=false; rainL.visible=false; scene.add(rainL);
  }
  var rainL, rainPos=[];
  for(var ri=0;ri<300;ri++) rainPos.push([Math.random(),Math.random(),Math.random()]);

  // ---------- pigeon model
  var PAL={ G:{base:'#8d9aab',dk:'#4c5767',lt:'#bcc7d4',head:'#6b7889',bar:'#2b3340',irA:'#2fae8a',irB:'#9a62ad'},
            R:{base:'#c4623f',dk:'#7a3322',lt:'#e58c63',head:'#9a4a32',bar:'#5a2217',irA:'#e0a64c',irB:'#d4684e'},
            W:{base:'#ece5d3',dk:'#c2b8a4',lt:'#ffffff',head:'#f3eee2',bar:'#bdb4a2',irA:null,irB:null} };
  function tintHex(h,k){ var n=parseInt(h.slice(1),16), r=(n>>16)&255,g=(n>>8)&255,b=n&255; r=Math.min(255,Math.max(0,Math.round(r*k))); g=Math.min(255,Math.max(0,Math.round(g*k))); b=Math.min(255,Math.max(0,Math.round(b*k))); return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1); }
  // breed shape table: body scale, leg length, head offsets, upright stance, tail base angle
  var BSHAPE={baladi:{},homer:{sc:0.95,slim:1},roller:{sc:0.9},swallow:{},nun:{sc:0.95},helmet:{sc:0.95},king:{sc:1.18,heavy:1},fantail:{up:1,fan:1,puff:1},magpie:{sc:0.98,slim:1},maltese:{tall:1,slim:1},pouter:{up:1,crop:1,tall:0.5},trumpet:{sc:1.05,puff:1},jacobin:{},roman:{sc:1.12,heavy:1,short:1}};
  function makeBird(b){ LOWSPH=true; try{ return makeBird0(b); } finally { LOWSPH=false; } }
  function makeBird0(b){
    var br=Gen.breedOf(b.g), col=Gen.phenoColor(b.g), pat=Gen.phenoPattern(b.g), B=(BLS.BREEDS&&BLS.BREEDS[br])||{}, SH=BSHAPE[br]||{}, F=B.f||[];
    function has(f){ return F.indexOf(f)>=0; }
    var P=PAL[col]||PAL.G, M=PAL[col==='W'?'G':col]||PAL.G, Wt=PAL.W;
    var k=0.94+Math.floor(hash(b.id*7.7)*5)*0.03;
    function T(c){ return tintHex(c,k); }
    // colour roles; marked breeds (nun, helmet, magpie, swallow) are white with coloured parts
    var C={back:P.base,belly:P.lt,chest:P.lt,rump:P.dk,neck:P.head,head:P.head,wing:P.base,tip:P.dk,tail:P.dk,bar:P.bar,irA:P.irA,irB:P.irB};
    if(has('mk_nun')){ C.back=C.belly=C.chest=C.rump=C.wing=Wt.base; C.tip=Wt.dk; C.neck=C.head=M.base; C.tail=M.dk; C.bar=Wt.dk; C.irA=C.irB=null; }
    else if(has('mk_helmet')){ C.back=C.belly=C.chest=C.rump=C.wing=C.neck=Wt.base; C.tip=Wt.dk; C.head=M.base; C.tail=M.dk; C.bar=Wt.dk; C.irA=C.irB=null; }
    else if(has('mk_magpie')){ C.back=C.belly=C.rump=C.wing=Wt.base; C.tip=Wt.dk; C.neck=C.head=C.chest=M.base; C.tail=M.dk; C.bar=Wt.dk; C.irA=C.irB=null; }
    else if(has('mk_swallow')){ C.back=C.belly=C.chest=C.rump=C.neck=C.head=Wt.base; C.wing=M.base; C.tip=M.dk; C.tail=M.dk; C.bar=M.bar; C.irA=C.irB=null; }
    else if(col==='W'){ C.irA=C.irB=null; }
    var o={id:b.id, root:new THREE.Group(), bodyG:new THREE.Group(), headG:new THREE.Group(), wings:[], px:b.y, pz:b.x, py:b.z, vx:0,vz:0,vy:0, yaw:(b.face>0?0:Math.PI), yawRate:0, step:hash(b.id)*6, blink:2+hash(b.id*3)*4, wA:0.0, wS:0.0, crouch:0, headDown:0, legA:0, tailYaw:0, bank:0, pitch:0, chestK:1, tempo:0.85+hash(b.id*5.3)*0.3, look:hash(b.id*9.1)*20};
    var s=(SH.sc||1)*1.3*(0.96+0.08*hash(b.id*3.1)), lh=SH.tall===1?0.3:SH.tall?0.25:SH.short?0.16:0.2, bodyY=lh+0.16, up=SH.up?1:0;
    var TG=new THREE.Group(); o.tg=TG; o.bodyY=bodyY; o.hx=up?0.22:0.26; o.hy=up?0.33:0.235; o.tailBase=SH.fan?0.95:0.18;
    var R=o.root, BG=o.bodyG, HG=o.headG; R.add(BG); BG.add(TG); BG.position.y=0; o.scaleBreed=s;
    var wd=SH.heavy?1.12:SH.slim?0.9:1;
    // ---- m9: base pigeon ported from the user's pasted model (proportions x0.36, his orange beak/legs, round head, big eye, 5-feather tail), breeds as colour/feature overlays
    var q=0.36;
    o.body=sph(0.75*q,0.48*q*wd,0.42*q*wd,T(C.back),0,bodyY,0,TG);
    sph(0.5*q,0.3*q,0.36*q*wd,T(C.belly),0.04,bodyY-0.07,0,TG);
    o.chest=sph(0.4*q,0.42*q*wd,0.4*q*wd,T(C.chest),0.48*q,bodyY-0.08*q,0,TG);
    if(SH.crop){ o.chest.scale.multiplyScalar(1.5); o.chest.position.y+=0.04; } else if(SH.puff) o.chest.scale.multiplyScalar(1.22);
    o.rump=sph(0.3*q,0.25*q,0.3*q,T(C.rump),-0.5*q,bodyY+0.01,0,TG);
    o.neck=sph(0.25*q,0.4*q,0.25*q,T(C.neck),0.55*q,bodyY+0.32*q,0,TG);
    if(C.irA){ [1,-1].forEach(function(z){ var a=sph(0.07,0.05,0.025,T(C.irA),0.215,bodyY+0.15,z*0.075,TG,false); a.rotation.set(0,z*0.35,-0.3); var c=sph(0.05,0.035,0.02,T(C.irB),0.2,bodyY+0.09,z*0.08,TG,false); c.rotation.set(0,z*0.35,-0.3); }); }
    if(SH.crop){ sph(0.12,0.14,0.13,T(C.chest),0.22,bodyY+0.12,0,TG); }
    // tail: 5 flat feathers (fan: 7)
    o.tail=new THREE.Group(); BG.add(o.tail); o.tail.position.set(-0.65*q,bodyY+0.1*q,0); var nf=SH.fan?7:5;
    nf=SH.fan?11:8;
    for(var tf=0;tf<nf;tf++){ var ang=(tf-(nf-1)/2)*(SH.fan?0.2:0.115), cen=1-Math.abs(tf-(nf-1)/2)/nf; var tl=(0.62+0.06*cen)*q*1.7; var lyr=tf%2;
      fth(tl,(SH.fan?0.2:0.17)*q*1.5,T(lyr?tintHex(C.tail,0.9):C.tail),-0.02*q,0.03*q+lyr*0.012,0,o.tail,Math.PI+ang,-0.04*lyr,true);
      fth(0.2*q*1.7,(SH.fan?0.2:0.17)*q*1.5,T(C.bar||C.tail),-tl*0.8*Math.cos(ang)-0.02*q,0.03*q+lyr*0.012+0.004,-tl*0.8*Math.sin(ang),o.tail,Math.PI+ang,-0.04*lyr,false); }
    sph(0.34*q,0.1*q,0.26*q,T(C.rump),-0.12*q,0.0,0,o.tail,false);
    o.tail.rotation.z=o.tailBase;
    // head: his round head + 5-sided cone beak + white sclera with black pupil
    BG.add(HG); HG.position.set(o.hx,bodyY+o.hy,0);
    o.head=sph(0.38*q,0.35*q,0.35*q,T(C.head),0,0,0,HG);
    // beak: darker hooked upper bill with a pale cere (the fleshy bump with nostrils), lighter lower bill
    var bkU=sph(0.2*q,0.075*q,0.1*q,'#d98a4a',0.42*q,-0.045*q,0,HG,false); bkU.rotation.z=-0.12;
    sph(0.05*q,0.045*q,0.05*q,'#c06a36',0.6*q,-0.075*q,0,HG,false);
    sph(0.11*q,0.055*q,0.085*q,'#f4eee4',0.24*q,0.0,0,HG,false);
    [1,-1].forEach(function(z){ sph(0.018*q,0.014*q,0.02*q,'#7a5a46',0.27*q,0.015*q,z*0.045*q,HG,false); });
    sph(0.17*q,0.04*q,0.075*q,'#e9a468',0.4*q,-0.115*q,0,HG,false);
    sph(0.2*q,0.14*q,0.26*q,T(tintHex(C.head,1.1)),0.12*q,0.12*q,0,HG,false);
    function eye(z){ var ring=sph(0.14*q,0.14*q,0.075*q,'#f1e3cf',0.1*q,0.075*q,z*0.285*q,HG,false); var sc=sph(0.115*q,0.115*q,0.075*q,C.irA?'#f08a2a':'#ffffff',0.115*q,0.08*q,z*0.3*q,HG,false); var pu=sph(0.065*q,0.07*q,0.05*q,'#1d222b',0.14*q,0.08*q,z*0.35*q,HG,false); var hl=sph(0.022*q,0.022*q,0.02*q,'#ffffff',0.168*q,0.105*q,z*0.375*q,HG,false); return [sc,pu]; }
    o.eyes=eye(1).concat(eye(-1));
    // breed features go in a group scaled to the new head size, merged separately
    var FG=new THREE.Group(); HG.add(FG); FG.scale.setScalar(1.3);
    var cs=(br==='roman'||br==='homer'||has('wattle'))?1.7:1; sph(0.032*cs,0.024*cs,0.03*cs,'#f4eee0',0.085,0.0,0,FG,false); if(has('wattle')){ sph(0.03,0.03,0.05,'#efe6d6',0.08,-0.015,0.03,FG,false); sph(0.03,0.03,0.05,'#efe6d6',0.08,-0.015,-0.03,FG,false); }
    if(has('crest')||br==='trumpet'){ for(var cr=0;cr<4;cr++){ var c1=cone(0.03,0.12,T(C.head),-0.05-cr*0.015,0.09-cr*0.005,(cr-1.5)*0.035,FG,false); c1.rotation.z=0.9; } }
    if(has('ruff')){ for(var ru=0;ru<7;ru++){ var ra=ru/7*6.283; sph(0.07,0.1,0.06,T(C.neck),-0.05+Math.cos(ra)*0.02,-0.03+Math.sin(ra)*0.01,Math.sin(ra)*0.12,FG,false); } sph(0.13,0.13,0.13,T(C.neck),-0.06,-0.04,0,FG,false); }
    if(has('rose')){ for(var rs=0;rs<6;rs++){ var rz=rs/6*6.283; var rc=cone(0.016,0.06,T('#f3eee2'),0.03,0.06+Math.sin(rz)*0.05,Math.cos(rz)*0.05,FG,false); rc.rotation.z=-0.6; } }
    // wings: his dark covert + 5 alternating layered feathers, folded along the body (pivot stays at the shoulder for the flap/takeoff code)
    for(var sd=0;sd<2;sd++){ var sg=sd?-1:1; var w=new THREE.Group(); BG.add(w); w.position.set(0.06,bodyY+0.08,sg*0.13);
      var wm=sph(0.19,0.055,0.1,T(C.wing),-0.13,0.005,sg*0.02,w); wm.rotation.z=0.1;
      // flight feathers: 6 secondaries and 8 primaries as tapered leaves, fanning out along the folded wing
      for(var sf=0;sf<6;sf++) fth(0.2+sf*0.012,0.05,T(sf%2?C.wing:tintHex(C.wing,0.92)),-0.1-sf*0.03,-0.004,sg*(0.075-sf*0.012),w,Math.PI+sg*0.02*sf,0.05,true);
      for(var pr=0;pr<8;pr++){ fth(0.2+pr*0.02,0.036,T(pr%2?tintHex(C.tip,1.25):C.tip),-0.19-pr*0.018,-0.01-pr*0.001,sg*(0.012+pr*0.011),w,Math.PI+sg*(0.03+pr*0.032),0.06,true); }
      // covert rows: small overlapping scales, lighter at the shoulder
      for(var cr2=0;cr2<2;cr2++) for(var cc2=0;cc2<5;cc2++){ var cv=sph(0.05,0.012,0.04,T(tintHex(C.wing,cr2?0.86:1.1)),-0.04-cc2*0.05-cr2*0.02,0.045+cr2*0.004,sg*(0.03+cr2*0.025+((cc2%2)?0.012:-0.01)),w,false); cv.rotation.y=sg*0.1; }
      if(pat==='B'&&!has('mk_swallow')){ box(0.035,0.012,0.17,T(C.bar),-0.14,0.058,sg*0.02,w,false); box(0.035,0.012,0.17,T(C.bar),-0.26,0.058,sg*0.02,w,false); }
      else if(C.irA){ for(var cc=0;cc<3;cc++) sph(0.024,0.01,0.024,T(tintHex(C.tip,0.8)),-0.1-cc*0.07,0.062,sg*(0.02+((cc%2)?0.04:-0.02)),w,false); }
      w.userData.sg=sg; o.wings.push(w); }
    // chest feather scallops: two rows of small overlapping scales
    for(var sr=0;sr<2;sr++) for(var sc2=0;sc2<5;sc2++){ var sa=(sc2-2)*0.38; var scl=sph(0.035*1.0,0.02,0.03,T(tintHex(C.chest,sr?0.9:1.08)),0.17+sr*0.03,bodyY-0.07-sr*0.045,Math.sin(sa)*0.1,TG,false); scl.rotation.y=-sa; }
    // legs: tarsus + 3 front toes + 1 back toe; muff = feathered feet; band = coloured ring
    o.legs=[]; var lc='#e88b43'; for(var lg=0;lg<2;lg++){ var sz=lg?-1:1; var lgG=new THREE.Group(); BG.add(lgG); lgG.position.set(0.0,lh,sz*0.06);
      cyl(0.016,lh,lc,0,-lh/2,0,lgG,false); sph(0.045,0.055,0.04,T(C.belly),0.0,0.01,0,lgG,false); sph(0.02,0.02,0.02,'#c9702e',0,-lh,0,lgG,false);
      for(var tt=-1;tt<=1;tt++){ var tb=box(0.075,0.014,0.016,lc,0.04,-lh,tt*0.03,lgG,false); tb.rotation.y=tt*0.4; var cl=cone(0.01,0.03,'#3a2a20',0.085,-lh-0.002,tt*0.05,lgG,false); cl.rotation.z=-1.4; } box(0.045,0.014,0.016,lc,-0.03,-lh,0,lgG,false);
      if(has('muff')){ sph(0.05,0.06,0.04,T(C.rump),0.0,-lh*0.7,0,lgG,false); box(0.1,0.02,0.05,T(C.rump),-0.02,-lh+0.02,0,lgG,false); }
      if(has('band')&&lg===0){ cyl(0.02,0.025,'#e8c040',0,-lh*0.45,0,lgG,false); }
      lgG.userData.len=lh; o.legs.push(lgG); }
    mergeKids(TG); mergeKids(HG); mergeKids(FG); mergeKids(o.tail); o.wings.forEach(mergeKids); o.legs.forEach(mergeKids);
    R.scale.setScalar(s); R.userData.bird=b.id; return o;
  }
  var VCM=new THREE.MeshLambertMaterial({vertexColors:true});
  var SW={value:0}; var VCS=new THREE.MeshLambertMaterial({vertexColors:true});
  VCS.onBeforeCompile=function(sh){ sh.uniforms.uT=SW; sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=vec3(position); float swy=max(0.0,position.y-0.35); float swv=sin(uT*1.7+position.x*0.9+position.z*0.7)*0.012*swy+sin(uT*2.9+position.z*1.3)*0.004*swy; transformed.x+=swv; transformed.z+=swv*0.6;'); };
  function mergeKids(g){
    var pos=[],nor=[],col=[],idx=[],off=0,v=new THREE.Vector3(),nm=new THREE.Matrix3(),kids=g.children.filter(function(c){ return c.isMesh; });
    kids.forEach(function(o){ o.updateMatrix(); var G=o.geometry,P=G.attributes.position,N=G.attributes.normal,c=o.material.color; nm.getNormalMatrix(o.matrix);
      for(var i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(o.matrix); pos.push(v.x,v.y,v.z); v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); nor.push(v.x,v.y,v.z); var gk=1.07-0.15*v.y; col.push(Math.min(1,c.r*gk),Math.min(1,c.g*gk),Math.min(1,c.b*gk)); }
      if(G.index){ for(var j=0;j<G.index.count;j++) idx.push(G.index.getX(j)+off); } else for(var k=0;k<P.count;k++) idx.push(k+off);
      off+=P.count; g.remove(o); });
    if(!kids.length) return;
    var BG=new THREE.BufferGeometry(); BG.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); BG.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); BG.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); BG.setIndex(idx);
    var m=new THREE.Mesh(BG,VCM); m.castShadow=true; m.receiveShadow=false; g.add(m);
  }
  // ---------- shop decorations: each is a code-built model merged into ONE mesh (one draw call). Placed from G.d3 = [{id,k,x,y,rot}] (sim coords).
  var DECOG={}, DEC={}, decRings=[], ringMats={};
  function mergeDeep(g,mt){
    g.updateMatrixWorld(true); var pos=[],nor=[],col=[],idx=[],off=0,v=new THREE.Vector3(),nm=new THREE.Matrix3(),list=[];
    g.traverse(function(o){ if(o.isMesh) list.push(o); });
    list.forEach(function(o){ var G=o.geometry,P=G.attributes.position,N=G.attributes.normal,c=o.material.color; nm.getNormalMatrix(o.matrixWorld);
      for(var i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld); pos.push(v.x,v.y,v.z); v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); nor.push(v.x,v.y,v.z); col.push(c.r,c.g,c.b); }
      if(G.index){ for(var j=0;j<G.index.count;j++) idx.push(G.index.getX(j)+off); } else for(var k=0;k<P.count;k++) idx.push(k+off); off+=P.count; });
    var BG=new THREE.BufferGeometry(); BG.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); BG.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); BG.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); BG.setIndex(idx);
    var m=new THREE.Mesh(BG,mt||VCM); m.castShadow=true; m.receiveShadow=true; var out=new THREE.Group(); out.add(m); return out; }
  function tilt(m,rx,ry,rz){ m.rotation.set(rx||0,ry||0,rz||0); return m; }
  function fronds(p,x,y,z,n,len,c1,c2){ for(var f=0;f<n;f++){ var a=f/n*6.283, pt=0.8-(f%2)*0.2, cx=x,cy=y,cz=z; for(var j=0;j<4;j++){ var dx=Math.cos(a)*Math.cos(pt),dy=Math.sin(pt),dz=Math.sin(a)*Math.cos(pt); var m=new THREE.Mesh(GB(),mat((f+j)%2?c1:c2)); m.scale.set(len,0.03,0.2-j*0.04); m.rotation.order='YZX'; m.rotation.y=-a; m.rotation.z=pt; put(m,cx+dx*len/2,cy+dy*len/2,cz+dz*len/2,p); cx+=dx*len; cy+=dy*len; cz+=dz*len; pt-=0.42; } } }
  function potG(p,x,z,s,col){ cyl(0.26*s,0.34*s,col||'#c8683c',x,0.17*s,z,p); cyl(0.31*s,0.07*s,'#e08a58',x,0.37*s,z,p); cyl(0.26*s,0.03*s,'#4a2e1c',x,0.4*s,z,p); }
  var DECLIST=[
   {k:'rug',ar:'سجادة',en:'Rug',p:180,r:1.1,obs:[],build:function(p){ if(window.BLS_GPT){ var rg=BLS_GPT.rug(); rg.scale.setScalar(1.75); p.add(rg); return; } box(2.0,0.03,1.4,'#b8433a',0,0.015,0,p); box(1.78,0.035,1.18,'#e8c06a',0,0.02,0,p); box(1.5,0.04,0.9,'#2d8a7a',0,0.025,0,p); var d=box(0.7,0.045,0.7,'#f4e2b0',0,0.03,0,p); d.rotation.y=0.785; for(var i=0;i<8;i++){ box(0.04,0.03,0.12,'#f4e2b0',-0.96,0.02,-0.56+i*0.16,p); box(0.04,0.03,0.12,'#f4e2b0',0.96,0.02,-0.56+i*0.16,p); } }},
   {k:'chair',ar:'كرسي',en:'Chair',p:60,r:0.4,obs:[[0,0,0.26]],build:function(p){ box(0.46,0.06,0.44,'#2d8a7a',0,0.42,0,p); box(0.46,0.5,0.05,'#2d8a7a',0,0.7,-0.2,p); box(0.4,0.05,0.04,'#3aa690',0,0.92,-0.2,p); [[-0.2,-0.18],[0.2,-0.18],[-0.2,0.18],[0.2,0.18]].forEach(function(q){ box(0.05,0.4,0.05,'#4a4a52',q[0],0.2,q[1],p); }); }},
   {k:'tea',ar:'طاولة شاي',en:'Tea table',p:90,r:0.8,obs:[[0,0,0.36],[0.62,0.1,0.2],[-0.55,-0.3,0.2]],build:function(p){ cyl(0.36,0.05,'#d8c9a0',0,0.58,0,p); cyl(0.04,0.55,'#6a5a48',0,0.28,0,p); cyl(0.2,0.04,'#6a5a48',0,0.02,0,p); cyl(0.15,0.015,'#c9a23a',0.0,0.62,0,p); [[0.1,0.05],[-0.1,-0.06]].forEach(function(q){ cyl(0.04,0.1,'#e8f0ff',q[0],0.68,q[1],p); cyl(0.032,0.05,'#b8651e',q[0],0.68,q[1],p); }); cyl(0.07,0.1,'#cfd8e0',0.0,0.7,0.12,p); cyl(0.18,0.34,'#c9753f',0.62,0.17,0.1,p); cyl(0.2,0.05,'#e8a23a',0.62,0.36,0.1,p); cyl(0.18,0.34,'#c9753f',-0.55,0.17,-0.3,p); cyl(0.2,0.05,'#e8a23a',-0.55,0.36,-0.3,p); }},
   {k:'laundry',ar:'حبل غسيل',en:'Laundry line',p:120,r:1.4,obs:[[-1.2,0,0.12],[1.2,0,0.12]],build:function(p){ [-1.2,1.2].forEach(function(x){ cyl(0.04,1.9,'#7a6a58',x,0.95,0,p); cyl(0.12,0.06,'#6a6a6a',x,0.03,0,p); }); box(2.4,0.015,0.015,'#e8e0d0',0,1.82,0,p); ['#ff7a7a','#ffffff','#7ab8ff','#ffd45e','#9ad88a'].forEach(function(c,i){ box(0.36,0.5+0.08*(i%2),0.02,c,-0.95+i*0.45,1.52,0,p); if(i%2===0) box(0.12,0.26,0.02,c,-0.95+i*0.45+0.24,1.62,0,p); }); }},
   {k:'crates',ar:'صناديق خشب',en:'Wood crates',p:100,r:0.6,obs:[[0,0,0.5]],build:function(p){ function cr(x,y,z,c){ box(0.7,0.5,0.55,c,x,y+0.25,z,p); box(0.72,0.05,0.57,'#8a5a30',x,y+0.5,z,p); for(var i=0;i<3;i++) box(0.72,0.03,0.58,'#6a4426',x,y+0.12+i*0.17,z,p); } cr(-0.3,0,0,'#c98a4a'); cr(0.45,0,0.1,'#d9a05a'); cr(0.05,0.5,0.05,'#c98a4a'); [['#e6393a',-0.1],['#ff9a2a',0.1],['#e6393a',0.0]].forEach(function(q,i){ sph(0.1,0.1,0.1,q[0],q[1]+i*0.08,1.05+i*0.02,p); }); }},
   {k:'sacks',ar:'شكاير',en:'Burlap sacks',p:80,r:0.6,obs:[[0,0,0.5]],build:function(p){ function sk(x,y,z,c){ sph(0.28,0.38,0.22,c,x,y+0.38,z,p); cyl(0.1,0.1,c,x,y+0.74,z,p); box(0.2,0.03,0.2,'#8a5a30',x,y+0.69,z,p); } sk(-0.28,0,0,'#d8c288'); sk(0.28,0,0.05,'#cdb878'); sk(0,0.72,0.02,'#d8c288'); }},
   {k:'jar',ar:'زير ميّه',en:'Clay water jar',p:140,r:0.5,obs:[[0,0,0.32]],build:function(p){ [[0.2,0.2],[-0.2,0.2],[0,-0.25]].forEach(function(q){ box(0.05,0.55,0.05,'#6a4426',q[0],0.28,q[1],p); }); cyl(0.3,0.05,'#6a4426',0,0.55,0,p); sph(0.34,0.4,0.34,'#c9753f',0,0.98,0,p); sph(0.28,0.1,0.28,'#a85a2a',0,0.78,0,p); cyl(0.2,0.12,'#b8642f',0,1.4,0,p); cyl(0.26,0.04,'#e8d4a8',0,1.47,0,p); cyl(0.04,0.1,'#e8d4a8',0,1.55,0,p); cyl(0.12,0.05,'#4a8ac0',0.34,0.05,0.2,p); }},
   {k:'flowers',ar:'أصيص ورد',en:'Flower pot',p:70,r:0.4,obs:[[0,0,0.3]],build:function(p){ potG(p,0,0,1,'#c8683c'); sph(0.3,0.2,0.3,'#34b83a',0,0.55,0,p); ['#ff6a8a','#ffd45e','#ffffff','#ff9a3d','#d46aff','#ff6a8a'].forEach(function(c,i){ var a=i*1.05; sph(0.09,0.09,0.09,c,Math.cos(a)*0.2,0.7+0.06*(i%3),Math.sin(a)*0.2,p); }); }},
   {k:'palmpot',ar:'نخلة في أصيص',en:'Potted palm',p:200,r:0.8,obs:[[0,0,0.36]],build:function(p){ potG(p,0,0,1.4,'#b85a30'); for(var i=0;i<5;i++) cyl(0.07-i*0.006,0.34,i%2?'#a8794a':'#8a5a30',0.02*i,0.55+i*0.32,0,p); fronds(p,0.08,2.15,0,9,0.42,'#34b83a','#46d04e'); sph(0.09,0.12,0.09,'#d9822b',0.1,2.0,0.08,p); }},
   {k:'bunting',ar:'زينة أعلام',en:'Bunting flags',p:150,r:1.6,obs:[[-1.5,0,0.1],[1.5,0,0.1]],build:function(p){ [-1.5,1.5].forEach(function(x){ cyl(0.04,2.0,'#7a6a58',x,1.0,0,p); cyl(0.12,0.06,'#6a6a6a',x,0.03,0,p); }); box(3.0,0.015,0.015,'#e8e0d0',0,1.9,0,p); var cs=['#e6393a','#ffd45e','#2d8a7a','#ffffff','#4a8ac0','#ff9a3d','#d46aff','#9ad88a','#e6393a','#ffd45e']; cs.forEach(function(c,i){ var x=-1.3+i*0.29; var f=box(0.2,0.26,0.012,c,x,1.76-0.03*Math.sin(i*0.7),0,p); f.rotation.z=0.0; var t=cone(0.1,0.12,c,x,1.58,0,p); t.rotation.x=Math.PI; t.scale.z=0.1; }); }},
   {k:'lights',ar:'لمبات زينة',en:'String lights',p:300,r:1.6,obs:[[-1.5,0,0.1],[1.5,0,0.1]],build:function(p){ [-1.5,1.5].forEach(function(x){ cyl(0.04,2.2,'#4a3a2a',x,1.1,0,p); cyl(0.12,0.06,'#6a6a6a',x,0.03,0,p); }); for(var i=0;i<12;i++){ var x=-1.5+i*0.273, y=2.1-0.28*Math.sin(i/11*3.1416); box(0.28,0.012,0.012,'#2a2018',x+0.136,y-0.01,0,p); sph(0.06,0.08,0.06,['#ffe08a','#ffb347','#fff0b8'][i%3],x,y-0.08,0,p); } }},
   {k:'bench',ar:'دكة خشب',en:'Wood bench',p:160,r:0.9,obs:[[-0.5,0,0.3],[0.5,0,0.3]],build:function(p){ for(var i=0;i<4;i++) box(1.4,0.04,0.1,i%2?'#b9824a':'#c98a4a',0,0.45,-0.16+i*0.11,p); [-0.6,0.6].forEach(function(x){ box(0.07,0.45,0.4,'#6a4426',x,0.22,0,p); box(0.07,0.5,0.06,'#6a4426',x,0.7,-0.2,p); }); for(var j=0;j<3;j++) box(1.4,0.08,0.03,'#c98a4a',0,0.6+j*0.1,-0.2,p); }},
   {k:'lemon',ar:'شجرة ليمون',en:'Lemon tree',p:220,r:0.9,obs:[[0,0,0.4]],build:function(p){ potG(p,0,0,1.5,'#c8683c'); cyl(0.06,0.9,'#8a5a30',0,0.95,0,p); [[0,1.7,0,0.5],[0.3,1.45,0.1,0.34],[-0.3,1.5,-0.05,0.34],[0.05,1.4,0.3,0.3],[0,2.0,0,0.3]].forEach(function(c,i){ sph(c[3],c[3]*0.85,c[3],i%2?'#34b83a':'#46d04e',c[0],c[1],c[2],p); }); for(var i=0;i<6;i++){ var a=i*1.1; sph(0.07,0.09,0.07,'#ffd93a',Math.cos(a)*0.42,1.45+0.12*(i%3),Math.sin(a)*0.4,p); } }},
   {k:'parasol',ar:'شمسية',en:'Parasol',p:250,r:1.1,obs:[[0,0,0.25]],build:function(p){ cyl(0.24,0.1,'#6a6a6a',0,0.05,0,p); cyl(0.035,2.0,'#7a6a58',0,1.0,0,p); var c1=cone(1.15,0.5,'#e6393a',0,2.25,0,p); var c2=cone(1.0,0.46,'#ffffff',0,2.27,0,p); c2.scale.set(0.78,0.5,0.78); var c3=cone(1.15,0.5,'#e6393a',0,2.25,0,p); c3.scale.set(0.45,0.52,0.45); sph(0.05,0.05,0.05,'#7a6a58',0,2.52,0,p); }}
  ];

  function tcyl(rt,rb,h,col,x,y,z,p){ var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,18),mat(col)); put(m,x,y,z,p); return m; }
  function holes(p,y,rad,n,col,w,h,ledge){ for(var i=0;i<n;i++){ var a=i/n*6.283+0.2*y, c=Math.cos(a), s=Math.sin(a); var m=box(0.07,h||0.24,w||0.2,col||'#2a1a10',c*rad,y,s*rad,p); m.rotation.y=-a; if(ledge){ var l=box(0.2,0.035,(w||0.2)+0.08,ledge,c*(rad+0.09),y-(h||0.24)/2-0.02,s*(rad+0.09),p); l.rotation.y=-a; } } }
  function squareHoles(p,y,hw,nx,col,hh){ [[0,1],[0,-1],[1,0],[-1,0]].forEach(function(f){ for(var i=0;i<nx;i++){ var o=(i-(nx-1)/2)*(2*hw/nx*0.9); var m=box(f[0]?0.07:0.2,hh||0.24,f[0]?0.2:0.07,col||'#2a1a10',f[0]?f[0]*hw:o,y,f[1]?f[1]*hw:o,p); box(f[0]?0.2:0.22,0.035,f[0]?0.22:0.2,'#e8d6a8',f[0]?f[0]*(hw+0.08):o,y-(hh||0.24)/2-0.02,f[1]?f[1]*(hw+0.08):o,p); } }); }
  DECLIST.push(
   {k:'tower_clay',ar:'برج حمام طيني تقليدي',en:'Classic clay pigeon tower',p:450,cap:6,tower:1,r:1.3,obs:[[0,0,0.85]],build:function(p){ 
      tcyl(0.95,1.0,0.25,'#b88a5a',0,0.12,0,p); tcyl(0.62,0.9,3.1,'#d9b98a',0,1.75,0,p); tcyl(0.7,0.62,0.12,'#f2e6c8',0,3.35,0,p); tcyl(0.55,0.7,0.35,'#d9b98a',0,3.58,0,p);
      for(var i=0;i<8;i++){ var a=i/8*6.283; box(0.16,0.2,0.16,'#f2e6c8',Math.cos(a)*0.62,3.88,Math.sin(a)*0.62,p); } cone(0.5,0.4,'#c9753f',0,4.0,0,p);
      [0.7,1.2,1.7,2.2,2.7].forEach(function(y,i){ var rad=0.9-(y-0.25)*0.1; holes(p,y,rad,8,'#2a1a10',0.2,0.26,'#f2e6c8'); });
      tcyl(0.64,0.9,0.05,'#f2e6c8',0,0.5,0,p); box(0.07,0.55,0.34,'#4a2e1c',0.98,0.4,0,p); }},
   {k:'tower_round',ar:'برج حمام دائري',en:'Round pigeon tower',p:600,cap:8,tower:1,r:1.3,obs:[[0,0,0.9]],build:function(p){ 
      tcyl(1.0,1.05,0.3,'#a8845a',0,0.15,0,p); tcyl(0.9,0.9,3.0,'#f0e2c4',0,1.8,0,p); tcyl(1.0,1.0,0.1,'#c9753f',0,2.35,0,p); tcyl(1.0,1.0,0.1,'#c9753f',0,3.3,0,p);
      [0.95,1.7,2.65].forEach(function(y){ holes(p,y,0.92,10,'#3a2418',0.22,0.3,'#c9753f'); }); cone(1.15,1.0,'#c9753f',0,3.85,0,p); sph(0.1,0.1,0.1,'#e8c46a',0,4.45,0,p); cyl(0.02,0.35,'#e8c46a',0,4.55,0,p);
      var d=box(0.07,0.7,0.4,'#4a2e1c',0.92,0.65,0,p); }},
   {k:'tower_square',ar:'برج حمام مربع متعدد الأدوار',en:'Square multi-floor tower',p:800,cap:10,tower:1,r:1.4,obs:[[-0.55,-0.55,0.55],[0.55,-0.55,0.55],[-0.55,0.55,0.55],[0.55,0.55,0.55]],build:function(p){ 
      box(2.0,0.3,2.0,'#a8845a',0,0.15,0,p); box(1.8,1.2,1.8,'#e8d4a8',0,0.9,0,p); box(1.95,0.1,1.95,'#c9a46a',0,1.55,0,p); box(1.5,1.1,1.5,'#f0e2c4',0,2.15,0,p); box(1.65,0.1,1.65,'#c9a46a',0,2.75,0,p); box(1.2,1.0,1.2,'#e8d4a8',0,3.3,0,p); box(1.4,0.12,1.4,'#c9753f',0,3.86,0,p);
      squareHoles(p,0.9,0.9,4,'#2a1a10',0.3); squareHoles(p,2.15,0.75,3,'#2a1a10',0.28); squareHoles(p,3.3,0.6,3,'#2a1a10',0.26);
      [[-0.6,-0.6],[0.6,-0.6],[-0.6,0.6],[0.6,0.6]].forEach(function(q){ box(0.14,0.25,0.14,'#c9a46a',q[0],4.0,q[1],p); }); box(0.07,0.7,0.4,'#4a2e1c',0.91,0.65,0,p); }},
   {k:'tower_wood',ar:'برج حمام خشب',en:'Wooden pigeon tower',p:380,cap:5,tower:1,r:1.1,obs:[[-0.4,-0.4,0.18],[0.4,-0.4,0.18],[-0.4,0.4,0.18],[0.4,0.4,0.18]],build:function(p){ 
      [[-0.45,-0.45],[0.45,-0.45],[-0.45,0.45],[0.45,0.45]].forEach(function(q){ box(0.12,1.6,0.12,'#6a4426',q[0],0.8,q[1],p); }); box(1.1,0.1,1.1,'#8a5a30',0,1.5,0,p); box(0.08,0.9,0.08,'#6a4426',0.5,0.45,0.0,p).rotation.x=0.0;
      for(var i=0;i<6;i++) box(0.9,0.05,0.08,'#b9824a',0,0.15+i*0.2,0.55,p).rotation.z=0.0;
      box(1.1,1.0,1.1,'#c98a4a',0,2.1,0,p); for(var j=0;j<5;j++) box(1.12,0.03,1.12,'#9a6a38',0,1.7+j*0.2,0,p);
      squareHoles(p,2.15,0.55,2,'#2a1a10',0.3);
      var r1=box(1.5,0.08,0.9,'#7a4a28',0,2.78,0.34,p); r1.rotation.x=0.55; var r2=box(1.5,0.08,0.9,'#7a4a28',0,2.78,-0.34,p); r2.rotation.x=-0.55; box(1.5,0.06,0.06,'#5a3a20',0,3.12,0,p);
      box(1.1,0.05,0.35,'#8a5a30',0,1.58,0.7,p); box(0.05,0.18,0.3,'#8a5a30',-0.52,1.7,0.7,p); box(0.05,0.18,0.3,'#8a5a30',0.52,1.7,0.7,p); }},
   {k:'tower_modern',ar:'برج حمام حديث',en:'Modern pigeon tower',p:1000,cap:12,tower:1,r:1.4,obs:[[0,0,0.9]],build:function(p){ 
      box(2.0,0.2,2.0,'#4a5560',0,0.1,0,p); [[-0.85,-0.85],[0.85,-0.85],[-0.85,0.85],[0.85,0.85]].forEach(function(q){ box(0.1,3.4,0.1,'#6a7682',q[0],1.9,q[1],p); });
      var cols=['#4aa6d9','#f0b232','#58c878','#e8574a','#d9d9e0','#4aa6d9','#f0b232','#58c878'];
      for(var f=0;f<4;f++){ box(1.7,0.05,1.7,'#8a96a4',0,0.45+f*0.8,0,p); for(var i=0;i<3;i++) for(var j=0;j<3;j++){ if(i===1&&j===1) continue; var c=box(0.45,0.5,0.45,cols[(i*3+j+f)%8],(i-1)*0.55,0.72+f*0.8,(j-1)*0.55,p); box(0.2,0.2,0.05,'#1a1410',(i-1)*0.55,0.72+f*0.8,(j-1)*0.55+0.23,p); box(0.3,0.03,0.12,'#d9d9e0',(i-1)*0.55,0.45+f*0.8+0.02,(j-1)*0.55+0.3,p); } }
      box(2.0,0.1,2.0,'#d9d9e0',0,3.65,0,p).rotation.x=0.12; box(0.1,0.6,0.1,'#6a7682',0,3.95,0,p); var d2=new THREE.Mesh(new THREE.SphereGeometry(0.3,12,6,0,6.283,0,1.15),mat('#f4f4f4')); d2.rotation.x=-0.9; put(d2,0.0,4.15,0.1,p); }}
  );
  DECLIST.forEach(function(d){ DEC[d.k]=d; });
  function makeDecor(k){ var g=new THREE.Group(); DEC[k].build(g); return mergeDeep(g); }
  function syncDecor(G){
    var list=G.d3||[], seen={};
    list.forEach(function(d){ seen[d.id]=1; var o=DECOG[d.id]; if(!o||o.userData.k!==d.k){ if(o){ dyn.remove(o); o.traverse(function(m){ if(m.isMesh) m.geometry.dispose(); }); } if(!DEC[d.k]) return; o=DECOG[d.id]=makeDecor(d.k); o.userData.k=d.k; o.userData.decor=d.id; dyn.add(o); }
      var E=window.BLS_EDIT, lift=(E&&E.on&&E.drag&&E.drag.id==='d'+d.id)?0.22:0; o.position.set(d.y,lift,d.x); o.rotation.y=d.rot||0; });
    Object.keys(DECOG).forEach(function(id){ if(!seen[id]){ var o=DECOG[id]; dyn.remove(o); o.traverse(function(m){ if(m.isMesh) m.geometry.dispose(); }); delete DECOG[id]; } });
  }
  function decorObstacles(){ var G=Sim.G, out=[]; (G.d3||[]).forEach(function(d){ var T=DEC[d.k]; if(!T) return; var c=Math.cos(d.rot||0), s=Math.sin(d.rot||0); T.obs.forEach(function(q){ var X=d.y+q[0]*c+q[1]*s, Z=d.x-q[0]*s+q[1]*c; out.push({x:Z,y:X,r:q[2]}); }); }); return out; }
  function ringMat(c){ return ringMats[c]||(ringMats[c]=new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,transparent:true,opacity:0.85,depthWrite:false,depthTest:false})); }
  function editRings(){
    var E=window.BLS_EDIT, on=!!(E&&E.on), ts=on?E.targets():[];
    for(var i=0;i<Math.max(ts.length,decRings.length);i++){
      var t=ts[i], r=decRings[i];
      if(!t){ if(r) r.visible=false; continue; }
      if(!r){ r=decRings[i]=new THREE.Mesh(new THREE.RingGeometry(0.86,1,32),ringMat('#ffd36a')); r.rotation.x=-Math.PI/2; r.renderOrder=15; dyn.add(r); }
      var isD=E.drag&&E.drag.id===t.id, sel=E.sel===t.id, rad=t.r||0.5;
      r.material=ringMat(isD?(E.drag.bad?'#ff5a4d':'#59d27a'):sel?'#ffffff':'#ffd36a'); r.position.set(t.y,0.05,t.x); r.scale.set(rad+0.12,rad+0.12,1); r.visible=true; }
  }
  BLS.Decor3D={list:DECLIST,byKey:DEC,obstacles:decorObstacles};

  // m13: small coloured finches/parrots inside the aviary, one per animal in G.av (max 14 shown). Idle bob and look-around, a short hop between slots now and then.
  function avMake(k,i){
    var SP=(BLS.SPECIES&&BLS.SPECIES[k])||{body:'#cccccc',head:'#999999',wing:'#888888',beak:'#e0a040',len:8}; var sz=(0.07+SP.len*0.0045)*(SP.big||1);
    var g=new THREE.Group(), B=new THREE.Group(); g.add(B);
    var par=(SP.len>=15||/lovebird|cockatiel|ringneck|grey|budgie/.test(k)), dk=tintHex(SP.wing,0.7), lt=tintHex(SP.body,1.15);
    sph(1.0*sz,0.7*sz,0.6*sz,SP.body,0,0.1*sz,0,B); sph(0.8*sz,0.5*sz,0.5*sz,SP.chest||lt,0.2*sz,-0.12*sz,0,B,false);   // body + paler belly
    sph(0.62*sz,0.62*sz,0.6*sz,SP.head,0.85*sz,0.55*sz,0,B); sph(0.5*sz,0.3*sz,0.5*sz,SP.chest||SP.head,0.55*sz,0.2*sz,0,B,false);
    if(SP.cheek){ sph(0.22*sz,0.2*sz,0.1*sz,SP.cheek,1.0*sz,0.45*sz,0.5*sz,B,false); sph(0.22*sz,0.2*sz,0.1*sz,SP.cheek,1.0*sz,0.45*sz,-0.5*sz,B,false); }
    for(var sc=0;sc<2;sc++) sph(0.16*sz,0.1*sz,0.5*sz,sc%2?lt:SP.body,0.55*sz-sc*0.0,-0.02*sz-sc*0.14*sz,0,B,false);
    // beak
    if(par){ sph(0.36*sz,0.32*sz,0.24*sz,SP.beak,1.42*sz,0.52*sz,0,B,false); var hk=cone(0.17*sz,0.32*sz,SP.beak,1.62*sz,0.38*sz,0,B,false); hk.rotation.z=-Math.PI/2-0.9; sph(0.2*sz,0.1*sz,0.2*sz,tintHex(SP.beak,0.8),1.42*sz,0.32*sz,0,B,false); sph(0.13*sz,0.08*sz,0.2*sz,'#e8e0d0',1.28*sz,0.62*sz,0,B,false); }
    else { var bk=cone(0.17*sz,0.42*sz,SP.beak,1.5*sz,0.5*sz,0,B,false); bk.rotation.z=-Math.PI/2; var bk2=cone(0.13*sz,0.3*sz,tintHex(SP.beak,0.85),1.44*sz,0.42*sz,0,B,false); bk2.rotation.z=-Math.PI/2; }
    // eyes: dark iris, eye ring, highlight
    [1,-1].forEach(function(sg){ sph(0.15*sz,0.15*sz,0.07*sz,par?'#e8e0d0':'#2a2020',1.06*sz,0.68*sz,sg*0.5*sz,B,false); sph(0.095*sz,0.095*sz,0.05*sz,'#0c0c10',1.1*sz,0.68*sz,sg*0.54*sz,B,false); sph(0.03*sz,0.03*sz,0.02*sz,'#ffffff',1.14*sz,0.72*sz,sg*0.57*sz,B,false); });
    // folded wings: 2 rows of layered feathers per side + covert scales
    [1,-1].forEach(function(sg){ for(var wf=0;wf<4;wf++) fthL(0.95*sz*(1-wf*0.03)+0.2*sz*(wf%2),0.22*sz,wf%2?SP.wing:dk,0.35*sz-wf*0.05*sz,0.12*sz-wf*0.012*sz,sg*(0.5*sz-wf*0.012*sz),B,Math.PI+sg*0.05,-0.05-wf*0.01,false); for(var cv=0;cv<2;cv++) sph(0.22*sz,0.1*sz,0.16*sz,SP.wing,0.5*sz-cv*0.17*sz,0.32*sz-cv*0.02*sz,sg*0.46*sz,B,false); });
    // tail: fan of tapered feathers
    var tl=(SP.tail?1.4:1.0)*sz*(SP.len>12?1.8:1), nt=par?4:5; for(var tf=0;tf<nt;tf++){ var ta=(tf-(nt-1)/2)*0.1; fthL(tl*(1-Math.abs(tf-(nt-1)/2)*0.05),0.2*sz,tf%2?(SP.tail||dk):(SP.tail||SP.wing),-0.9*sz,0.0,0,B,Math.PI+ta,0.02,false); }
    // legs + feet
    [1,-1].forEach(function(sg){ box(0.06*sz,0.36*sz,0.06*sz,'#a89078',0.1*sz,-0.62*sz,sg*0.22*sz,B,false); for(var td=0;td<2;td++) box(0.26*sz,0.04*sz,0.04*sz,'#8a7660',0.2*sz,-0.8*sz,sg*0.22*sz+(td-1)*0.06*sz,B,false).rotation.y=(td-1)*0.25; });
    if(SP.crest){ for(var cr=0;cr<4;cr++){ var c1=cone(0.1*sz,0.7*sz-cr*0.1*sz,SP.head,0.75*sz-cr*0.12*sz,1.1*sz,(cr-1.5)*0.1*sz,B,false); c1.rotation.z=0.6+cr*0.12; } }
    mergeKids(B);
    var o={g:g,B:B,sz:sz,slot:null,t:hash(i*3.7+k.length)*5,next:1+hash(i*5.3)*4,from:null,to:null,hop:0};
    return o;
  }
  var AV_SLOTS=[]; (function(){ var ax=12.3,aw=3.4,ad=1.8,az=3.2; for(var i=0;i<6;i++) AV_SLOTS.push({x:ax+0.5+i*(aw-1.0)/5,y:1.18,z:az+ad*0.35}); for(var j=0;j<5;j++) AV_SLOTS.push({x:ax+0.6+j*(aw-1.2)/4,y:1.68,z:az+ad*0.7}); for(var f=0;f<5;f++) AV_SLOTS.push({x:ax+0.5+f*(aw-1.0)/4,y:0.1,z:az+ad*(0.3+0.4*hash(f))}); })();
  function stepAviary(t,dt,G){
    if(!avBG) return; var av=G.av||{}, list=[]; Object.keys(av).sort().forEach(function(k){ for(var i=0;i<av[k]&&list.length<14;i++) list.push([k,i]); });
    var sig=list.map(function(q){ return q[0]+q[1]; }).join(',');
    if(sig!==avSig){ avSig=sig; avList.forEach(function(o){ avBG.remove(o.g); }); avList=list.map(function(q,n){ var o=avMake(q[0],q[1]+n); o.k=q[0]; o.slot=n%AV_SLOTS.length; var sl=AV_SLOTS[(n*3)%AV_SLOTS.length]; o.slot=(n*3)%AV_SLOTS.length; o.g.position.set(sl.x,sl.y,sl.z); o.g.rotation.y=(n%2?0:Math.PI); avBG.add(o.g); return o; }); }
    avList.forEach(function(o,n){ o.t+=dt; var sl=AV_SLOTS[o.slot];
      if(o.hop>0){ o.hop-=dt; var p=1-Math.max(0,o.hop)/0.5, a=o.from,b=o.to; o.g.position.set(a.x+(b.x-a.x)*p,a.y+(b.y-a.y)*p+Math.sin(p*3.14)*0.35,a.z+(b.z-a.z)*p); o.g.rotation.y=Math.atan2(-(b.z-a.z),(b.x-a.x))*1; o.B.rotation.z=-0.3*Math.sin(p*3.14); if(o.hop<=0){ o.g.position.set(b.x,b.y,b.z); o.B.rotation.z=0; } }
      else { o.B.position.y=Math.abs(Math.sin(t*3+n))*0.012*(Math.sin(t*0.5+n)>0.6?1:0.3); o.B.rotation.y=Math.sin(t*0.9+n*2)*0.5*(Math.sin(t*0.4+n)>0?1:0.2); o.next-=dt;
        if(o.next<=0){ o.next=3+hash(n*7+Math.floor(t))*6; var ns=(o.slot+1+Math.floor(hash(n*11+Math.floor(t))*(AV_SLOTS.length-1)))%AV_SLOTS.length; var taken=avList.some(function(q){ return q!==o&&q.slot===ns; }); if(!taken){ o.from={x:sl.x,y:sl.y,z:sl.z}; o.to=AV_SLOTS[ns]; o.slot=ns; o.hop=0.5; } } }
    });
  }
  var birdObjs={}; window.BLS_BIRDS=birdObjs;
  function killBird(o){ dyn.remove(o.root); o.root.traverse(function(m){ if(m.isMesh&&m.geometry&&m.material===VCM) m.geometry.dispose(); }); }
  function stageK(b){ var st=Sim.stageOf(b); return st==='adult'?1:st==='juvenile'?0.76:0.52; }
  function angDiff(a,b){ var d=b-a; while(d>Math.PI) d-=6.283185; while(d<-Math.PI) d+=6.283185; return d; }
  function animBird(o,b,dt,t){
    var st=b.st, R=o.root, k=Math.min(1,dt*10), kk=Math.min(1,dt*6);
    var nx=b.y, nz=b.x, ny=b.z;
    var ivx=(nx-o.px)/Math.max(dt,0.001), ivz=(nz-o.pz)/Math.max(dt,0.001), ivy=(ny-o.py)/Math.max(dt,0.001);
    if(Math.abs(nx-o.px)>3||Math.abs(nz-o.pz)>3){ ivx=ivz=ivy=0; }
    o.vx+=(ivx-o.vx)*Math.min(1,dt*8); o.vz+=(ivz-o.vz)*Math.min(1,dt*8); o.vy+=(ivy-o.vy)*Math.min(1,dt*8);
    o.px=nx; o.pz=nz; o.py=ny;
    var sp=Math.hypot(o.vx,o.vz), fly=(st==='fly'||st==='flock'), nest=(st==='sit'||st==='squabnest'), perch=(st==='perch');
    // heading: movement direction when moving, else the game's facing (lateral) / front when sitting in a nest
    var target=(b.face>0?0:Math.PI);
    if(nest) target=-Math.PI/2; else if(sp>0.12&&!perch) target=Math.atan2(-o.vz,o.vx);
    var d=angDiff(o.yaw,target), yr=d*Math.min(1,dt*(fly?5:9)); o.yaw+=yr; o.yawRate+=((yr/Math.max(dt,0.001))-o.yawRate)*Math.min(1,dt*6);
    // targets per state
    var wS=0, wF=0, crouch=0, hd=0, legA=0, chest=1, pitch=0, bob=0, legsHide=0, headSide=0, headFwd=0;
    if(fly){ var vy=o.vy; wS=1.0; wF=(vy>0.4?1.0:vy<-0.5?0.45:0.8); legsHide=0.8; pitch=Math.max(-0.5,Math.min(0.5,vy*0.12)); crouch=0.2; }
    else if(nest){ crouch=1; legsHide=1; wS=0; }
    else if(perch){ crouch=0.15; }
    else if(st==='walk'){ legA=Math.min(1,sp/1.2)*0.9; o.step+=dt*(3+sp*5.5)*o.tempo; }
    else if(st==='eat'||st==='peck'||st==='drink'){ hd=0.5+0.5*Math.sin(t*(st==='drink'?3.2:7+hash(o.id)*2)); pitch=0.0; }
    else if(st==='preen'){ headSide=1; hd=0.2; }
    else if(st==='coo'){ chest=1.18; headFwd=0.5+0.5*Math.sin(t*5); }
    var landing=(!fly&&o.wasFly&&o.landT>0);
    if(fly) o.landT=0.5; else if(o.landT>0) o.landT-=dt;
    if(fly&&!o.wasFly&&o.py<0.25) o.hopT=0.32;
    if(fly&&!o.wasFly&&o.py<0.25) spawn('dust',o.px,0.08,o.pz,2,{s:0.5,vy:0.25,vx:0.5,g:-0.1,life:0.7,sp:0.25});
    if(!fly&&o.wasFly&&o.py<0.3) spawn('dust',o.px,0.08,o.pz,3,{s:0.55,vy:0.3,vx:0.6,g:-0.1,life:0.8,sp:0.3});
    o.wasFly=fly;
    if(o.landT>0&&!fly){ wS=0.7; wF=0.55; }
    o.wS+=(wS-o.wS)*Math.min(1,dt*(fly?12:7)); o.wA+=(wF-o.wA)*Math.min(1,dt*10);
    o.crouch+=(crouch-o.crouch)*kk; o.headDown+=(hd-o.headDown)*Math.min(1,dt*14); o.legA+=(legA-o.legA)*k; o.pitch+=(pitch-o.pitch)*Math.min(1,dt*6); o.chestK+=(chest-o.chestK)*kk; o.legHide=(o.legHide||0)+(legsHide-(o.legHide||0))*k;
    var flap=Math.sin(t*(fly?17:11)*o.tempo+o.id)*o.wA;
    o.wings.forEach(function(w){ var sg=w.userData.sg; w.rotation.y=sg*(0.03+o.wS*1.25); w.rotation.x=sg*(0.32*(1-o.wS)-(o.wS>0.05?(0.2+flap*0.85)*o.wS:0)); w.rotation.z=0; });
    // legs
    var sw=Math.sin(o.step)*o.legA;
    o.legs[0].rotation.z=sw*0.7; o.legs[1].rotation.z=-sw*0.7;
    o.legs.forEach(function(lg){ lg.visible=o.legHide<0.9; lg.scale.y=1-o.legHide*0.7; });
    // body: breathing, crouch, bob, pitch, bank, tail
    var br=1+0.018*Math.sin(t*2.3*o.tempo+o.id);
    var ys=-0.2*o.crouch*(o.legs[0].userData.len/0.2);
    var walkBob=o.legA>0.05?Math.abs(Math.sin(o.step))*0.018*o.legA:0;
    var hop=0; if(o.hopT>0){ o.hopT-=dt; var hp=1-Math.max(0,o.hopT)/0.32; if(hp<0.3){ ys-=0.06*Math.sin(hp/0.3*1.57); } else { hop=0.16*Math.sin((hp-0.3)/0.7*3.14); } }
    o.bodyG.position.y=ys+walkBob+hop;
    o.tg.scale.set(1+(o.chestK-1)*0.6,br*(1-0.25*o.crouch),1+0.18*o.crouch);
    R.rotation.set(0,0,0); R.rotation.y=o.yaw; 
    o.bodyG.rotation.z=o.pitch+ (o.headDown*0.15); o.bodyG.rotation.x=Math.max(-0.5,Math.min(0.5,-o.yawRate*0.04))*(fly?1.4:0.2);
    o.tailYaw+=((-o.yawRate*0.05)-o.tailYaw)*Math.min(1,dt*6); o.tail.rotation.y=Math.max(-0.5,Math.min(0.5,o.tailYaw)); o.tail.rotation.z=o.tailBase+(fly?0.15+Math.max(0,-o.pitch)*0.3:0)+o.crouch*0.25;
    // head: walk bob, peck, preen, coo
    var ph=(o.step/6.2832)%1; if(ph<0) ph+=1; var tri=ph<0.25?ph/0.25:1-(ph-0.25)/0.75; var hb=(o.legA>0.05)?(tri-0.5)*0.075*o.legA:0;   // m25: pigeon head-bob (fast thrust, slow hold)
    o.headG.position.set(o.hx+hb+headFwd*0.04+o.headDown*0.1,o.bodyY+o.hy-o.headDown*0.3-o.crouch*0.1,0);
    o.headG.rotation.z=-o.headDown*1.0; var lk=(!headSide&&!fly&&!nest&&st!=='eat'&&st!=='peck'&&st!=='drink')?Math.max(0,Math.sin((t+o.look)*0.7))*Math.sin((t+o.look)*2.6)*0.6:0; o.headG.rotation.y=headSide?Math.sin(t*1.8+o.id)*0.9:lk; o.headG.rotation.x=headSide?0.25*Math.sin(t*3):0;
    // m25 idle life: quick glances, head tilt, tail wag, occasional wing shuffle (ground, not flying/nesting/eating)
    if(!fly&&!nest&&st!=='eat'&&st!=='peck'&&st!=='drink'&&!headSide){
      var gl=Math.floor(t*0.8+o.id*1.7), gn=Math.sin(gl*12.9898+o.id)*43758.5453; gn=gn-Math.floor(gn);
      var gk=Math.pow(Math.max(0,Math.sin((t*0.8+o.id*1.7)%1*3.1416)),3);
      if(o.legA<0.05){ o.headG.rotation.y+=(gn-0.5)*0.9*gk; o.headG.rotation.x+=(gn>0.6?1:-0.3)*0.28*gk; o.headG.position.x+=gk*0.02; }
      var tw=Math.pow(Math.max(0,Math.sin(t*0.37+o.id*3.3)),30); o.tail.rotation.y+=Math.sin(t*16+o.id)*0.11*tw;
      var sh=Math.pow(Math.max(0,Math.sin(t*0.29+o.id*2.1)),40); if(sh>0.01&&o.wS<0.05) o.wings.forEach(function(w){ var sg=w.userData.sg; w.rotation.x+=sg*(0.3+Math.sin(t*20)*0.08)*sh; w.rotation.y+=sg*0.25*sh; });
    }
    R.position.set(nx,ny,nz);
  }

  // ---------- particles (hearts, seeds, shells, feathers, confetti) as pooled sprites
  var pool=[], PT={};
  function ptex(kind){ if(PT[kind]) return PT[kind]; var c=document.createElement('canvas'); c.width=c.height=64; var x=c.getContext('2d'); x.translate(32,32);
    if(kind==='heart'){ x.fillStyle='#ff6f8d'; x.strokeStyle='#8a2b48'; x.lineWidth=4; x.beginPath(); x.moveTo(0,22); x.bezierCurveTo(-34,-2,-18,-28,0,-10); x.bezierCurveTo(18,-28,34,-2,0,22); x.fill(); x.stroke(); }
    else if(kind==='star'){ x.fillStyle='#ffd45e'; x.strokeStyle='#a8741a'; x.lineWidth=3; x.beginPath(); for(var i=0;i<10;i++){ var a=i*Math.PI/5-Math.PI/2, r=i%2?9:24; x.lineTo(Math.cos(a)*r,Math.sin(a)*r); } x.closePath(); x.fill(); x.stroke(); }
    else if(kind==='shell'){ x.fillStyle='#fff6dc'; x.strokeStyle='#8a7a5a'; x.lineWidth=3; x.beginPath(); x.moveTo(-18,8); x.lineTo(-8,-12); x.lineTo(2,4); x.lineTo(12,-10); x.lineTo(18,8); x.closePath(); x.fill(); x.stroke(); }
    else if(kind==='feather'){ x.fillStyle='#e9eef5'; x.strokeStyle='#7b8798'; x.lineWidth=3; x.beginPath(); x.ellipse(0,0,8,24,0.6,0,6.3); x.fill(); x.stroke(); }
    else if(kind==='dust'){ var gr=x.createRadialGradient(0,0,2,0,0,26); gr.addColorStop(0,'rgba(214,196,164,0.75)'); gr.addColorStop(1,'rgba(214,196,164,0)'); x.fillStyle=gr; x.beginPath(); x.arc(0,0,26,0,6.3); x.fill(); }
    else { x.fillStyle='#e6b84a'; x.beginPath(); x.ellipse(0,0,10,6,0.5,0,6.3); x.fill(); }
    var t=new THREE.CanvasTexture(c); PT[kind]=t; return t; }
  function spawn(kind,x,y,z,n,o){ o=o||{}; for(var i=0;i<n;i++){ if(pool.length>(window.BLS_PCAP||120)) return; var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:ptex(kind),transparent:true,depthWrite:false})); var s=(o.s||0.3)*(0.8+Math.random()*0.5); sp.scale.set(s,s,1); sp.position.set(x+(Math.random()-0.5)*(o.sp||0.3),y,z+(Math.random()-0.5)*(o.sp||0.3)); sp.userData={vx:(Math.random()-0.5)*(o.vx||0.5),vy:(o.vy||1.0)*(0.6+Math.random()*0.7),vz:(Math.random()-0.5)*(o.vx||0.5),g:o.g||0,life:(o.life||1.3)*(0.7+Math.random()*0.6),t:0}; dyn.add(sp); pool.push(sp); } }
  function stepParts(dt){ for(var i=pool.length-1;i>=0;i--){ var p=pool[i],u=p.userData; u.t+=dt; u.vy-=u.g*dt; p.position.x+=u.vx*dt; p.position.y+=u.vy*dt; p.position.z+=u.vz*dt; p.material.opacity=Math.max(0,1-u.t/u.life); if(u.t>=u.life){ dyn.remove(p); p.material.dispose(); pool.splice(i,1); } } }

  // ---------- camera
  function aspect(){ return W/H; }
  function baseDist(){ var a=aspect(); var halfW=SPAN/2; return Math.max(11,Math.min(30,halfW/(Math.tan(FOV*Math.PI/360)*a))); }
  var CVW=0;
  function applyCam(dt){
    var k=Math.min(1,dt*8);
    if(cam.tx!==null){ CS.gx=cam.tx; CS.gz=cam.ty; if(cam.tz) cam.z+=(cam.tz-cam.z)*0.15; if(Math.abs(CS.tx-cam.tx)<0.02&&Math.abs(CS.tz-cam.ty)<0.02){ cam.tx=null; cam.tz=null; } }
    if(follow&&sel>=0){ var fb=Sim.bird(sel); if(fb){ CS.gx=fb.y; CS.gz=fb.x; } }
    CS.gx=Math.max(-0.5,Math.min(16.5,CS.gx)); CS.gz=Math.max(1.5,Math.min(12,CS.gz));
    cam.z=Math.max(0.9,Math.min(3,cam.z)); CS.gpitch=Math.max(0.3,Math.min(1.2,CS.gpitch));
    CS.tx+=(CS.gx-CS.tx)*k; CS.tz+=(CS.gz-CS.tz)*k; CS.yaw+=(CS.gyaw-CS.yaw)*k; CS.pitch+=(CS.gpitch-CS.pitch)*k;
    CVW+=((window.BLS_CITYVIEW?1:0)-CVW)*Math.min(1,dt*3); window.BLS_CVW=CVW; if(farLOD){ var fv=(CVW>0.04||cam.z<0.96); farLOD.visible=fv; if(farGlow) farGlow.visible=fv; } var tyE=CS.ty-CVW*10; var dist=baseDist()/cam.z*(1+1.1*CVW); CS.dist=dist;
    var cp=Math.cos(CS.pitch);
    camera.position.set(CS.tx+Math.sin(CS.yaw)*cp*dist, tyE+Math.sin(CS.pitch)*dist, CS.tz+Math.cos(CS.yaw)*cp*dist);
    if(camera.position.y<1.4) camera.position.y=1.4; if(camera.position.z>27) camera.position.z=27;
    camera.lookAt(CS.tx,tyE,CS.tz); camera.updateMatrixWorld(); if(window.BLS_FREEZE&&window.BLS_CAMOVR){ var _o=window.BLS_CAMOVR; camera.position.set(_o[0],_o[1],_o[2]); camera.lookAt(_o[3],_o[4],_o[5]); camera.updateMatrixWorld(); }
  }

  // ---------- sky + light by hour
  function lerpC(a,b,t){ return new THREE.Color(a).lerp(new THREE.Color(b),t); }
  function skyAt(h){ var day='#6fd0ff', dawn='#ffb27a', night='#1b2650';
    if(h>=7&&h<=17) return new THREE.Color(day); if(h>=5.5&&h<7) return lerpC(night,dawn,(h-5.5)/1.5).lerp(new THREE.Color(day),Math.max(0,(h-6.3)/0.7)); if(h>17&&h<19.5) return lerpC(day,dawn,Math.min(1,(h-17)/1.2)).lerp(new THREE.Color(night),Math.max(0,(h-18.3)/1.2)); return new THREE.Color(night); }
  function light(h){
    var sc=skyAt(h); scene.background=sc; scene.fog.color.copy(sc);
    var dayF=h<5.5||h>19.5?0:h<7?(h-5.5)/1.5:h>18?(19.5-h)/1.5:1;
    var a=Math.max(0,Math.min(1,(h-6)/12))*Math.PI;
    sun.position.set(8-Math.cos(a)*20,4+Math.sin(a)*18,4+(1-dayF)*0);
    sun.target.position.set(7,0,6); sun.target.updateMatrixWorld();
    var warm=window.BLS_FARM?((h<8||h>16.5)?new THREE.Color('#ffb877'):new THREE.Color('#ffe2b4')):((h<8||h>16.5)?new THREE.Color('#ffc58a'):new THREE.Color('#fff0c8'));
    sun.color.copy(warm); sun.intensity=1.15*dayF;
    hemi.intensity=0.5+0.3*dayF; hemi.color.copy(lerpC('#556a9a',window.BLS_FARM?'#f0e8d4':'#d3ecff',dayF)); hemi.groundColor.copy(lerpC('#2a2f3f','#cfa878',dayF));
    moon.intensity=0.35*(1-dayF);
    lantern.material.color.set(dayF<0.4?'#ffd27a':'#e9d7a0');
    var win=dayF<0.4; if(window.BLS_CITY&&!window.BLS_FARM&&win!==light._cw){ light._cw=win; BLS_CITY.setNight(win); } windowMats.forEach(function(m){ m.emissive=m.emissive||new THREE.Color(); m.emissive.set(win?'#b98c3c':'#000000'); }); if(farGlow) farGlow.children[0].material.color.setScalar(win?1.0:0.62);
    scene.fog.near=22+(window.BLS_CVW||0)*70; scene.fog.far=(window.BLS_FOGFAR||75)+(window.BLS_CVW||0)*110; if(window.BLS_FARM){ scene.fog.near=88+(window.BLS_CVW||0)*40; scene.fog.far=270+(window.BLS_CVW||0)*100; }
  }

  // ---------- main frame
  var last=0, tAcc=0, rainSign='';
  function syncProps(G,t){
    // dishes and drinkers
    var fl=[L.feeder].concat(G.xf||[]), fu=[G.feeder].concat(G.xf||[]); var tier=Math.min(G.fTier||0,4);
    for(var i=0;i<4;i++){ var g=feedG[i]; if(i<fl.length){ g.visible=true; g.position.set(fl[i].y,0,fl[i].x); var u=fu[i]||{}, cap=Math.max(0.01,Sim.feederCap()); var f=Math.max(0,Math.min(1,(u.grain||0)/cap)); var rs=0.8+tier*0.12; g.scale.set(rs,1,rs); g.userData.grain.scale.set(0.84,0.045+f*0.07,0.24); g.userData.grain2.scale.set(0.6,0.035+f*0.055,0.16); g.userData.grain.visible=g.userData.grain2.visible=f>0.01; g.userData.seeds.visible=f>0.01; g.userData.seeds.position.y=f*0.03; setGauge(g.userData.gauge,f,Math.round(f*100)+'%');} else g.visible=false; }
    var wl=[L.water].concat(G.xw||[]), wu=[G.water].concat(G.xw||[]); var wt=Math.min(G.wTier||0,3);
    for(var j=0;j<4;j++){ var w=waterG[j]; if(j<wl.length){ w.visible=true; w.position.set(wl[j].y,0,wl[j].x); var uu=wu[j]||{}, wc=Math.max(1,Sim.waterCap()); var q=Math.max(0,Math.min(1,(uu.amt||0)/wc)); var ws=0.85+wt*0.1; w.scale.set(ws,0.9+wt*0.08,ws); w.userData.lvl.scale.y=Math.max(0.02,0.8*q); w.userData.lvl.position.y=0.15+0.4*q; w.userData.water.visible=q>0.01; setGauge(w.userData.gauge,q,Math.round(q*100)+'%');} else w.visible=false; }
    // barrel level
    var cap2=C.FEED_STOCK_CAP||10, bf=Math.max(0,Math.min(1,(G.feed||0)/cap2)); barrelFill.scale.y=Math.max(0.02,1.0*bf); barrelFill.position.y=0.16+0.5*bf; barrelFill.material=mat(bf>0.35?'#58c878':bf>0.1?'#f0b232':'#e8574a'); setGauge(barrelG.userData.gauge,bf,(G.feed||0).toFixed(1)+' / '+cap2+' kg');
    // perches
    for(var p=0;p<4;p++){ var pg=perchG[p]; var has=(G.perches||[]).indexOf(p)>=0; pg.visible=has; if(has){ var sp=L.perchSpots[p]; pg.position.set(sp[1],0,sp[0]); } }
    // nest doors (closed nests) and eggs
    for(var n=0;n<8;n++){ var closed=n>=G.nestsOpen; nestDoor[n].visible=closed; nestDoor[n].userData.lock.visible=closed; nestStraw[n].visible=!closed; }
    var cnt={}, ei=0; (G.eggs||[]).forEach(function(e){ if(ei>=eggPool.length) return; var idx=cnt[e.nest]=(cnt[e.nest]||0)+1; var np=L.nestPos(e.nest); var m=eggPool[ei++]; m.visible=true; var col=e.nest%4, row=(e.nest/4)|0; m.position.set(NX[col]+(idx%2?0.14:-0.14),NEST_Y[row]+0.12,2.3+0.05*(idx%2?1:-1)); m.material=mat(e.dead?'#a59f90':'#fff6dc'); });
    for(;ei<eggPool.length;ei++) eggPool[ei].visible=false;
    // dirt
    var nd=Math.min(48,((G.dirt||0)*0.75)|0); if(dirtI.count!==nd){ dirtI.count=nd; var mtx=new THREE.Matrix4(); for(var d=0;d<nd;d++){ var u1=hash(d*1.7), v1=hash(d*3.3); mtx.makeTranslation(3.7+u1*7.8,-3.9-v1*7.2,0.03); dirtI.setMatrixAt(d,mtx); } dirtI.instanceMatrix.needsUpdate=true; }
    dirtI.position.set(0,0,0);
  }
  function weather(G,dt){
    var rain=(G.weather==='rain'); if(rain!==rainOn){ rainOn=rain; rainL.visible=rain; }
    if(rainOn){ var pos=rainL.geometry.attributes.position.array, k=0; for(var i=0;i<rainPos.length;i++){ var r=rainPos[i]; r[1]-=dt*(1.6+r[2]); if(r[1]<0) r[1]+=1; var x=CS.tx-8+r[0]*16, y=r[1]*10, z=CS.tz-6+((r[2]*977)%1)*12; pos[k++]=x; pos[k++]=y; pos[k++]=z; pos[k++]=x-0.05; pos[k++]=y-0.5; pos[k++]=z; } rainL.geometry.attributes.position.needsUpdate=true; }
  }
  var fpsAcc=0, fpsN=0;
  function frame(now){ if(window.BLS_PRE) window.BLS_PRE();
    var G=Sim.G; if(!G) return; var dt=Math.min(0.1,Math.max(0.001,(now-last)/1000)); last=now; tAcc+=dt; var t=tAcc;
    applyCam(dt);
    light(Sim.hourOfDay());
    // birds
    var seen={}; G.birds.forEach(function(b){ seen[b.id]=1; var o=birdObjs[b.id]; if(!o){ o=birdObjs[b.id]=makeBird(b); dyn.add(o.root); o.root.position.set(b.y,b.z,b.x); o.px=b.y; o.pz=b.x; o.py=b.z; }
      if(!o.sig){ o.sig=Gen.phenoColor(b.g)+Gen.phenoPattern(b.g)+Gen.breedOf(b.g); } else { var sg=Gen.phenoColor(b.g)+Gen.phenoPattern(b.g)+Gen.breedOf(b.g); if(sg!==o.sig){ killBird(o); o=birdObjs[b.id]=makeBird(b); o.sig=sg; dyn.add(o.root); } }
      var stg=Sim.stageOf(b); if(o.stg!==stg){ o.stg=stg; o.stgK=stageK(b); }
      animBird(o,b,dt,t); var sc=o.scaleBreed*o.stgK; o.root.scale.setScalar(sc); o.root.visible=true; });
    Object.keys(birdObjs).forEach(function(id){ if(!seen[id]){ killBird(birdObjs[id]); delete birdObjs[id]; } });
    // selection ring
    var sb=sel>=0?Sim.bird(sel):null; selRing.visible=!!sb; if(sb){ selRing.position.set(sb.y,0.03,sb.x); var pulse=1+0.06*Math.sin(t*5); selRing.scale.set(pulse,pulse,1); }
    applyLoft(G); syncProps(G,t); syncDecor(G); SW.value=t; stepAviary(t,dt,G); syncStat(G); editRings(); weather(G,dt); stepParts(dt);
    cloudG.forEach(function(g){ g.position.x+=g.userData.sp*dt; if(g.position.x>40) g.position.x=-40; g.updateMatrix(); });
    // couples that coo show hearts now and then (same rule as the 2D scene)
    G.birds.forEach(function(b){ if(b.st==='coo'&&Math.random()<dt*1.2) spawn('heart',b.y,b.z+0.8,b.x,1,{s:0.35,vy:0.8,life:1.5}); });
    renderer.render(scene,camera);
    stats.draw=renderer.info.render.calls; stats.tris=renderer.info.render.triangles; stats.geoms=renderer.info.memory.geometries; stats.tex=renderer.info.memory.textures;
  }

  // ---------- input (pan, pinch zoom + twist, tap pick)
  function toNDC(sx,sy,v){ v.set(sx/W*2-1,-(sy/H)*2+1,0.5); }
  function groundAt(sx,sy){ toNDC(sx,sy,V); V.unproject(camera); V.sub(camera.position).normalize(); if(Math.abs(V.y)<1e-5) return null; var s=-camera.position.y/V.y; if(s<0) return null; return {x:camera.position.x+V.x*s, z:camera.position.z+V.z*s}; }
  function badgePts(){ var out=[], G=Sim.G; G.birds.forEach(function(b){ var o=birdObjs[b.id]; if(o) out.push({t:'p',id:b.id,p:V2.set(b.y,b.z+0.62*o.root.scale.x/0.8+0.25,b.x).clone()}); });
    avList.forEach(function(o,n){ if(o.g&&o.k){ out.push({t:'a',k:o.k,n:n,p:new THREE.Vector3(o.g.position.x,o.g.position.y+0.42*(o.sz||1)+0.1,o.g.position.z)}); } }); return out; }
  function projPt(v){ V2.copy(v).project(camera); return [(V2.x+1)/2*W,(1-V2.y)/2*H,V2.z]; }
  var QL={low:{dpr:0.8,shadow:0,map:1024,fog:50,pcap:30,fps:30},medium:{dpr:1,shadow:1,map:1024,fog:65,pcap:70,fps:45},high:{dpr:2,shadow:1,map:2048,fog:80,pcap:120,fps:0}};
  function setQuality(q){ var c=QL[q]||QL.medium; if(window.BLS_GRADE) BLS_GRADE.set(q!=='low'); var mobile=/Android|iPhone|iPad/i.test(navigator.userAgent); if(!renderer) return null;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,c.dpr)); renderer.setSize(W,H);
    if(sun){ sun.castShadow=!!c.shadow; if(c.shadow&&sun.shadow.mapSize.x!==c.map){ sun.shadow.mapSize.set(c.map,c.map); if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null; } } }
    scene.traverse(function(o){ if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){ m.needsUpdate=true; }); } });
    window.BLS_FOGFAR=c.fog; window.BLS_PCAP=c.pcap; window.BLS_FPSCAP=c.fps; return c; }
  function toScreen(wx,wy,wz){ V2.set(wy,wz||0,wx).project(camera); return [(V2.x+1)/2*W,(1-V2.y)/2*H]; }
  function gridAt(sx,sy){ var g=groundAt(sx,sy); return g?{x:g.z,y:g.x}:{x:0,y:0}; }
  function pick(sx,sy){
    var G=Sim.G, best=null, bd=1e9, zoomPx=Math.max(20,34*cam.z*(22/Math.max(8,CS.dist))*1.0);
    G.birds.forEach(function(b){ var o=birdObjs[b.id]; if(!o) return; var s=toScreen(b.x,b.y,b.z+0.3*o.root.scale.x/0.8), r=Math.max(24,0.5*o.root.scale.x*H/ (CS.dist*Math.tan(FOV*Math.PI/360)*2)*1.05)+8; var d=Math.hypot(s[0]-sx,s[1]-sy); if(d<r&&d<bd){ bd=d; best={type:'bird',id:b.id}; } });
    if(best) return best;
    toNDC(sx,sy,V); ray.setFromCamera({x:V.x,y:V.y},camera);
    var hits=ray.intersectObjects(nestG.concat(feedG,waterG,[barrelG],[aviaryG]),true);
    for(var i=0;i<hits.length;i++){ var o2=hits[i].object; while(o2){ if(o2.userData){ if(o2.userData.nest!==undefined&&nestG.indexOf(o2)>=0) return {type:'nest',n:o2.userData.nest}; if(o2.userData.pick) return {type:o2.userData.pick}; if(o2.userData.aviary) return {type:'aviary'}; } o2=o2.parent; } }
    var g=groundAt(sx,sy); if(g){ var gx=g.z, gy=g.x; if(L.walkable(gx,gy)) return {type:'ground',x:gx,y:gy}; }
    return null;
  }
  function attach(el){
    var ptrs={}, moved=false, start=null, lastD=0, lastA=null;
    function pts(){ return Object.keys(ptrs).map(function(k){ return ptrs[k]; }); }
    el.style.touchAction='none';
    el.addEventListener('pointerdown',function(e){ el.setPointerCapture(e.pointerId); ptrs[e.pointerId]={x:e.clientX,y:e.clientY}; if(pts().length===1){ moved=false; start={x:e.clientX,y:e.clientY}; } else { moved=true; lastD=0; lastA=null; } cam.tx=null; });
    el.addEventListener('pointermove',function(e){ var p=ptrs[e.pointerId]; if(!p) return; var ps=pts();
      if(ps.length===1){ var dx=e.clientX-p.x, dy=e.clientY-p.y; if(!moved&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>8) moved=true; if(moved){ follow=false; var iv=window.BLS_CAMINV?-1:1; dx*=iv; dy*=iv; var m=2*CS.dist*Math.tan(FOV*Math.PI/360)/H*(window.BLS_CAMSENS||1); var sy=Math.sin(CS.yaw), cy=Math.cos(CS.yaw); CS.gx-= (dx*cy - dy*sy*Math.sin(CS.pitch)*0)*m*1.0; CS.gz-= (dx*(-sy) + dy*cy/Math.max(0.35,Math.sin(CS.pitch)))*m*1.0; CS.gx-=dy*sy/Math.max(0.35,Math.sin(CS.pitch))*m; } p.x=e.clientX; p.y=e.clientY; }
      else if(ps.length>=2){ p.x=e.clientX; p.y=e.clientY; var d=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y), a=Math.atan2(ps[1].y-ps[0].y,ps[1].x-ps[0].x); var zr=lastD?d/lastD:1; if(lastD){ zr=Math.max(0.93,Math.min(1.07,zr)); cam.z=Math.max(0.9,Math.min(3,cam.z*zr)); } lastD=d; if(lastA!==null){ var da=angDiff(lastA,a); if(Math.abs(zr-1)<0.012&&Math.abs(da)<0.25) CS.gyaw=Math.max(-0.7,Math.min(0.7,CS.gyaw-da*0.8)); } lastA=a; } });
    function up(e){ var was=ptrs[e.pointerId]; delete ptrs[e.pointerId]; lastD=0; lastA=null; if(was&&!moved&&Object.keys(ptrs).length===0){ var hit=pick(e.clientX,e.clientY); if(BLS.UI) BLS.UI.onPick(hit); } }
    el.addEventListener('pointerup',up); el.addEventListener('pointercancel',function(e){ delete ptrs[e.pointerId]; lastD=0; lastA=null; });
    el.addEventListener('wheel',function(e){ e.preventDefault(); cam.z=Math.max(0.9,Math.min(3,cam.z*(e.deltaY<0?1.1:0.9))); },{passive:false});
  }

  // ---------- public API (same surface the UI and the v-modules use)
  function resize(){ W=window.innerWidth; H=window.innerHeight; if(!renderer) return; renderer.setSize(W,H); camera.aspect=W/H; camera.updateProjectionMatrix(); }
  function init(){
    var mobile=/Android|iPhone|iPad/i.test(navigator.userAgent);
    // m48: antialias + pixel ratio follow the stored quality (high = antialias on, dpr up to 2)
    var _q0='medium'; try{ var _c0=JSON.parse(localStorage.getItem('bls3d_cfg')||'null'); if(_c0&&_c0.q) _q0=_c0.q; }catch(e){}
    renderer=new THREE.WebGLRenderer({antialias:_q0==='high'||!mobile,powerPreference:'high-performance',alpha:false});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,_q0==='high'?2:(mobile?1.5:2))); window.BLS_RENDERER=renderer;
    renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.outputEncoding=THREE.sRGBEncoding; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
    renderer.domElement.id='game3d'; renderer.domElement.style.cssText='position:fixed;inset:0;width:100%;height:100%;display:block;z-index:0';
    var old=document.getElementById('game'); if(old) old.style.display='none';
    document.body.insertBefore(renderer.domElement,document.body.firstChild);
    scene=new THREE.Scene(); scene.background=new THREE.Color('#86cdf2'); scene.fog=new THREE.Fog('#86cdf2',26,80); window.BLS_SCENE=scene;
    camera=new THREE.PerspectiveCamera(FOV,W/H,0.5,window.BLS_FARM?420:140);
    hemi=new THREE.HemisphereLight('#d3ecff','#cfa878',0.85); scene.add(hemi);
    sun=new THREE.DirectionalLight('#ffe2b0',1.15); sun.castShadow=true; sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048); var sc=sun.shadow.camera; sc.left=-11; sc.right=11; sc.top=10; sc.bottom=-10; sc.near=1; sc.far=70; sun.shadow.bias=-0.0006; sun.shadow.radius=2.5; sun.shadow.normalBias=0.03; scene.add(sun); scene.add(sun.target);
    moon=new THREE.DirectionalLight('#7f9bd6',0.0); moon.position.set(-6,14,6); scene.add(moon);
    buildWorld(); buildProps(); if(window.BLS_TEX3D){ BLS_TEX3D.apply(world); BLS_TEX3D.apply(dyn); }
    window.addEventListener('resize',resize); resize(); attach(renderer.domElement);
    cam.z=1; CS.gyaw=0; CS.gpitch=0.84; CS.gx=4.8; CS.gz=5.6; CS.tx=4.8; CS.tz=5.6;
  }
  function fx(kind,b){
    if(kind==='spark'){ for(var i=0;i<30;i++) spawn('star',CS.tx+(Math.random()-0.5)*8,1+Math.random()*3,CS.tz+(Math.random()-0.5)*6,1,{s:0.3,vy:0.5,vx:0.2,life:1.4}); return; }
    if(!b) return; var x=b.y,y=b.z,z=b.x;
    if(kind==='heart') spawn('heart',x,y+0.8,z,3,{s:0.32,vy:0.9,life:1.5});
    else if(kind==='hatch'){ spawn('shell',x,y+0.3,z,8,{s:0.2,vy:2.2,vx:2,g:5,life:1.1}); spawn('star',x,y+0.4,z,10,{s:0.22,vy:2.4,vx:2.2,g:4,life:1.2}); }
    else if(kind==='feather') spawn('feather',x,y+0.5,z,5,{s:0.22,vy:0.5,vx:0.8,g:0.5,life:1.8});
    else if(kind==='seed') spawn('seed',x,y+0.15,z,4,{s:0.12,vy:0.8,vx:0.6,g:3,life:0.8});
  }
  function focus(wx,wy,wz,z){ if(!home) home={x:CS.gx,y:CS.gz,z:cam.z}; cam.tx=wy; cam.ty=wx; if(z) cam.tz=Math.min(z*1.3,2.2); }
  function restore(){ if(home){ cam.tx=home.x; cam.ty=home.y; cam.tz=home.z; home=null; } follow=false; }
  function center(){ home=null; cam.tx=4.8; cam.ty=5.6; cam.tz=1; CS.gyaw=0; CS.gpitch=0.84; follow=false; }
  function watchSky(){ home=null; follow=false; cam.tx=6.5; cam.ty=3.0; cam.tz=0.8; CS.gpitch=0.3; setTimeout(function(){ CS.gpitch=0.84; },6000); }
  BLS.OBST=OBST; BLS.Scene={ statics:STAT, statObstacles:statObstacles, Port2:null, init:init, frame:frame, rebuild:function(){}, restore:restore, fx:fx, watchSky:watchSky, focus:focus, center:center, cam:cam, fitZoom:function(){ return 1; },
    select:function(id){ sel=id; if(id<0) follow=false; }, setFollow:function(v){ follow=v; }, isFollow:function(){ return follow; }, get sel(){ return sel; },
    toScreen:toScreen, setQuality:setQuality, badgePts:badgePts, projPt:projPt, pick:pick, gridAt:gridAt, particles:function(){ return {live:pool.length,cap:120,spawn:function(){}}; }, stats:stats, is3D:true, camState:CS };
  // 2D particle burst of the old scene is not used in 3D; keep the DOM effects (coins, level card)
  if(BLS.FX){ BLS.FX.burst=function(kind){ if(kind==='spark') fx('spark'); }; BLS.FX.draw=function(){}; }
})();
