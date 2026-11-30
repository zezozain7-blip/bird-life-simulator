// m17: the building under the user's roof + streets. Code-built, ONE merged mesh (vertex colours), same Stylized 3D look.
(function(){
  var cache={}; function M(c){ return cache[c]||(cache[c]=new THREE.MeshLambertMaterial({color:c})); }
  var G0=new THREE.BoxGeometry(1,1,1);
  function bx(p,w,h,d,c,x,y,z){ var m=new THREE.Mesh(G0,M(c)); m.scale.set(w,h,d); m.position.set(x,y,z); p.add(m); return m; }
  function cy(p,rt,rb,h,c,x,y,z,s){ var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,s||8),M(c)); m.position.set(x,y,z); p.add(m); return m; }
  function sp(p,r,c,x,y,z,sy){ var m=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),M(c)); m.position.set(x,y,z); m.scale.y=sy||1; p.add(m); return m; }
  var SH=['#2f9e5a','#d9402f','#1f7fa8','#f2a31b','#8a4fc9','#2f9e5a'], AW=['#e0364a','#1fa6c4','#ffb81c','#3fbf6a','#a05ad8','#ff7f50'];
  var YTOP=-0.5, YST=-14.2, FH=2.7, NF=5;
  // facade in local coords: width W centred on x=0, face at z=0 looking +z, floors from YTOP down
  function facade(p,W,cols,seed){
    var cw=W/cols;
    for(var f=0;f<NF;f++){
      var yc=YTOP-1.45-f*FH;
      if(f<NF-1){
        bx(p,W,0.12,0.22,'#fff3d6',0,yc+1.35,0.1);
        for(var c=0;c<cols;c++){ var x=-W/2+cw*(c+0.5), k=(c+f+seed)%6;
          bx(p,1.05,1.45,0.12,'#fffaf0',x,yc,0.04);                       // frame
          bx(p,0.85,1.25,0.14,'#36506a',x,yc,0.06).userData.glow=((c*7+f*13+seed*5)%10<4)?2:1;                       // glass
          bx(p,0.04,1.25,0.16,'#fffaf0',x,yc,0.08); bx(p,0.85,0.04,0.16,'#fffaf0',x,yc+0.1,0.08);
          bx(p,1.2,0.1,0.28,'#e9d7b6',x,yc-0.78,0.14);                   // sill
          if((c+f+seed)%3!==1){ bx(p,0.3,1.3,0.06,SH[k],x-0.7,yc,0.1); bx(p,0.3,1.3,0.06,SH[k],x+0.7,yc,0.1); } // shutters
          if(f%2===1&&(c+seed)%2===0){ // balcony with railing, plant
            bx(p,1.7,0.14,0.75,'#f1e2c0',x,yc-0.75,0.42); bx(p,1.7,0.05,0.04,SH[(k+2)%6],x,yc-0.2,0.78);
            for(var r=0;r<7;r++) bx(p,0.04,0.5,0.04,SH[(k+2)%6],x-0.75+r*0.25,yc-0.45,0.78);
            bx(p,0.3,0.18,0.22,'#c8683c',x+0.5,yc-0.6,0.62); sp(p,0.2,'#34b83a',x+0.5,yc-0.4,0.62,0.8); }
          else if((c*3+f+seed)%5===0) bx(p,0.55,0.4,0.36,'#d8dde3',x+0.0,yc-0.95,0.24); // AC unit
        }
      } else { // ground floor: shopfronts + entrance
        for(var c2=0;c2<cols;c2++){ var x2=-W/2+cw*(c2+0.5);
          if(c2===((cols/2)|0)){ bx(p,1.5,2.2,0.14,'#fff3d6',x2,yc-0.1,0.06); bx(p,1.1,1.9,0.16,'#6a3f22',x2,yc-0.25,0.08); bx(p,0.12,0.12,0.2,'#e8b83a',x2+0.35,yc-0.3,0.12); bx(p,1.6,0.14,0.8,'#d9c9a0',x2,-14.0,0.4); cy(p,0.5,0.5,0.08,'#e8b83a',x2,yc+1.0,0.12,12).rotation.x=1.5708; }
          else { bx(p,1.7,1.7,0.12,'#fff3d6',x2,yc-0.1,0.05); bx(p,1.5,1.45,0.14,(c2%2)?'#9fd0e8':'#ffe9b0',x2,yc-0.15,0.07); var aw=bx(p,1.8,0.08,0.8,AW[(c2+seed)%6],x2,yc+0.75,0.45); aw.rotation.x=0.45; bx(p,1.8,0.3,0.05,AW[(c2+seed)%6],x2,yc+0.58,0.82); bx(p,1.5,0.2,0.04,'#fff',x2,yc-0.95,0.1); }
        }
      }
    }
    bx(p,W+0.3,0.3,0.4,'#fff0c8',0,YTOP-0.2,0.15); // cornice under the parapet
  }
  function car(p,x,z,c,rot){ var g=new THREE.Group(); bx(g,1.9,0.45,0.9,c,0,0.4,0); bx(g,1.0,0.4,0.8,'#cfe6f2',-0.1,0.8,0); [[-0.6,0.4],[0.6,0.4],[-0.6,-0.4],[0.6,-0.4]].forEach(function(w){ var m=cy(g,0.2,0.2,0.16,'#2a2a30',w[0],0.2,w[1],8); m.rotation.x=1.5708; }); g.position.set(x,YST,z); g.rotation.y=rot||0; p.add(g); }
  function lamp(p,x,z,rot){ cy(p,0.05,0.07,3.2,'#4a4f58',x,YST+1.6,z); bx(p,0.7,0.06,0.06,'#4a4f58',x+Math.cos(rot)*0.3,YST+3.2,z+Math.sin(rot)*0.3); sp(p,0.14,'#ffe27a',x+Math.cos(rot)*0.6,YST+3.1,z+Math.sin(rot)*0.6); }
  function tree(p,x,z,i){ cy(p,0.1,0.14,1.1,'#7a4a28',x,YST+0.6,z); sp(p,0.75,['#34b83a','#46d04e','#2a9a32'][i%3],x,YST+1.7,z,1.1); sp(p,0.5,'#5ede62',x+0.3,YST+2.1,z+0.1); }
  function person(p,x,z,c){ cy(p,0.1,0.13,0.55,c,x,YST+0.45,z); sp(p,0.1,'#e8b894',x,YST+0.85,z); cy(p,0.06,0.06,0.3,'#3a4252',x,YST+0.1,z); }
  var VCM=new THREE.MeshLambertMaterial({vertexColors:true});
  function mergeOwn(g,glow){ g.updateMatrixWorld(true); var pos=[],nor=[],col=[],idx=[],off=0,v=new THREE.Vector3(),nm=new THREE.Matrix3(),list=[];
    g.traverse(function(o){ if(o.isMesh&&(!!o.userData.glow)===!!glow) list.push(o); });
    list.forEach(function(o){ var G=o.geometry,P=G.attributes.position,N=G.attributes.normal,c=o.material.color; nm.getNormalMatrix(o.matrixWorld);
      for(var i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld); pos.push(v.x,v.y,v.z); v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); nor.push(v.x,v.y,v.z); col.push(c.r,c.g,c.b); }
      for(var j=0;j<G.index.count;j++) idx.push(G.index.getX(j)+off); off+=P.count; });
    var lit=[]; if(glow) list.forEach(function(o){ for(var i=0;i<o.geometry.attributes.position.count;i++) lit.push(o.userData.glow===2?1:0); }); var BG=new THREE.BufferGeometry(); BG.userData.lit=lit; BG.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); BG.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); BG.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); BG.setIndex(idx);
    return new THREE.Mesh(BG,glow?new THREE.MeshBasicMaterial({vertexColors:true}):VCM); }
  var glowMesh=null, nightState=false;
  function setNight(n){ nightState=!!n; if(!glowMesh) return; var A=glowMesh.geometry.attributes.color, lit=glowMesh.geometry.userData.lit, a=A.array;
    for(var i=0;i<lit.length;i++){ var r,g2,b; if(!nightState){ r=0.21;g2=0.31;b=0.42; } else if(lit[i]){ r=1;g2=0.78;b=0.36; } else { r=0.07;g2=0.1;b=0.19; } a[i*3]=r;a[i*3+1]=g2;a[i*3+2]=b; }
    A.needsUpdate=true; }
  function build(world,merge){
    var g=new THREE.Group();
    // building body under the roof (slab covers x -1..17, z 0.4..13)
    bx(g,17.8,13.7,12.4,'#ffcf94',8,(YTOP+YST)/2,6.7);
    var f=new THREE.Group(); facade(f,17.4,9,0); f.position.set(8,0,12.9); g.add(f);
    var r=new THREE.Group(); facade(r,12.0,6,2); r.rotation.y=Math.PI/2; r.position.set(16.9,0,6.7); g.add(r);
    var l=new THREE.Group(); facade(l,12.0,6,4); l.rotation.y=-Math.PI/2; l.position.set(-0.9,0,6.7); g.add(l);
    // street level: asphalt, sidewalks, lane marks
    bx(g,110,0.3,90,'#4d5260',8,YST-0.15,10);
    bx(g,34,0.2,1.7,'#b9ab8f',8,YST+0.05,13.85); bx(g,1.7,0.2,20,'#b9ab8f',17.85,YST+0.05,6); bx(g,1.7,0.2,20,'#b9ab8f',-1.85,YST+0.05,6);
    bx(g,34,0.2,1.7,'#b9ab8f',8,YST+0.05,22.6);
    bx(g,34,0.05,0.12,'#f4f4f0',8,YST+0.02,14.75); bx(g,34,0.05,0.12,'#f4f4f0',8,YST+0.02,21.7);
    for(var i=-12;i<30;i+=2.4) bx(g,1.1,0.03,0.14,'#ffd23f',i,YST+0.02,18.2);
    for(var j=-12;j<24;j+=2.4){ bx(g,0.14,0.03,1.1,'#ffd23f',22.4,YST+0.02,j); bx(g,0.14,0.03,1.1,'#ffd23f',-5.4,YST+0.02,j); }
    bx(g,1.7,0.2,40,'#b9ab8f',19.0+0.0,YST+0.05,-4); 
    // crosswalk
    for(var z=0;z<7;z++) bx(g,0.8,0.03,0.4,'#fff',5.0+z*0.8,YST+0.02,16.3+((z%2)?0:0)).scale.set(0.8,0.03,2.2);
    // parked cars, lamps, trees, people
    var cc=['#e0364a','#ffd23f','#2a9fd9','#46d04e','#f4f4f0','#ff8a3d','#8a4fc9'];
    for(var c=0;c<7;c++) car(g,-3+c*3.1+(c%2)*0.6,15.4,cc[c],0);
    for(var c3=0;c3<4;c3++) car(g,20.4,-1+c3*3.8,cc[(c3+3)%7],1.5708);
    for(var q=0;q<5;q++){ lamp(g,-2+q*5.2,14.4,-1.5708); tree(g,0.6+q*5.2,13.7,q); }
    for(var q2=0;q2<3;q2++){ lamp(g,17.6,0+q2*5,0); tree(g,17.9,2.5+q2*5,q2); }
    var pc=['#e0364a','#2f9e5a','#f2a31b','#1f7fa8','#8a4fc9','#ff7f50'];
    for(var pp=0;pp<10;pp++) person(g,-1+pp*1.9+(pp%3)*0.3,13.9+(pp%2)*0.5,pc[pp%6]);
    // opposite side of the street: colourful shop blocks
    var bc=['#ff9f8a','#7fd6c2','#ffd27a','#9fd0ff','#c9a6ff','#ffb36b','#b5e08a','#ff8fb0'];
    for(var b=0;b<9;b++){ var w=3.2+((b*7)%3)*0.5, h=5+((b*5)%4)*3.2, x=-10+b*4.0; bx(g,w,h+14.2-0.0,5,bc[b%8],x,YST+(h)/2+0.0,26); bx(g,w+0.2,0.3,5.2,'#fff0c8',x,YST+h,26);
      for(var fl=0;fl<h/2.5-1;fl++) for(var cl=0;cl<2;cl++) bx(g,0.8,1.1,0.1,'#36506a',x-w/4+cl*w/2,YST+3.3+fl*2.5,23.45).userData.glow=((b*3+fl*5+cl*7)%10<4)?2:1;
      bx(g,w*0.8,0.1,0.8,AW[b%6],x,YST+2.4,23.2).rotation.x=0.4; bx(g,w*0.7,1.5,0.1,'#ffe9b0',x,YST+1.0,23.45); }
    var gm=mergeOwn(g,true); gm.name='cityGlow'; gm.frustumCulled=false; world.add(gm); glowMesh=gm; setNight(nightState);
    var m=mergeOwn(g); m.name='city'; m.frustumCulled=false; world.add(m); return m;
  }
  window.BLS_CITY={build:build,setNight:setNight};
})();
