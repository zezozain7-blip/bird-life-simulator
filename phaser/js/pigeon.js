// v0.65: ONE pigeon template for every breed. Breeds differ by colour, pattern and a few shape numbers only.
// Origin = feet on the ground, bird faces right, standing height about 46 units. Poses: stand, walk, peck, sit/perch, brood, fly, squab.
BLS.Pigeon = (function(){
  var S=BLS.Style, OUT=S.OUT, LW=S.LW;
  var COL={
    G:{base:'#8d9aab',dk:'#4c5767',lt:'#bcc7d4',head:'#5d6979',bar:'#252b34',irA:'#3fa38b',irB:'#9a62ad'},
    R:{base:'#c4623f',dk:'#7a3322',lt:'#e58c63',head:'#8e402c',bar:'#5a2217',irA:'#e0a64c',irB:'#d4684e'},
    W:{base:'#f8f4ea',dk:'#cdc4b2',lt:'#ffffff',head:'#f3eee2',bar:'#bdb4a2',irA:null,irB:null}
  };
  // shape numbers: bs body size, tl tail length, hx/hy head position scale, hr head radius scale, ln leg length, bk beak length
  var K={
    baladi:{bs:1,tl:15,hr:1,ln:9,bk:4.2}, homer:{bs:1.04,tl:18,hr:0.95,ln:9,bk:4.6,hx:1.03}, roller:{bs:0.92,tl:12,hr:1,ln:8,bk:3.4},
    king:{bs:1.22,tl:12,hr:1.12,ln:9,bk:4.4,hy:1.03}, roman:{bs:1.1,tl:16,hr:1.05,ln:10,bk:6,cere:1}, fantail:{bs:0.98,tl:0,hr:0.92,ln:7,bk:3.4,fan:1,hy:1.0},
    swallow:{bs:0.98,tl:15,hr:0.98,ln:8.5,bk:4,marks:'swallow'}, nun:{bs:0.98,tl:14,hr:1,ln:8.5,bk:4,marks:'nun'}, helmet:{bs:0.95,tl:14,hr:1,ln:8.5,bk:3.8,marks:'helmet'},
    magpie:{bs:1,tl:15,hr:1,ln:9,bk:4.2,marks:'magpie'}, maltese:{bs:0.98,tl:15,hr:0.95,ln:13,bk:5,tall:1}, trumpet:{bs:1,tl:14,hr:1,ln:8,bk:3.8,tuft:1,muff:1},
    pouter:{bs:1.05,tl:16,hr:0.88,ln:11,bk:4,crop:1,tall:1}, jacobin:{bs:1,tl:16,hr:1,ln:8.5,bk:3.8,hood:1}
  };
  function mk(col,k,pat){ // marks colour for white-based breeds
    return col==='R'?'#8a2f1c':col==='W'?'#c4bba8':'#2b3340'; }

  function leg(c,x,y0,y1,fx,col,muff){ S.line(c,x,y0,x+(fx-x)*0.4,y1,2.7,col); S.line(c,x+(fx-x)*0.4,y1,x+(fx-x)*0.4+5,y1,2.2,col); S.line(c,x+(fx-x)*0.4,y1,x+(fx-x)*0.4-3,y1+0.1,2.0,col);
    if(muff){ c.beginPath(); c.moveTo(x-1,y1-6); c.quadraticCurveTo(x-7,y1-3,x-9,y1+0.5); c.lineTo(x+3,y1); c.closePath(); S.paint(c,'#f2ece0',1.2,1); } }

  function tail(c,P,x,y,len,lift,fan){
    if(len<=0) return; c.beginPath(); c.moveTo(x,y-3); c.quadraticCurveTo(x-len*0.5,y-7-lift,x-len,y-1-lift); c.quadraticCurveTo(x-len*0.95,y+7-lift,x-len*0.6,y+9-lift*0.5); c.quadraticCurveTo(x-len*0.3,y+10,x+1,y+5); c.closePath(); S.paint(c,P.tail,LW);
    c.save(); c.strokeStyle='rgba(42,22,8,0.35)'; c.lineWidth=0.9; c.beginPath(); c.moveTo(x-2,y); c.lineTo(x-len+3,y+1.5-lift); c.stroke(); c.restore(); }

  function fanTail(c,P,x,y){ var n=11; for(var l=0;l<2;l++) for(var i=0;i<n;i++){ var a=-2.5+i*(2.9/(n-1)); var R=l?15:19; c.save(); c.translate(x,y); c.rotate(a); c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(R*0.5,-3.2,R,0); c.quadraticCurveTo(R*0.5,3.2,0,0); c.closePath(); S.paint(c,l?S.shade(P.tail,0.12):P.tail,1.3,l); c.restore(); } }

  function wingFolded(c,P,x,y,pat,col,K_,marks){
    c.save(); c.translate(x,y); c.beginPath(); c.moveTo(7,-6); c.bezierCurveTo(-2,-11,-17,-6,-23,7); c.bezierCurveTo(-13,5,-1,3,7,-6); c.closePath();
    var wc=marks?mk(col):P.wing; S.paint(c,wc,LW); c.save(); c.clip();
    if(!marks){ c.strokeStyle=P.bar; c.fillStyle=P.bar;
      if(pat==='B'){ c.lineWidth=1.9; c.lineCap='round'; for(var i=0;i<2;i++){ c.beginPath(); c.moveTo(1-i*6,-9+i*4.5); c.lineTo(-4-i*7,10+i*0); c.stroke(); } }
      else { for(var r=0;r<3;r++) for(var q=0;q<4;q++){ var px=3-q*5.2-r*1.2, py=-6+r*3.4+q*1.7; c.beginPath(); c.arc(px,py,1.35,0,6.3); c.fill(); } } }
    c.restore(); // feather edge
    c.strokeStyle='rgba(42,22,8,0.30)'; c.lineWidth=0.9; c.beginPath(); c.moveTo(-5,3); c.quadraticCurveTo(-13,2,-20,6); c.stroke(); c.restore(); }

  function wingSpread(c,P,x,y,a,far,marks,col,pat){
    c.save(); c.translate(x,y); c.rotate(a); c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(-6,-13,-30,-15,-41,-5); c.bezierCurveTo(-37,-1,-34,1,-30,3); c.bezierCurveTo(-30,5,-27,7,-23,8); c.bezierCurveTo(-18,11,-8,9,0,3); c.closePath();
    var wc=marks?mk(col):P.wing; S.paint(c,far?S.shade(wc,0.18):wc,LW); c.save(); c.clip();
    c.strokeStyle='rgba(42,22,8,0.32)'; c.lineWidth=0.9; for(var i=0;i<5;i++){ c.beginPath(); c.moveTo(-14-i*5,-8+i*2); c.lineTo(-20-i*4,6); c.stroke(); }
    if(!marks){ c.fillStyle=P.bar; c.fillRect(-16,-9,3,16); }
    c.restore(); c.restore(); }

  function draw(c,o,x){
    var br=o.br||'baladi', Kb=K[br]||K.baladi, col=o.col||'G', P0=COL[col]||COL.G, pat=o.pat||'B', pose=x.pose||o.pose||'stand', ph=x.ph||0, stage=o.stage||'adult';
    var marks=Kb.marks, P={base:P0.base,dk:P0.dk,lt:P0.lt,head:P0.head,bar:P0.bar,tail:P0.dk,wing:S.mix(P0.base,P0.dk,0.18)};
    if(col==='W'){ P.wing=S.mix(P0.base,P0.dk,0.10); P.tail=S.mix(P0.base,P0.dk,0.35); }
    var fly=pose==='fly', walk=pose==='walk', peck=pose==='peck'||pose==='eat'||pose==='drink', sit=pose==='sit'||pose==='perch'||pose==='squab', brood=pose==='brood';
    if(stage==='squab'||pose==='squab'){ return squab(c,col,ph); }
    var mc=marks?mk(col):null;
    // marks recolour parts of the white body
    var headC=P.head, neckC=P.head, tailC=P.tail, breastC=P.base, bellyC=S.light(P.base,0.12);
    if(marks==='nun'){ headC=neckC=mc; tailC=mc; P.tail=mc; } else if(marks==='helmet'){ headC=mc; neckC=P.base; tailC=mc; P.tail=mc; } else if(marks==='magpie'){ headC=neckC=mc; P.tail=mc; } else if(marks==='swallow'){ headC=mc; P.tail=mc; }
    var bs=Kb.bs, bob=walk?-Math.abs(Math.sin(ph*9))*1.8:0, lift=sit||brood?0:Kb.ln;
    var bx=-1, by=-16-(Kb.tall?2:0)+bob+(sit?6:0); if(fly) by=-24;
    var hx=(brood||sit?11:13)*(Kb.hx||1), hy=(brood?-31:sit?-30:-33)*(Kb.hy||1)+bob;
    if(Kb.tall&&!sit&&!brood) hy-=2;
    if(walk) hx+=Math.sin(ph*9)*1.4;
    if(peck){ var k=0.5+0.5*Math.sin(ph*11); hx=17+k*3; hy=-33+k*17; }
    if(pose==='stand'){ var tr=Math.sin(ph*1.0)*Math.max(0,Math.sin(ph*0.5)+0.2); hx+=tr*2.2; hy+=Math.abs(tr)*0.6; }
    if(pose==='preen'){ hx=3; hy=-27; }
    if(pose==='coo'){ hy-=Math.abs(Math.sin(ph*8))*1.5; }
    var hr=5.7*Kb.hr;
    c.save(); c.lineJoin='round'; c.lineCap='round';
    // legs
    if(!fly&&!sit&&!brood){ var sw=walk?Math.sin(ph*9)*4:0; leg(c,-3+sw*0.5,by+6,0,-3+sw,S.PAL.leg,Kb.muff); leg(c,3-sw*0.5,by+6,0,3-sw,S.PAL.leg,Kb.muff); }
    if(fly){ wingSpread(c,P,3,by-6,0.5+Math.sin(ph*16)*1.0+0.3,true,(marks==='swallow'||marks==='magpie'),col,pat); }
    // tail
    if(Kb.fan&&!fly) fanTail(c,P,bx-10*bs,by-3); else tail(c,P,bx-11*bs,by+(brood?-1:1)+ (fly?2:0),Kb.tl*(brood?0.7:1),fly?-2:(sit?-3:0),0);
    // body
    c.save(); c.translate(bx,by); c.rotate(brood||sit?0.1:0.26); S.ell(c,0,0,14.5*bs*(brood?1.1:1),12.2*bs*(brood?0.95:1)); S.paint(c,breastC,LW); c.save(); c.clip();
    // belly light
    c.fillStyle='rgba(255,246,222,0.22)'; S.ell(c,2,5,12*bs,5*bs); c.fill();
    if(marks==='nun'||marks==='helmet'){ c.fillStyle=P.base; } c.restore(); c.restore();
    // pouter crop
    if(Kb.crop){ S.ell(c,bx+10,by-6,9.6,9.2); S.paint(c,col==='W'?'#ffffff':S.light(P.base,0.55),LW); c.save(); c.clip(); c.fillStyle='rgba(42,22,8,0.14)'; S.ell(c,bx+13,by-2,8,7); c.fill(); c.restore(); }
    // neck
    var nx0=bx+8, ny0=by-6; c.save(); c.lineCap='round'; var nw=(Kb.crop?6.2:7.4)*(Kb.hr>1?1.1:1)*(Kb.bs>1.15?1.2:1);
    c.strokeStyle=OUT; c.lineWidth=nw+LW*2; c.beginPath(); c.moveTo(nx0,ny0); c.lineTo(hx-1,hy+3); c.stroke();
    c.strokeStyle=neckC; c.lineWidth=nw; c.stroke();
    if(P0.irA&&!marks){ c.save(); c.beginPath(); c.moveTo(nx0,ny0); c.lineTo(hx-1,hy+3); c.lineWidth=nw; c.strokeStyle='rgba(0,0,0,0)'; c.stroke(); c.restore();
      var mxp=(nx0+hx)/2-0.5, myp=(ny0+hy)/2+2.2; S.ell(c,mxp,myp,2.7,4.1,0.35); c.fillStyle=P0.irA; c.fill(); S.ell(c,mxp+0.4,myp+3,2.1,2.6,0.35); c.fillStyle=P0.irB; c.fill(); }
    c.restore();
    // folded wing on body
    if(marks==='magpie'){ S.ell(c,bx+9,by-3,6.5,7.5,0.3); S.paint(c,mc,1.2,1); }
    if(!fly) wingFolded(c,P,bx+3,by-3,pat,col,Kb,marks==='swallow'||marks==='magpie');
    if(fly){ wingSpread(c,P,3,by-6,0.3+Math.sin(ph*16+0.6)*1.0+0.1,false,marks==='swallow'||marks==='magpie',col,pat); }
    // jacobin hood
    if(Kb.hood){ for(var i=0;i<11;i++){ var a=-1.2+i*0.6; S.ell(c,hx-3+Math.cos(a)*7.5,hy+1+Math.sin(a)*8,3.6,3.6); S.paint(c,P.head,1.3,1); } S.ell(c,hx-3,hy+1,8,8.5); S.paint(c,P.head,LW); }
    // head
    S.ell(c,hx,hy,hr,hr*0.95); S.paint(c,headC,LW);
    if(Kb.tuft){ c.beginPath(); c.moveTo(hx-2,hy-hr+1); c.quadraticCurveTo(hx-9,hy-hr-7,hx-8,hy-hr+2); c.quadraticCurveTo(hx-5,hy-hr-1,hx-2,hy-hr+1); S.paint(c,headC,1.4,1); }
    if(marks==='helmet'){ S.ell(c,hx-1,hy-3.5,3.8,2.6); S.paint(c,mc,1.2,1); }
    // beak + cere
    var bk=Kb.bk; c.beginPath(); c.moveTo(hx+hr-1.2,hy-1.6); c.quadraticCurveTo(hx+hr+bk*0.8,hy-1.4,hx+hr+bk,hy+0.9); c.quadraticCurveTo(hx+hr+bk*0.6,hy+1.8,hx+hr-1,hy+2.2); c.closePath(); S.paint(c,col==='W'?'#e8c4ae':'#5c4a3d',1.3,1);
    S.ell(c,hx+hr-0.4,hy-1.9,Kb.cere?2.9:1.7,Kb.cere?2.5:1.5); S.paint(c,'#f3eee5',1.1,1);
    // eye
    S.ell(c,hx+1.7,hy-1.4,2.5,2.5); c.fillStyle='#ffd070'; c.fill(); c.strokeStyle=OUT; c.lineWidth=0.9; c.stroke(); S.ell(c,hx+2.1,hy-1.4,1.25,1.4); c.fillStyle='#1c1410'; c.fill(); S.ell(c,hx+2.5,hy-1.9,0.5,0.5); c.fillStyle='#fff'; c.fill();
    c.restore(); }

  function squab(c,col,ph){ var f=col==='R'?'#d98d5c':col==='W'?'#f2dfa0':'#d6c39a', fd=S.shade(f,0.2);
    c.save(); c.lineJoin='round'; var b=Math.sin(ph*3)*0.4;
    // fluff body
    S.ell(c,-1,-12,14,11); S.paint(c,f,LW); for(var i=0;i<7;i++){ var a=-2.6+i*0.55; c.beginPath(); c.moveTo(-1+Math.cos(a)*12,-12+Math.sin(a)*9.5); c.lineTo(-1+Math.cos(a)*17,-12+Math.sin(a)*14); c.lineWidth=2; c.strokeStyle=fd; c.stroke(); }
    S.ell(c,9,-20+b,8.4,8); S.paint(c,f,LW); // big head
    c.beginPath(); c.moveTo(16,-19+b); c.quadraticCurveTo(22,-18,22,-15); c.quadraticCurveTo(19,-14,15,-15); c.closePath(); S.paint(c,'#f0c46a',1.3,1); // yellow beak
    c.beginPath(); c.arc(11.5,-21+b,1.7,3.14,0); c.strokeStyle=OUT; c.lineWidth=1.3; c.stroke(); // closed eye
    c.restore(); }
  // per-breed/pose sprite cache: each look is drawn once into a small canvas (16 animation frames per moving pose), then blitted
  var CACHE={}, CR=3, CW=130, CH=120, OX=65, OY=96, FREQ={stand:1,fly:16,walk:9,peck:11,eat:11,drink:11,coo:8};
  function drawCached(c,o,x){
    var pose=x.pose||o.pose||'stand', f=FREQ[pose], ph=x.ph||0, bin=0, ph2=ph;
    if(f){ var th=((ph*f)%6.2832+6.2832)%6.2832; bin=Math.round(th/6.2832*16)%16; ph2=bin*6.2832/16/f; }
    var key=(o.br||'')+'|'+(o.col||'')+'|'+(o.pat||'')+'|'+(o.stage||'adult')+'|'+pose+'|'+bin, im=CACHE[key];
    if(!im){ im=document.createElement('canvas'); im.width=CW*CR; im.height=CH*CR; var g=im.getContext('2d'); g.scale(CR,CR); g.translate(OX,OY); draw(g,o,{pose:pose,ph:ph2}); CACHE[key]=im; }
    c.drawImage(im,-OX,-OY,CW,CH); }
  return {draw:drawCached,drawRaw:draw,K:K,COL:COL};
})();
