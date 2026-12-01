/* m36: farm setting (3D build only). Ground: painted grass/soil/yard texture plus real geometry (bed borders, furrow ridges, tufts, flowers, stones).
   Everything is code-drawn. Off with ?city=1 (the old city scene is still in the code). */
(function(){
  window.BLS_FARM = !/[?&]city=1(&|$)/.test(location.search);
  var X0=-1, W=18, Z0=0.4, D=12.6;
  // soil beds (scene x, z, w, d). Outside the bird walking area so nothing clips.
  var BEDS=[];
  var YARD=[3.0,2.6,8.9,9.3]; // x,z,w,d packed-earth yard under the walking area
  function hash(n){ var x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); }
  function px(x){ return (x-X0)/W; } function pz(z){ return (z-Z0)/D; }
  function paint(){
    var cw=1024, ch=720, cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; var c=cv.getContext('2d');
    function U(x){ return px(x)*cw; } function V(z){ return pz(z)*ch; }
    // farm yard ground: packed earth with grass patches, wheel ruts, straw and pebbles (no paving)
    // m46: grass ground. It used to be flat sand-yellow (#b39362) with grass patches; now the base is grass with
    // tone variation, worn dirt where the flock actually walks, and short blades. No yellow plate anywhere.
    c.fillStyle='#6f9438'; c.fillRect(0,0,cw,ch);
    for(var g2=0;g2<320;g2++){ c.globalAlpha=0.10+hash(g2)*0.20; c.fillStyle=['#5f8430','#7ea63c','#688c34','#87ae46','#57792c'][g2%5]; c.beginPath(); c.ellipse(hash(g2*2.1)*cw,hash(g2*4.9)*ch,24+hash(g2)*80,16+hash(g2*3)*52,hash(g2)*3,0,6.283); c.fill(); }
    c.globalAlpha=1;
    for(var bl=0;bl<2600;bl++){ var bx3=hash(bl*1.3)*cw, by3=hash(bl*2.9)*ch; c.globalAlpha=0.16+hash(bl*3.7)*0.22; c.fillStyle=['#7ea63c','#5f8430','#8fb446','#4f7028'][bl%4]; c.fillRect(bx3,by3,1.5,3+hash(bl*5.1)*4); }
    c.globalAlpha=1;
    var dirtC=['#a8865a','#9a7a4c','#b39362','#8a6d44'];
    function worn(cx,cz,rx,rz,n){ for(var d=0;d<n;d++){ var a=hash(d*3.1+cx*1.7)*6.283, rr=Math.sqrt(hash(d*5.7+cz*2.3)); c.globalAlpha=0.18+hash(d*7.3)*0.26; c.fillStyle=dirtC[d%4]; c.beginPath(); c.ellipse(U(cx)+Math.cos(a)*rr*rx*cw/W,V(cz)+Math.sin(a)*rr*rz*ch/D,5+hash(d)*13,4+hash(d*2)*10,hash(d)*3,0,6.283); c.fill(); } }
    worn(9.6,6.4,2.6,2.2,180); worn(5.0,6.9,2.0,1.8,150); worn(3.3,2.6,1.8,1.0,100); worn(8.0,12.4,4.2,1.2,90); worn(7.0,4.6,3.5,1.6,120);
    c.globalAlpha=1;
    for(var sp=0;sp<900;sp++){ var sx2=hash(sp*1.7)*cw, sy2=hash(sp*3.9)*ch; c.globalAlpha=0.18+hash(sp)*0.22; c.fillStyle=['#8a6a42','#d8c39a','#b9a074'][sp%3]; c.fillRect(sx2,sy2,2+hash(sp)*5,1+hash(sp*2)*3); }
    for(var pb=0;pb<160;pb++){ c.globalAlpha=0.5; c.fillStyle=pb%2?'#b9ad98':'#9a8e78'; c.beginPath(); c.ellipse(hash(pb*6.1)*cw,hash(pb*8.3)*ch,2+hash(pb)*4,1.5+hash(pb*2)*3,0,0,6.283); c.fill(); }
    c.globalAlpha=1;
    function rr(x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
    // soil beds with furrows
    BEDS.forEach(function(b){ var x=U(b[0]),y=V(b[1]),w=b[2]*(cw/W),h=b[3]*(ch/D);
      c.fillStyle='#2e1d12'; rr(x-8,y-8,w+16,h+16,6); c.fill(); c.fillStyle='#4a3020'; rr(x,y,w,h,5); c.fill();
      var nf=Math.floor(b[3]/0.34); for(var f=0;f<nf;f++){ var fy=y+10+f*(h-16)/nf; c.fillStyle='rgba(25,14,8,.55)'; c.fillRect(x+4,fy+9,w-8,5); c.fillStyle='rgba(150,105,70,.35)'; c.fillRect(x+4,fy,w-8,3); }
      for(var s=0;s<300;s++){ c.fillStyle=s%2?'rgba(255,220,170,.16)':'rgba(15,8,4,.3)'; c.fillRect(x+hash(s*1.1+b[0])*w,y+hash(s*2.3+b[1])*h,2,2); } });
    var t=new THREE.CanvasTexture(cv); t.anisotropy=4; t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; t.encoding=THREE.sRGBEncoding; return t;
  }

  // ---------- crops in the beds (stage 3): leaf-card plants in growth stages
  function cropGeo(){ if(cropGeo.g) return cropGeo.g; var g=new THREE.BufferGeometry();
    var v=[-1,0,0, 0.1,0.05,-0.55, 0,0.16,0, -1,0,0, 0,0.16,0, 0.1,0.05,0.55, 1,0,0, 0,0.16,0, 0.1,0.05,-0.55, 1,0,0, 0.1,0.05,0.55, 0,0.16,0];
    g.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); g.computeVertexNormals(); return (cropGeo.g=g); }
  var LM={}; function lmat(c){ return LM[c]||(LM[c]=new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide})); }
  function crops(H){
    var box=H.box, cyl=H.cyl, cone=H.cone;
    var LG=cropGeo();
    function leaf(par,c,x,y,z,len,yaw,tilt){ var m=new THREE.Mesh(LG,lmat(c)); m.scale.set(len,len,len*0.55); m.position.set(x,y,z); m.rotation.order='YZX'; m.rotation.y=yaw; m.rotation.z=tilt; m.castShadow=false; par.add(m); return m; }
    var KINDS=['leafy','tomato','wheat','carrot'];
    var BEDS2=[];
    var STAGE=[3,2,3,2];
    BEDS2.forEach(function(b,bi){ var kind=KINDS[bi], st=STAGE[bi], g=new THREE.Group(); H.world.add(g);
      var x0=b[0]+0.22, x1=b[0]+b[2]-0.22, z0=b[1]+0.2, z1=b[1]+b[3]-0.2;
      var rows=Math.max(2,Math.round(b[3]/0.55)), cols=Math.max(3,Math.round(b[2]/0.42));
      var gc=['#3f7a24','#4f8f2c','#356a1e','#5a9a34','#2f6220'];
      for(var r=0;r<rows;r++) for(var c2=0;c2<cols;c2++){
        var px=x0+(x1-x0)*(cols>1?c2/(cols-1):0.5), pz=z0+(z1-z0)*(rows>1?r/(rows-1):0.5);
        px+=(hash(bi*31+r*7+c2*3)-0.5)*0.1; pz+=(hash(bi*17+r*5+c2*11)-0.5)*0.1;
        var grow=st===3?1:(0.5+hash(r*3+c2)*0.25), col=gc[(r+c2)%5];
        if(kind==='wheat'){ var hh=0.55*grow+0.25; for(var k=0;k<4;k++){ var ax=px+(hash(k+r*3+c2)-0.5)*0.12, az=pz+(hash(k*2+r+c2*3)-0.5)*0.12; box(0.03,hh,0.03,'#b79a3e',ax,0.2+hh/2,az); if(st===3){ box(0.05,0.16,0.05,'#e0c25a',ax,0.2+hh+0.06,az); } } }
        else if(kind==='leafy'){ for(var l=0;l<5;l++){ var ya=l/5*6.283+hash(r+c2)*2; leaf(g,l%2?'#4f8f2c':'#3f7a24',px,0.2+0.1*grow,pz,0.32*grow+0.12,ya,0.7); } box(0.16,0.1*grow,0.16,'#5a9a34',px,0.24,pz); }
        else if(kind==='tomato'){ box(0.04,0.7*grow+0.2,0.04,'#8a6a46',px,0.2+(0.7*grow+0.2)/2,pz); for(var l2=0;l2<6;l2++){ leaf(g,col,px,0.3+l2*0.11*grow+0.05,pz,0.26, l2*1.05, 0.55); } if(st===3) for(var t=0;t<3;t++){ var tm=new THREE.Mesh(new THREE.SphereGeometry(0.055,6,5),lmat('#c8402c')); tm.position.set(px+Math.cos(t*2.1)*0.11,0.32+t*0.12,pz+Math.sin(t*2.1)*0.11); g.add(tm); } }
        else { for(var l3=0;l3<4;l3++){ leaf(g,col,px,0.24,pz,0.24*grow+0.1,l3*1.57+0.4,0.9); } if(st===3) box(0.09,0.14,0.09,'#e08a2a',px,0.27,pz); }
      }
    });
    function sack(x,z,ry){ var g=new THREE.Group(); H.world.add(g); var b=new THREE.Mesh(new THREE.SphereGeometry(1,7,6),lmat('#d8c69c')); b.scale.set(0.28,0.36,0.24); b.position.set(0,0.34,0); g.add(b);
      box(0.16,0.1,0.16,'#c4b088',0,0.68,0,g); box(0.14,0.16,0.02,'#b89a58',0,0.34,0.25,g); g.position.set(x,0,z); g.rotation.y=ry||0; }
    sack(2.2,2.4,0.3); sack(2.75,2.55,-0.2); sack(2.45,2.05,0.9); sack(11.6,2.5,0.2);
    function pot(x,z,s){ var g=new THREE.Group(); H.world.add(g); var m=new THREE.Mesh(new THREE.CylinderGeometry(1,0.72,1,9),lmat('#b5603c')); m.scale.set(0.26*s,0.4*s,0.26*s); m.position.y=0.2*s; g.add(m); var rim=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,9),lmat('#c47048')); rim.scale.set(0.3*s,0.08*s,0.3*s); rim.position.y=0.4*s; g.add(rim);
      for(var i=0;i<5;i++) leaf(g,i%2?'#3f7a24':'#4f8f2c',Math.cos(i*1.3)*0.12*s,0.46*s,Math.sin(i*1.3)*0.12*s,0.3*s,i*1.3,0.8); g.position.set(x,0,z); }
    pot(3.35,2.35,1); pot(3.5,2.95,0.8); pot(11.15,2.6,1.1); pot(11.9,10.5,1); pot(2.6,10.4,0.9);
    function crate(x,z,s){ box(0.5*s,0.32*s,0.4*s,'#a87a44',x,0.16*s,z); box(0.52*s,0.05*s,0.42*s,'#8a5f30',x,0.33*s,z); box(0.5*s,0.05*s,0.42*s,'#8a5f30',x,0.05*s,z); }
    crate(11.3,3.3,1); crate(11.75,3.35,0.85); crate(2.1,2.0,0.9);
  }
  function ground(slab,H){
    var tex=paint(); var m=new THREE.MeshLambertMaterial({map:tex,color:'#ffffff'}); slab.material[2]=m; BLS_FARM.groundTex=tex;
    var box=H.box, cyl=H.cyl; var KG=new THREE.ConeGeometry(1,1,4); function cone(r,h,col,x,y,z){ var m=H.cone(r,h,col,x,y,z); m.geometry=KG; return m; } function sph(rx,ry,rz,col,x,y,z,par,cast){ return box(rx*1.6,ry*1.6,rz*1.6,col,x,y,z,par,cast); }
    function inYard(x,z){ return x>YARD[0]-0.3&&x<YARD[0]+YARD[2]+0.3&&z>YARD[1]-0.3&&z<YARD[1]+YARD[3]+0.3; }
    function inBed(x,z){ return BEDS.some(function(b){ return x>b[0]-0.35&&x<b[0]+b[2]+0.35&&z>b[1]-0.35&&z<b[1]+b[3]+0.35; }); }
    BEDS.forEach(function(b,bi){ var x=b[0],z=b[1],w=b[2],d=b[3];
      box(w+0.2,0.1,d+0.2,'#4b3022',x+w/2,0.05,z+d/2);                       // raised soil base
      box(w,0.14,d,'#5a3b27',x+w/2,0.07,z+d/2);                                  // soil top
      var nf=Math.floor(d/0.34); for(var f=0;f<nf;f++){ var fz=z+0.22+f*(d-0.3)/nf; box(w-0.2,0.07,0.17,'#6e4830',x+w/2,0.17,fz); box(w-0.2,0.02,0.1,'#3c2418',x+w/2,0.11,fz+0.15); } // furrow ridges
      var pc='#b5543a', pd='#d28a68';                                             // wooden plank border
      [0,1].forEach(function(lv){ var cc=lv?'#c46346':pc, yy=0.09+lv*0.13, hh2=0.12; box(w+0.34,hh2,0.16,cc,x+w/2,yy,z-0.12); box(w+0.34,hh2,0.16,cc,x+w/2,yy,z+d+0.12); box(0.16,hh2,d+0.24,cc,x-0.12,yy,z+d/2); box(0.16,hh2,d+0.24,cc,x+w+0.12,yy,z+d/2); }); box(w+0.4,0.03,0.2,'#d9c3a0',x+w/2,0.3,z-0.12); box(w+0.4,0.03,0.2,'#d9c3a0',x+w/2,0.3,z+d+0.12); box(0.2,0.03,d+0.3,'#d9c3a0',x-0.12,0.3,z+d/2); box(0.2,0.03,d+0.3,'#d9c3a0',x+w+0.12,0.3,z+d/2);
      [[x-0.12,z-0.12],[x+w+0.12,z-0.12],[x-0.12,z+d+0.12],[x+w+0.12,z+d+0.12]].forEach(function(q){ box(0.22,0.34,0.22,pd,q[0],0.17,q[1]); });
    });
    // grass tufts, flowers and pebbles (outside yard and beds)
    var gcol=['#5f7a2e','#6b8a34','#4b6a24','#7b8f3a'], fcol=['#ffffff','#ffe14a','#ff8fb0','#c9a6ff'];
    for(var i=0;i<60;i++){ var _x=0;  var x=-0.6+hash(i*3.3)*17, z=0.9+hash(i*5.7)*11.8; if(inBed(x,z)||(x>-0.3&&x<16.3&&z>1.6&&z<12.2)) continue; var s=0.7+hash(i)*0.7, col=gcol[i%4];
      cone(0.05*s,0.34*s,col,x,0.17*s,z); cone(0.045*s,0.28*s,gcol[(i+1)%4],x+0.07,0.14*s,z+0.03); }
    for(var q=0;q<0;q++){ var fx=-0.6+hash(q*8.1)*17, fz2=1.0+hash(q*2.9)*11.6; if(inYard(fx,fz2)||inBed(fx,fz2)) continue; var fc=fcol[q%4]; box(0.015,0.16,0.015,'#4f8a1f',fx,0.08,fz2); sph(0.045,0.03,0.045,fc,fx,0.17,fz2); }
    for(var r=0;r<0;r++){ var sx=YARD[0]+0.2+hash(r*4.4)*(YARD[2]-0.4), sz=YARD[1]+0.2+hash(r*6.6)*(YARD[3]-0.4); sph(0.07+hash(r)*0.07,0.03,0.06+hash(r*2)*0.05,['#b9ad98','#a89b84','#cbc2b1'][r%3],sx,0.015,sz,null,false); }
    if(false&&window.BLS_FARM_API&&window.BLS_FARM_API.crops) window.BLS_FARM_API.crops({box:box,cone:cone,sph:sph,cyl:cyl,world:H.world});
    // stepping stones from the yard to the front wall
    for(var st=0;st<0;st++) cyl(0.3+hash(st)*0.05,0.05,'#cbc2b1',7.5+Math.sin(st)*0.2,0.025,11.9+st*0.0,null,false);
  }

  // ---------- village and fields (stage 2): replaces the city in the farm setting
  var GCX=8, GCZ=6.7, GS=300, GY=0.0;
  function paintFields(){
    var N=2048, cv=document.createElement('canvas'); cv.width=N; cv.height=N; var c=cv.getContext('2d'); var k=N/GS;
    function U(x){ return (x-(GCX-GS/2))*k; } function V(z){ return (z-(GCZ-GS/2))*k; }
    c.fillStyle='#7ea63c'; c.fillRect(0,0,N,N);
    for(var i=0;i<700;i++){ c.globalAlpha=0.18; c.fillStyle=['#6a9632','#8fb446','#5f8a2c'][i%3]; c.beginPath(); c.ellipse(hash(i*2.1)*N,hash(i*4.9)*N,14+hash(i)*40,10+hash(i*3)*28,hash(i)*3,0,6.283); c.fill(); }
    c.globalAlpha=1;
    var types=[['#cfae52','#b2913a'],['#6a9c3c','#4b7a2c'],['#4a7c34','#35602a'],['#87673f','#654a2e'],['#93ac48','#6d8a32'],['#d6b75c','#b8993e']];
    var cw=15, ch=11, gap=2.2;  /* 300 units over 2048px: about 6.8px per unit */
    for(var gx=GCX-GS/2; gx<GCX+GS/2; gx+=cw+gap) for(var gz=GCZ-GS/2; gz<GCZ+GS/2; gz+=ch+gap){
      var n=Math.floor(gx*3.1+gz*7.7); var t=types[Math.floor(hash(n)*6)]; var x=U(gx), y=V(gz), w=cw*k, h=ch*k;
      c.fillStyle='#9c8456'; c.fillRect(x-4,y-4,w+8,h+8);
      c.fillStyle=t[0]; c.fillRect(x,y,w,h);
      var vert=hash(n*2.3)>0.5; c.strokeStyle=t[1]; c.lineWidth=2; c.globalAlpha=0.55;
      for(var r=0;r<(vert?cw:ch)*1.6;r++){ c.beginPath(); var jt=(hash(n*5+r*3.3)-0.5)*6; if(vert){ c.moveTo(x+r*w/(cw*1.6)+jt,y); c.lineTo(x+r*w/(cw*1.6)+jt,y+h); } else { c.moveTo(x,y+r*h/(ch*1.6)+jt); c.lineTo(x+w,y+r*h/(ch*1.6)+jt); } c.stroke(); }
      c.globalAlpha=1;
      for(var wq=0;wq<7;wq++){ c.globalAlpha=0.16+hash(n*7+wq)*0.2; c.fillStyle='#8a7048'; c.beginPath(); c.ellipse(x+hash(n*11+wq)*w,y+hash(n*13+wq)*h,4+hash(wq+n)*14,3+hash(wq*3+n)*9,hash(wq)*3,0,6.283); c.fill(); }
      c.globalAlpha=0.3; c.fillStyle=t[1]; c.fillRect(x,y+h*0.86,w,h*0.14); c.fillRect(x,y,w,h*0.1); c.globalAlpha=1;
      if(hash(n*17.3)>0.72){ c.globalAlpha=0.45; c.fillStyle='#b99a66'; c.beginPath(); c.moveTo(x,y+h*0.4); c.lineTo(x+w,y+h*0.55); c.lineTo(x+w,y+h*0.72); c.lineTo(x,y+h*0.58); c.closePath(); c.fill(); c.globalAlpha=1; }
      c.globalAlpha=0.18; c.fillStyle='#fff3c0'; c.fillRect(x,y,w,h*0.16); c.globalAlpha=1; }
    // dirt roads along every 4th gap and a winding canal
    c.fillStyle='#b99a66'; for(var rx=GCX-GS/2+(cw+gap)*3-gap; rx<GCX+GS/2; rx+=(cw+gap)*4) c.fillRect(U(rx),0,gap*k+2,N);
    for(var rz=GCZ-GS/2+(ch+gap)*2-gap; rz<GCZ+GS/2; rz+=(ch+gap)*5) c.fillRect(0,V(rz),N,gap*k+2);
    c.strokeStyle='#4d9db4'; c.lineWidth=2.2*k; c.lineCap='round'; c.beginPath(); c.moveTo(0,V(GCZ-40)); for(var q=1;q<=20;q++) c.lineTo(q*N/20,V(GCZ-40)+Math.sin(q*0.9)*3*k+q*2.5); c.stroke();
    c.strokeStyle='rgba(255,255,255,.45)'; c.lineWidth=0.5*k; c.stroke();
    var t2=new THREE.CanvasTexture(cv); t2.anisotropy=4; t2.wrapS=t2.wrapT=THREE.ClampToEdgeWrapping; t2.encoding=THREE.sRGBEncoding; return t2;
  }
  // m46: the fence, the yard floor, the hedge and the path stay at true scale in the real yard area;
  // they are NOT part of the far-scenery group that gets scaled up.
  function villageNear(H){
    var box=H.box, cyl=H.cyl, cone=H.cone, sph=H.sph;
    var ico=new THREE.IcosahedronGeometry(1,0), cyl6=new THREE.CylinderGeometry(1,1,1,6);
    function blob(rx,ry,rz,col,x,y,z){ var m=sph(rx,ry,rz,col,x,y,z); m.geometry=ico; return m; }
    function trunk(r,h,col,x,y,z){ var m=cyl(r,h,col,x,y,z); m.geometry=cyl6; return m; }
    // wooden fence around the farm yard: posts + two rails, gate opening at the front
    var FY=0, FH=3.0;
    function post(x,z){ box(0.26,FH,0.26,'#a87a44',x,FH/2,z); box(0.34,0.09,0.34,'#8a5f30',x,FH+0.02,z); }
    function rail(x1,z1,x2,z2,y){ var dx=x2-x1,dz=z2-z1,len=Math.sqrt(dx*dx+dz*dz); var m=box(len,0.22,0.13,'#b98a52',(x1+x2)/2,y,(z1+z2)/2); m.rotation.y=-Math.atan2(dz,dx); return m; }
    function run(x1,z1,x2,z2){ var dx=x2-x1,dz=z2-z1,len=Math.sqrt(dx*dx+dz*dz),n=Math.max(1,Math.round(len/5.5)); for(var i=0;i<=n;i++){ post(x1+dx*i/n,z1+dz*i/n); } rail(x1,z1,x2,z2,FH*0.66); rail(x1,z1,x2,z2,FH*0.30); rail(x1,z1,x2,z2,FH*0.48);
      // m56: vertical pickets between the rails (visual only - the fence line, walkable bounds and gate opening are unchanged)
      var np=Math.max(2,Math.round(len/0.9)); for(var p=1;p<np;p++){ var px=x1+dx*p/np, pz=z1+dz*p/np, ph=1.35+(hash(px*3.7+pz*1.3)-0.5)*0.16; var pk=box(0.17,ph,0.05,'#caa06a',px,1.30,pz); pk.rotation.y=-Math.atan2(dz,dx); } }
    run(-4.5,-2.5,20.5,-2.5);
    run(-4.5,-2.5,-4.5,15.5); run(20.5,-2.5,20.5,15.5);
    run(-4.5,15.5,6.5,15.5); run(9.5,15.5,20.5,15.5);
    // bigger packed-earth yard under the wider fence
    box(25.4,0.05,18.4,'#6f9438',8,-0.03,6.5);
    box(0.3,3.2,0.3,'#8a5f30',6.5,1.6,15.5); box(0.3,3.2,0.3,'#8a5f30',9.5,1.6,15.5);
    // hedge and near trees just past the fence (visible from the normal camera)
    var hcol=['#3f7a24','#4f8f2c','#356a1e'];
    function hedge(x,z,w,d){ for(var q=0;q<Math.round(w*d/6);q++){ var hx2=x+(hash(q*3.1)-0.5)*w, hz2=z+(hash(q*5.7)-0.5)*d; blob(0.8+hash(q)*0.4,0.62+hash(q*2)*0.3,0.75+hash(q*3)*0.35,hcol[q%3],hx2,0.55,hz2); } }
    hedge(8,-6,26,1.0); hedge(-8,6.5,1.0,19); hedge(24,6.5,1.0,19);
    
    for(var nt=0;nt<10;nt++){ var nx=[-9.5,25.5,-8.5,24.5,-9.0,25.0][nt%6]+(hash(nt*7)-0.5)*1.2, nz=[-8.6,-8.6,27.4,27.4,12.2,12.4][nt%6]+(hash(nt*3)-0.5)*1.2;
      var s2=2.6+hash(nt*5)*1.2; trunk(0.4,4.5,'#6b4a2e',nx,2.25,nz); blob(s2,s2*0.9,s2,'#4f9a44',nx,4.5+s2*0.7,nz); blob(s2*0.7,s2*0.6,s2*0.7,'#3f8a3a',nx+s2*0.5,4.5+s2*1.1,nz+s2*0.2); }
    // dirt path out of the gate plus grass tufts along the outside of the fence
    box(8,0.04,6,'#a98a58',8,-0.02,18.0); box(7,0.04,10,'#9e8050',8,-0.02,23.0);
    for(var gt=0;gt<70;gt++){ var ga=hash(gt*4.1)*6.283, gr=0; var gx2,gz2;
      if(gt%2){ gx2=8+(hash(gt*2.3)-0.5)*25; gz2=(hash(gt)>0.5?-3.9:16.9)+(hash(gt*3)-0.5)*0.8; } else { gx2=(hash(gt)>0.5?-5.5:21.5)+(hash(gt*5)-0.5)*0.8; gz2=6.5+(hash(gt*7)-0.5)*18; }
      var gs=0.8+hash(gt)*0.6; box(0.12*gs,0.85*gs,0.12*gs,'#4b6a24',gx2,0.42*gs,gz2); box(0.10*gs,0.7*gs,0.10*gs,'#5f7a2e',gx2+0.14,0.35*gs,gz2+0.09); }
  }

  function villageFar(H){
    var box=H.box, cyl=H.cyl, cone=H.cone, sph=H.sph;
    var ico=new THREE.IcosahedronGeometry(1,0), cone4=new THREE.ConeGeometry(1,1,4), cyl6=new THREE.CylinderGeometry(1,1,1,6);
    function c4(r,h,col,x,y,z,ry){ var m=cone(r,h,col,x,y,z); m.geometry=cone4; m.rotation.y=ry||0.785; return m; }
    function blob(rx,ry,rz,col,x,y,z){ var m=sph(rx,ry,rz,col,x,y,z); m.geometry=ico; return m; }
    function trunk(r,h,col,x,y,z){ var m=cyl(r,h,col,x,y,z); m.geometry=cyl6; return m; }
    // ground plane with painted fields
    var gm=new THREE.Mesh(new THREE.PlaneGeometry(GS,GS),new THREE.MeshLambertMaterial({map:paintFields(),color:'#ffffff'})); gm.rotation.x=-Math.PI/2; gm.position.set(GCX,GY-0.03,GCZ); gm.receiveShadow=true; H.world.add(gm); BLS_FARM_API.ground2=gm;

    // village houses around, low rise, flat roofs and hip roofs, along the road grid
    var HC=['#e3cfa8','#d9b98a','#ead9b8','#cfae7a','#e8c9a0','#d7bf98'], RC=['#b5543a','#c4694a','#a4482f'];
    var placed=0;
    for(var n=0;placed<58&&n<600;n++){ var ang=hash(n*3.3)*6.283, rad=20+hash(n*5.1)*26, x=GCX+Math.cos(ang)*rad*1.3, z=GCZ+Math.sin(ang)*rad; if(Math.abs(x-GCX)<19&&Math.abs(z-GCZ)<21) continue; placed++;
      var w=2.6+hash(n)*3.6, d=2.6+hash(n*2)*3.2, hh=2.6+hash(n*7)*4.2, col=HC[n%6]; var by=GY+hh/2;
      box(w,hh,d,col,x,by,z); box(w+0.2,0.22,d+0.2,'#efe2c3',x,GY+hh+0.05,z);
      if(n%3===0){ c4(Math.max(w,d)*0.78,1.4+hash(n*4)*0.8,RC[n%3],x,GY+hh+0.85,z); }
      else if(n%7===3){ box(w*0.7,0.9,d*0.7,col,x,GY+hh+0.5,z); c4(Math.max(w,d)*0.6,1.2,RC[(n+1)%3],x,GY+hh+1.4,z); }
      else { box(w*0.9,0.22,d*0.9,'#c8b490',x,GY+hh+0.2,z); if(n%4===1) trunk(0.5,0.9,'#4a5560',x+w*0.2,GY+hh+0.7,z); if(n%5===2) box(0.9,1.0,0.9,'#d9c3a0',x-w*0.25,GY+hh+0.7,z+d*0.2); }
      var fl=Math.max(1,Math.floor(hh/2.2)); for(var f=0;f<fl;f++){ for(var q=0;q<2;q++){ var wx=x+(q?0.3:-0.3)*w, wy=GY+0.95+f*2.0; box(0.93,1.16,0.06,'#fff8ec',wx,wy,z+d/2+0.008); box(0.55,0.8,0.12,'#33261b',wx,wy,z+d/2+0.03); box(1.0,0.09,0.24,'#8a6f4a',wx,wy-0.5,z+d/2+0.06); } }
      // m57/m58: door frame + canopy; window frames/sills above (visual only - positions and footprints unchanged). m58: higher contrast so they read at distance
      box(1.06,1.86,0.06,'#fff8ec',x,GY+0.9,z+d/2+0.008); box(0.7,1.5,0.12,'#6b4423',x,GY+0.8,z+d/2+0.04); box(1.2,0.1,0.5,'#d4692f',x,GY+1.82,z+d/2+0.18); }
    // pigeon towers (landmark)
    [[-30,-20],[44,30]].forEach(function(p,pi){ var px=p[0],pz=p[1]; trunk(2.1,9,'#d9c3a0',px,GY+4.5,pz); c4(2.4,2.6,'#c4694a',px,GY+10.2,pz); for(var r=0;r<5;r++) for(var a=0;a<8;a++){ var an=a/8*6.283+r*0.4; box(0.3,0.3,0.1,'#3a2a1e',px+Math.cos(an)*2.1,GY+2+r*1.5,pz+Math.sin(an)*2.1).rotation.y=-an+1.571; } });
    // palms and round trees on field edges
    var pc=['#3f8a3a','#4f9a44','#2f7a30','#5aa24a'];
    for(var pn=0;pn<70;pn++){ var pa=hash(pn*8.8)*6.283, pr=13+hash(pn*4.4)*38, ppx=GCX+Math.cos(pa)*pr*1.3, ppz=GCZ+Math.sin(pa)*pr; if(Math.abs(ppx-GCX)<16&&Math.abs(ppz-GCZ)<18) continue; var ph=5.5+hash(pn)*4;
      trunk(0.2,ph,'#8a6a46',ppx,GY+ph/2,ppz); for(var fr=0;fr<7;fr++){ var fa=fr/7*6.283+pn; var fm=box(0.18,0.06,2.6,pc[fr%4],ppx+Math.cos(fa)*1.1,GY+ph+0.1,ppz+Math.sin(fa)*1.1); fm.rotation.y=-fa+1.571; fm.rotation.x=0.45; }
      blob(0.5,0.35,0.5,'#6b4f2e',ppx,GY+ph,ppz); }
    for(var tn=0;tn<66;tn++){ var ta=hash(tn*6.1)*6.283, tr=12+hash(tn*9.3)*34, tx=GCX+Math.cos(ta)*tr*1.3, tz=GCZ+Math.sin(ta)*tr; if(Math.abs(tx-GCX)<15&&Math.abs(tz-GCZ)<18) continue; var th=1.6+hash(tn)*1.2, s=1.4+hash(tn*2)*1.1;
      trunk(0.22,th,'#6b4a2e',tx,GY+th/2,tz); blob(s,s*0.85,s,pc[tn%4],tx,GY+th+s*0.7,tz); blob(s*0.7,s*0.65,s*0.7,pc[(tn+1)%4],tx+s*0.5,GY+th+s*1.1,tz+s*0.2); }

    // low rise so the horizon is not a flat plane: long soft hills beyond the village
    var hillC=['#6f9a3e','#7aa646','#648f38','#86ae50'];
    for(var hi=0;hi<9;hi++){ var ha=hi/9*6.283+0.3, hr=52+hash(hi)*34, hx=GCX+Math.cos(ha)*hr*1.35, hz=GCZ+Math.sin(ha)*hr;
      blob(16+hash(hi)*16,3.2+hash(hi*3)*3.4,12+hash(hi*5)*10,hillC[hi%4],hx,GY-0.6,hz); }
    // field props: haystacks and a few scarecrows far out
    for(var hn=0;hn<24;hn++){ var hx=GCX+(hash(hn*3.7)-0.5)*130, hz=GCZ+(hash(hn*5.9)-0.5)*130; if(Math.abs(hx-GCX)<22&&Math.abs(hz-GCZ)<19) continue; c4(1.1,1.6,'#d8b94a',hx,GY+0.8,hz,0); box(0.9,0.5,0.9,'#c4a23a',hx+2,GY+0.25,hz+0.5); }
  }
  window.BLS_FARM_API={ground:ground,beds:BEDS,yard:YARD,village:villageFar,villageNear:villageNear,crops:crops};
})();
