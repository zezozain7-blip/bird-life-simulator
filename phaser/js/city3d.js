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
          var arch=((c+f+seed)%3===0), FC=(f%2)?'#fffaf0':'#f3e3bd';
          bx(p,0.95,1.3,0.06,'#1d2c3c',x,yc,0.03);                                   // dark reveal (looks inset)
          bx(p,0.12,1.5,0.2,FC,x-0.5,yc,0.1); bx(p,0.12,1.5,0.2,FC,x+0.5,yc,0.1);   // jambs
          bx(p,1.12,0.12,0.2,FC,x,yc-0.69,0.1);
          var gl=bx(p,0.78,1.18,0.06,'#36506a',x,yc,0.07); gl.userData.glow=((c*7+f*13+seed*5)%10<4)?2:1;
          if(arch){ bx(p,1.12,0.12,0.2,FC,x,yc+0.69,0.1); var ar=cy(p,0.4,0.4,0.08,'#36506a',x,yc+0.62,0.07,14); ar.rotation.x=1.5708; ar.userData.glow=gl.userData.glow; var ar2=cy(p,0.56,0.56,0.14,FC,x,yc+0.62,0.04,14); ar2.rotation.x=1.5708; bx(p,0.14,0.18,0.26,'#d9c59a',x,yc+1.0,0.12); }
          else { bx(p,1.3,0.14,0.3,'#e9d7b6',x,yc+0.76,0.14); bx(p,1.14,0.1,0.22,FC,x,yc+0.68,0.1); }  // lintel
          bx(p,0.05,1.18,0.1,FC,x,yc,0.1); bx(p,0.78,0.05,0.1,FC,x,yc+0.08,0.1); // mullion + transom
          bx(p,1.3,0.1,0.34,'#e9d7b6',x,yc-0.8,0.16); bx(p,1.1,0.12,0.16,'#cdb98f',x,yc-0.9,0.1); // sill + apron
          if((c+f+seed)%3!==1){ bx(p,0.3,1.3,0.06,SH[k],x-0.7,yc,0.1); bx(p,0.3,1.3,0.06,SH[k],x+0.7,yc,0.1); } // shutters
          if(f%2===1&&(c+seed)%2===0){ // balcony with railing, plant
            bx(p,1.7,0.14,0.75,'#f1e2c0',x,yc-0.75,0.42); bx(p,1.7,0.05,0.04,SH[(k+2)%6],x,yc-0.2,0.78);
            for(var r=0;r<7;r++) bx(p,0.04,0.5,0.04,SH[(k+2)%6],x-0.75+r*0.25,yc-0.45,0.78);
            bx(p,0.2,0.3,0.4,'#d9c59a',x-0.6,yc-0.95,0.3); bx(p,0.2,0.3,0.4,'#d9c59a',x+0.6,yc-0.95,0.3); bx(p,1.74,0.05,0.06,SH[(k+2)%6],x,yc-0.18,0.8); bx(p,0.3,0.18,0.22,'#c8683c',x+0.5,yc-0.6,0.62); sp(p,0.2,'#34b83a',x+0.5,yc-0.4,0.62,0.8); }
          else if((c*3+f+seed)%5===0) bx(p,0.55,0.4,0.36,'#d8dde3',x+0.0,yc-0.95,0.24); // AC unit
        }
      } else { // ground floor: shopfronts + entrance
        for(var c2=0;c2<cols;c2++){ var x2=-W/2+cw*(c2+0.5);
          if(c2===((cols/2)|0)){ bx(p,1.5,2.2,0.14,'#fff3d6',x2,yc-0.1,0.06); bx(p,1.1,1.9,0.16,'#6a3f22',x2,yc-0.25,0.08); bx(p,0.12,0.12,0.2,'#e8b83a',x2+0.35,yc-0.3,0.12); bx(p,1.6,0.14,0.8,'#d9c9a0',x2,-14.0,0.4); cy(p,0.5,0.5,0.08,'#e8b83a',x2,yc+1.0,0.12,12).rotation.x=1.5708; }
          else { bx(p,1.7,1.7,0.12,'#fff3d6',x2,yc-0.1,0.05); bx(p,1.5,1.45,0.14,(c2%2)?'#9fd0e8':'#ffe9b0',x2,yc-0.15,0.07); var aw=bx(p,1.8,0.08,0.8,AW[(c2+seed)%6],x2,yc+0.75,0.45); aw.rotation.x=0.45; bx(p,1.8,0.3,0.05,AW[(c2+seed)%6],x2,yc+0.58,0.82); bx(p,1.5,0.2,0.04,'#fff',x2,yc-0.95,0.1); }
        }
      }
    }
    var PH=NF*FH+0.4, PY=YTOP-PH/2+0.2;
    for(var pc=0;pc<=cols;pc++){ var px=-W/2+cw*pc; if(pc>0&&pc<cols&&((pc+seed)%2)) continue; bx(p,0.34,PH,0.22,'#f3e2b8',px,PY,0.11); bx(p,0.44,0.2,0.3,'#e2cf9f',px,YTOP-0.5,0.13); bx(p,0.44,0.24,0.3,'#e2cf9f',px,YTOP-PH+0.3,0.13); }
    for(var qf=0;qf<NF;qf++){ bx(p,0.55,0.34,0.26,'#e9d3a3',-W/2+0.05,YTOP-0.8-qf*FH,0.14); bx(p,0.55,0.34,0.26,'#e9d3a3',W/2-0.05,YTOP-0.8-qf*FH-FH*0.5,0.14); }
    for(var bf=1;bf<NF;bf++) bx(p,W+0.1,0.18,0.3,'#f6e7bf',0,YTOP-bf*FH+0.05,0.15);   // floor bands
    bx(p,W+0.6,0.14,0.62,'#e6d0a0',0,YTOP-0.06,0.28);   // cornice shelf
    for(var dn=0;dn<cols*2;dn++) bx(p,0.18,0.16,0.18,'#d9c08a',-W/2+0.3+dn*(W-0.6)/(cols*2-1),YTOP-0.2,0.5); // dentils
    bx(p,W+0.3,0.3,0.4,'#fff0c8',0,YTOP-0.2,0.15); // cornice under the parapet
  }
  function car(p,x,z,c,rot){ var g=new THREE.Group();
    bx(g,1.95,0.4,0.92,c,0,0.38,0); bx(g,0.5,0.22,0.86,c,0.62,0.62,0); bx(g,1.0,0.36,0.82,c,-0.2,0.8,0);   // body, hood, cabin
    bx(g,0.9,0.28,0.86,'#bfe0ee',-0.2,0.82,0); bx(g,0.04,0.3,0.7,'#bfe0ee',0.3,0.8,0).rotation.z=-0.5; bx(g,0.92,0.04,0.7,c,-0.2,1.0,0);
    bx(g,0.06,0.12,0.18,'#fff4b0',0.99,0.42,0.3); bx(g,0.06,0.12,0.18,'#fff4b0',0.99,0.42,-0.3); bx(g,0.06,0.1,0.18,'#d9302a',-0.99,0.42,0.3); bx(g,0.06,0.1,0.18,'#d9302a',-0.99,0.42,-0.3);
    bx(g,0.08,0.1,0.96,'#3a3d44',1.0,0.22,0); bx(g,0.08,0.1,0.96,'#3a3d44',-1.0,0.22,0);
    [[-0.62,0.46],[0.62,0.46],[-0.62,-0.46],[0.62,-0.46]].forEach(function(w){ var m=cy(g,0.2,0.2,0.14,'#202228',w[0],0.2,w[1],10); m.rotation.x=1.5708; var h=cy(g,0.09,0.09,0.16,'#b9bec8',w[0],0.2,w[1]*1.02,8); h.rotation.x=1.5708; });
    g.position.set(x,YST,z); g.rotation.y=rot||0; p.add(g); }
  function lamp(p,x,z,rot){ var dx=Math.cos(rot),dz=Math.sin(rot); cy(p,0.16,0.2,0.3,'#3a3f48',x,YST+0.2,z,8); cy(p,0.05,0.07,3.3,'#4a4f58',x,YST+1.8,z,8);
    bx(p,0.8,0.07,0.07,'#4a4f58',x+dx*0.4,YST+3.45,z+dz*0.4); bx(p,0.07,0.3,0.07,'#4a4f58',x+dx*0.1,YST+3.3,z+dz*0.1).rotation.z=0.5;
    bx(p,0.36,0.1,0.26,'#3a3f48',x+dx*0.8,YST+3.46,z+dz*0.8); bx(p,0.28,0.1,0.2,'#ffe27a',x+dx*0.8,YST+3.38,z+dz*0.8); }
  function wire(p,x1,y1,z1,x2,y2,z2,c){ var dx=x2-x1,dy=y2-y1,dz=z2-z1,L=Math.sqrt(dx*dx+dy*dy+dz*dz); var m=bx(p,0.035,0.035,L,c||'#23252b',(x1+x2)/2,(y1+y2)/2,(z1+z2)/2); m.lookAt(new THREE.Vector3(x2,y2,z2)); }
  function sag(p,x1,y1,z1,x2,y2,z2,d){ var N=4,px=x1,py=y1,pz=z1; for(var i=1;i<=N;i++){ var t=i/N,qx=x1+(x2-x1)*t,qy=y1+(y2-y1)*t-Math.sin(t*Math.PI)*d,qz=z1+(z2-z1)*t; wire(p,px,py,pz,qx,qy,qz); px=qx;py=qy;pz=qz; } }
  function pole(p,x,z){ cy(p,0.09,0.13,6.2,'#6b5a48',x,YST+3.1,z,8); bx(p,1.5,0.1,0.1,'#5a4a3a',x,YST+5.8,z); bx(p,1.0,0.08,0.08,'#5a4a3a',x,YST+5.2,z); [-0.65,0,0.65].forEach(function(o){ cy(p,0.04,0.04,0.14,'#d8dde3',x+o,YST+5.95,z,6); }); }
  function planter(p,x,z,i){ bx(p,0.9,0.4,0.4,'#b5683c',x,YST+0.3,z); bx(p,0.96,0.06,0.46,'#d98a56',x,YST+0.52,z); for(var k=0;k<4;k++) sp(p,0.17,['#3ab04a','#52c85a','#2f9a3c','#6ad86a'][(k+i)%4],x-0.33+k*0.22,YST+0.68+(k%2)*0.05,z,1.0); }
  function roofProps(p,x,y,z,w,d,seed){ // water tank on legs, AC, antenna, bulkhead, dish
    bx(p,w+0.2,0.25,d+0.2,'#efe2c0',x,y+0.12,z); // parapet cap
    var side=(seed%2)?1:-1;
    bx(p,1.0,1.1,1.0,'#e6d3a8',x-side*w*0.3,y+0.8,z-d*0.2); bx(p,1.1,0.1,1.1,'#b9a478',x-side*w*0.3,y+1.4,z-d*0.2); bx(p,0.3,0.5,0.06,'#6a3f22',x-side*w*0.3,y+0.55,z-d*0.2+0.52);
    var tx=x+side*w*0.22; [[-0.3,-0.3],[0.3,-0.3],[-0.3,0.3],[0.3,0.3]].forEach(function(o){ bx(p,0.06,0.8,0.06,'#6b6f78',tx+o[0],y+0.6,z+o[1]); }); cy(p,0.5,0.5,0.9,seed%3?'#3b4a5e':'#c9611f',tx,y+1.45,z,12); cy(p,0.45,0.2,0.3,'#2a3646',tx,y+2.05,z,12); cy(p,0.5,0.5,0.06,'#222a36',tx,y+1.2,z,12);
    bx(p,0.6,0.4,0.4,'#d8dde3',x+side*w*0.05,y+0.45,z+d*0.28); cy(p,0.16,0.16,0.04,'#7a8088',x+side*w*0.05+0.15,y+0.66,z+d*0.28+0.2,8).rotation.x=1.57;
    cy(p,0.03,0.03,2.2,'#6b6f78',x-side*w*0.4,y+1.3,z+d*0.2,5); bx(p,0.8,0.03,0.03,'#6b6f78',x-side*w*0.4,y+2.0,z+d*0.2); bx(p,0.55,0.03,0.03,'#6b6f78',x-side*w*0.4,y+1.65,z+d*0.2);
    var ds=sp(p,0.28,'#e8ebee',x+side*w*0.38,y+0.7,z+d*0.15,0.5); ds.rotation.x=-1.0; cy(p,0.02,0.02,0.5,'#6b6f78',x+side*w*0.38,y+0.45,z+d*0.15,5); }
  function tree(p,x,z,i){ cy(p,0.1,0.14,1.1,'#7a4a28',x,YST+0.6,z); sp(p,0.75,['#34b83a','#46d04e','#2a9a32'][i%3],x,YST+1.7,z,1.1); sp(p,0.5,'#5ede62',x+0.3,YST+2.1,z+0.1); }
  function person(p,x,z,c){ cy(p,0.1,0.13,0.55,c,x,YST+0.45,z); sp(p,0.1,'#e8b894',x,YST+0.85,z); cy(p,0.06,0.06,0.3,'#3a4252',x,YST+0.1,z); }
  var VCM=new THREE.MeshLambertMaterial({vertexColors:true});
  function mergeOwn(g,glow){ g.updateMatrixWorld(true); var list=[]; g.traverse(function(o){ if(o.isMesh&&(!!o.userData.glow)===!!glow) list.push(o); });
    if(glow) return mergeList(list,true);
    // m25: split the solid city into 14-unit grid chunks so the renderer can frustum-cull what is off-screen (was one 44k-tri mesh that always drew)
    var cells={}, grp=new THREE.Group(); list.forEach(function(o){ var k=Math.floor(o.matrixWorld.elements[12]/14)+','+Math.floor(o.matrixWorld.elements[14]/14); (cells[k]||(cells[k]=[])).push(o); });
    Object.keys(cells).forEach(function(k){ var m=mergeList(cells[k],false); m.frustumCulled=true; m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox(); grp.add(m); }); return grp; }
  function mergeList(list,glow){ var pos=[],nor=[],col=[],idx=[],off=0,v=new THREE.Vector3(),nm=new THREE.Matrix3();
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
      bx(g,0.28,h,0.2,'#fff0c8',x-w/2,YST+h/2,23.5); bx(g,0.28,h,0.2,'#fff0c8',x+w/2,YST+h/2,23.5);   // corner pilasters
      for(var fl=0;fl<h/2.5-1;fl++){ var wy=YST+3.3+fl*2.5; bx(g,w+0.1,0.12,0.26,'#fff0c8',x,wy-0.75,23.5);
        for(var cl=0;cl<2;cl++){ var wx=x-w/4+cl*w/2; bx(g,0.95,1.3,0.08,'#fff6e2',wx,wy,23.46); bx(g,0.72,1.08,0.08,'#1d2c3c',wx,wy,23.42); bx(g,0.64,1.0,0.06,'#36506a',wx,wy,23.38).userData.glow=((b*3+fl*5+cl*7)%10<4)?2:1; bx(g,0.05,1.0,0.1,'#fff6e2',wx,wy,23.34); bx(g,1.05,0.1,0.3,'#e9d7b6',wx,wy-0.7,23.36); bx(g,1.05,0.12,0.26,'#e9d7b6',wx,wy+0.7,23.38);
          if((b+fl+cl)%4===0){ bx(g,1.2,0.12,0.7,'#f1e2c0',wx,wy-0.76,23.15); bx(g,1.2,0.04,0.04,SH[(b+cl)%6],wx,wy-0.3,22.82); for(var r=0;r<5;r++) bx(g,0.03,0.4,0.03,SH[(b+cl)%6],wx-0.5+r*0.25,wy-0.5,22.82); } } }
      bx(g,w*0.8,0.1,0.8,AW[b%6],x,YST+2.4,23.2).rotation.x=0.4; for(var st=0;st<4;st++) bx(g,w*0.2,0.11,0.82,'#fff',x-w*0.3+st*w*0.2,YST+2.41,23.2).rotation.x=0.4; bx(g,w*0.7,1.5,0.1,'#ffe9b0',x,YST+1.0,23.45); bx(g,w*0.5,0.4,0.12,'#2a2e36',x,YST+3.0,23.4);
      bx(g,w+0.2,0.35,5.2,'#e9d7b6',x,YST+h+0.3,26); roofProps(g,x,YST+h+0.45,26,w,4.4,b); }
    // utility poles and wires along the front street and the far side
    var PX=[-4,6,16]; PX.forEach(function(px){ pole(g,px,14.2); pole(g,px,22.9); });
    for(var wi=0;wi<PX.length-1;wi++){ [-0.65,0,0.65].forEach(function(o){ sag(g,PX[wi]+o,YST+5.95,14.2,PX[wi+1]+o,YST+5.95,14.2,0.5); sag(g,PX[wi]+o,YST+5.95,22.9,PX[wi+1]+o,YST+5.95,22.9,0.5); }); }
    [-0.4,0.4].forEach(function(o){ PX.forEach(function(px){ sag(g,px+o,YST+5.2,14.2,px+o,YST+5.2,22.9,0.6); }); });
    // kerbs, manholes, planters, bollards
    bx(g,34,0.26,0.16,'#8a8272',8,YST+0.1,14.7); bx(g,34,0.26,0.16,'#8a8272',8,YST+0.1,21.75); bx(g,0.16,0.26,20,'#8a8272',17.0,YST+0.1,6); bx(g,0.16,0.26,20,'#8a8272',-0.95,YST+0.1,6);
    for(var mh=0;mh<3;mh++) cy(g,0.4,0.4,0.03,'#2e3038',2+mh*9,YST+0.03,19.4,12);
    for(var pl=0;pl<4;pl++) planter(g,3+pl*5.6,13.5,pl);
    for(var bo=0;bo<6;bo++){ cy(g,0.07,0.07,0.5,'#e8b83a',-2.5+bo*5.5,YST+0.4,15.0,6); }
    bx(g,1.4,0.1,0.4,'#8a5a30',11.5,YST+0.5,13.5); bx(g,1.4,0.3,0.06,'#8a5a30',11.5,YST+0.75,13.3); bx(g,0.08,0.45,0.35,'#3a3f48',10.9,YST+0.25,13.5); bx(g,0.08,0.45,0.35,'#3a3f48',12.1,YST+0.25,13.5);
    var gm=mergeOwn(g,true); gm.name='cityGlow'; gm.frustumCulled=false; world.add(gm); glowMesh=gm; setNight(nightState);
    var m=mergeOwn(g); m.name='city'; world.add(m); return m;
  }
  window.BLS_CITY={build:build,setNight:setNight};
})();
