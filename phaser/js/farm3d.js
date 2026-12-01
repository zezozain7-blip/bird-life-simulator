/* m36: farm setting (3D build only). Ground: painted grass/soil/yard texture plus real geometry (bed borders, furrow ridges, tufts, flowers, stones).
   Everything is code-drawn. Off with ?city=1 (the old city scene is still in the code). */
(function(){
  window.BLS_FARM = !/[?&]city=1(&|$)/.test(location.search);
  var X0=-1, W=18, Z0=0.4, D=12.6;
  // soil beds (scene x, z, w, d). Outside the bird walking area so nothing clips.
  var BEDS=[[0.0,4.3,2.8,3.3],[0.0,8.1,2.8,3.4],[12.35,5.7,3.7,2.1],[12.35,8.05,3.7,2.0]];
  var YARD=[3.0,2.6,8.9,9.3]; // x,z,w,d packed-earth yard under the walking area
  function hash(n){ var x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); }
  function px(x){ return (x-X0)/W; } function pz(z){ return (z-Z0)/D; }
  function paint(){
    var cw=1024, ch=720, cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; var c=cv.getContext('2d');
    function U(x){ return px(x)*cw; } function V(z){ return pz(z)*ch; }
    // weathered stone slabs: warm beige-grey, per-slab tone, dark joints, chips, moss and dirt in the cracks (reference ground)
    c.fillStyle='#8c7e6a'; c.fillRect(0,0,cw,ch);
    var sw=U(X0+1.5)-U(X0), sh=V(Z0+1.05)-V(Z0), tones=['#c9b99c','#bfae92','#d3c4a6','#b8a78a','#c4b496','#cdbd9f'], n=0;
    for(var row=0;row*sh<ch+sh;row++){ var off=(row%2)*sw*0.5; for(var col=-1;col*sw<cw+sw;col++){ n++; var x=col*sw+off, y=row*sh; c.fillStyle=tones[Math.floor(hash(n*1.7)*6)]; c.fillRect(x+3,y+3,sw-6,sh-6);
        var g=c.createLinearGradient(x,y,x+sw,y+sh); g.addColorStop(0,'rgba(255,244,220,.20)'); g.addColorStop(1,'rgba(70,50,30,.18)'); c.fillStyle=g; c.fillRect(x+3,y+3,sw-6,sh-6);
        for(var k=0;k<14;k++){ c.fillStyle=k%2?'rgba(90,70,45,.16)':'rgba(255,240,215,.18)'; c.fillRect(x+6+hash(n*3+k)*(sw-14),y+6+hash(n*5+k)*(sh-14),2+hash(k+n)*6,2+hash(k*2+n)*4); }
        if(hash(n*9.1)>0.82){ c.strokeStyle='rgba(60,45,30,.45)'; c.lineWidth=1.5; c.beginPath(); var cx0=x+hash(n)*sw, cy0=y+4; c.moveTo(cx0,cy0); c.lineTo(cx0+(hash(n*2)-0.5)*30,cy0+sh*0.5); c.lineTo(cx0+(hash(n*3)-0.5)*40,y+sh-4); c.stroke(); } } }
    // moss and dirt creeping along joints and edges
    for(var m=0;m<420;m++){ var mx=hash(m*2.3)*cw, my=hash(m*4.7)*ch; c.globalAlpha=0.28+hash(m)*0.25; c.fillStyle=m%3?'#5f7a2e':'#7b8f3a'; c.beginPath(); c.ellipse(mx,my,3+hash(m*3)*9,2+hash(m*7)*4,hash(m)*3,0,6.283); c.fill(); }
    for(var d=0;d<160;d++){ c.globalAlpha=0.2; c.fillStyle='#6b563a'; c.beginPath(); c.ellipse(hash(d*5.5)*cw,hash(d*8.1)*ch,10+hash(d)*22,6+hash(d*3)*10,hash(d)*3,0,6.283); c.fill(); }
    c.globalAlpha=1;
    function rr(x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
    // soil beds with furrows
    BEDS.forEach(function(b){ var x=U(b[0]),y=V(b[1]),w=b[2]*(cw/W),h=b[3]*(ch/D);
      c.fillStyle='#2e1d12'; rr(x-8,y-8,w+16,h+16,6); c.fill(); c.fillStyle='#4a3020'; rr(x,y,w,h,5); c.fill();
      var nf=Math.floor(b[3]/0.34); for(var f=0;f<nf;f++){ var fy=y+10+f*(h-16)/nf; c.fillStyle='rgba(25,14,8,.55)'; c.fillRect(x+4,fy+9,w-8,5); c.fillStyle='rgba(150,105,70,.35)'; c.fillRect(x+4,fy,w-8,3); }
      for(var s=0;s<300;s++){ c.fillStyle=s%2?'rgba(255,220,170,.16)':'rgba(15,8,4,.3)'; c.fillRect(x+hash(s*1.1+b[0])*w,y+hash(s*2.3+b[1])*h,2,2); } });
    var t=new THREE.CanvasTexture(cv); t.anisotropy=4; t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; return t;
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
    // stepping stones from the yard to the front wall
    for(var st=0;st<0;st++) cyl(0.3+hash(st)*0.05,0.05,'#cbc2b1',7.5+Math.sin(st)*0.2,0.025,11.9+st*0.0,null,false);
  }
  window.BLS_FARM_API={ground:ground,beds:BEDS,yard:YARD};
})();
