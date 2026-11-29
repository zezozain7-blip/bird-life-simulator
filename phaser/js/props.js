// v0.65: every prop, texture and the skyline drawn in code in the one game style (see style.js).
// Names, pixel sizes and fallback structure are the same as the old image files, so scene.js and ui.js did not change.
BLS.PropArt = (function(){
  var S=BLS.Style, P=S.PAL, cache={}, urls={};
  var SZ={barrel_grain:[384,402],barrel_premium:[384,347],bath_tub:[320,140],dish_l:[320,118],dish_m:[320,162],dish_s:[320,198],dish_xl:[320,138],dish_xs:[320,178],drinker:[170,275],expansion_plot:[320,132],expansion_plot_locked:[320,212],grain:[256,49],manure_bag:[192,255],nest_box:[256,171],nest_cubby_closed:[200,196],nest_cubby_open:[256,189],perch:[320,81],plant_flowers:[256,266],plant_palm:[256,430],plant_tree:[220,334],planter_row:[480,172],race_basket:[256,183],race_tower:[256,366],ring_band:[160,86],sack_1kg:[192,254],sack_premium:[192,268],second_loft:[320,242],storage_shed:[320,249],straw:[320,134],training_yard:[320,294],vet_medicine:[160,188],vet_room:[320,268],water_drum:[200,335]};
  function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
  function lw(w){ return Math.max(2,w*0.011); }
  function paint(c,fill,w,ns){ S.paint(c,fill,lw(w),ns); }
  function gradFill(c,x,y,w,h,a,b){ var g=c.createLinearGradient(x,y,x+w,y); g.addColorStop(0,a); g.addColorStop(1,b); return g; }
  function ellS(c,x,y,rx,ry,fill,W,ns){ S.ell(c,x,y,rx,ry); paint(c,fill,W,ns); }
  function rrS(c,x,y,w,h,r,fill,W,ns){ S.rr(c,x,y,w,h,r); paint(c,fill,W,ns); }
  function shine(c,x,y,w,h){ c.save(); c.globalAlpha=0.5; c.fillStyle='#fff'; S.rr(c,x,y,w,h,w/2); c.fill(); c.restore(); }
  function grainHeap(c,cx,cy,rx,ry){ c.fillStyle=P.straw; S.ell(c,cx,cy,rx,ry); c.fill(); for(var i=0;i<26;i++){ var a=i*2.4, r=0.2+0.7*((i*37)%10)/10; c.fillStyle=['#f3d77a','#d9a93f','#e9be58'][i%3]; S.ell(c,cx+Math.cos(a)*rx*r,cy+Math.sin(a)*ry*r,rx*0.07,ry*0.12); c.fill(); } }
  var G={};
  G.barrel=function(c,w,h,prem){ var W=lw(w), top=h*0.10, bh=h*0.56, cx=w*0.5;
    // wooden cradle
    c.beginPath(); c.moveTo(w*0.14,top+bh*0.8); c.lineTo(w*0.28,h*0.98); c.lineTo(w*0.38,h*0.98); c.lineTo(w*0.30,top+bh*0.8); c.closePath(); paint(c,P.woodDk,w);
    c.beginPath(); c.moveTo(w*0.86,top+bh*0.8); c.lineTo(w*0.72,h*0.98); c.lineTo(w*0.62,h*0.98); c.lineTo(w*0.70,top+bh*0.8); c.closePath(); paint(c,P.woodDk,w);
    c.beginPath(); c.moveTo(w*0.34,h*0.74); c.lineTo(w*0.66,h*0.97); c.lineTo(w*0.58,h*0.97); c.lineTo(w*0.28,h*0.78); c.closePath(); paint(c,P.wood,w);
    // drum body
    rrS(c,w*0.07,top,w*0.86,bh,bh*0.28,gradFill(c,0,0,w,0,P.metalLt,P.metalDk),w);
    S.ell(c,w*0.90,top+bh/2,w*0.055,bh/2); paint(c,P.metalLt,w);
    [0.25,0.62].forEach(function(f){ c.beginPath(); c.moveTo(w*f,top+W); c.lineTo(w*f,top+bh-W); c.strokeStyle=P.metalDk; c.lineWidth=w*0.022; c.stroke(); });
    // label plate
    rrS(c,w*0.30,top+bh*0.22,w*0.30,bh*0.56,10,prem?'#7fb24a':P.straw,w); c.fillStyle='#4a3008'; c.font='bold '+Math.round(w*0.07)+'px system-ui,sans-serif'; c.textAlign='center'; c.fillText(prem?'MIX':'GRAIN',w*0.45,top+bh*0.58);
    shine(c,w*0.12,top+bh*0.12,w*0.55,bh*0.1); };
  G.barrel_grain=function(c,w,h){ G.barrel(c,w,h,false); }; G.barrel_premium=function(c,w,h){ G.barrel(c,w,h,true); };
  var DG={dish_xs:[.37,.31,.13],dish_s:[.40,.30,.12],dish_m:[.43,.28,.10]};
  G.bowl=function(c,w,h,k){ var g=DG[k], W=lw(w), cy=g[0]*h, rx=(g[1]+0.06)*w, ry=(g[2]+0.06)*h;
    c.beginPath(); c.moveTo(w*0.5-rx,cy); c.quadraticCurveTo(w*0.5-rx*0.9,h*0.93,w*0.5-rx*0.55,h*0.93); c.lineTo(w*0.5+rx*0.55,h*0.93); c.quadraticCurveTo(w*0.5+rx*0.9,h*0.93,w*0.5+rx,cy); c.closePath(); paint(c,'#3f93c9',w);
    S.ell(c,w*0.5,cy,rx,ry); paint(c,'#5db4e2',w); S.ell(c,w*0.5,cy+ry*0.1,rx*0.82,ry*0.72); paint(c,'#2f6f9c',w,1); shine(c,w*0.5-rx*0.7,cy+ry*1.1,rx*0.4,h*0.07); };
  G.dish_xs=function(c,w,h){ G.bowl(c,w,h,'dish_xs'); }; G.dish_s=function(c,w,h){ G.bowl(c,w,h,'dish_s'); }; G.dish_m=function(c,w,h){ G.bowl(c,w,h,'dish_m'); };
  G.hopper=function(c,w,h){ var W=lw(w);
    rrS(c,w*0.10,h*0.84,w*0.80,h*0.14,h*0.07,'#c9573a',w);
    rrS(c,w*0.14,h*0.06,w*0.72,h*0.80,h*0.1,'rgba(190,230,245,0.55)',w,1);
    c.save(); c.globalAlpha=0.5; c.fillStyle='#fff'; S.rr(c,w*0.20,h*0.12,w*0.07,h*0.66,w*0.03); c.fill(); c.restore();
    rrS(c,w*0.11,h*0.02,w*0.78,h*0.1,h*0.05,'#c9573a',w); };
  G.dish_l=G.hopper; G.dish_xl=G.hopper;
  G.drinker=function(c,w,h){ var W=lw(w);
    rrS(c,w*0.12,h*0.80,w*0.76,h*0.18,h*0.08,'#c9573a',w);
    rrS(c,w*0.20,h*0.02,w*0.60,h*0.78,w*0.18,'rgba(160,215,245,0.6)',w,1);
    c.save(); c.globalAlpha=0.55; c.fillStyle='#fff'; S.rr(c,w*0.28,h*0.08,w*0.08,h*0.58,w*0.04); c.fill(); c.restore();
    rrS(c,w*0.30,h*0.0,w*0.40,h*0.07,h*0.03,'#c9573a',w); };
  G.water_drum=function(c,w,h){ var W=lw(w), t=h*0.02, bh=h*0.58;
    [0.18,0.82].forEach(function(f){ S.line(c,w*f,t+bh*0.85,w*(f<0.5?0.08:0.92),h*0.97,w*0.045,P.metalDk); });
    rrS(c,w*0.10,t,w*0.80,bh,w*0.1,gradFill(c,0,0,w,0,P.metalLt,P.metalDk),w);
    [0.25,0.55,0.8].forEach(function(f){ c.beginPath(); c.moveTo(w*0.11,t+bh*f); c.lineTo(w*0.89,t+bh*f); c.strokeStyle=P.metalDk; c.lineWidth=w*0.018; c.stroke(); });
    S.ell(c,w*0.5,t+2,w*0.4,h*0.03); paint(c,P.metalLt,w);
    rrS(c,w*0.82,t+bh*0.78,w*0.14,h*0.045,6,'#c9573a',w); shine(c,w*0.18,t+bh*0.1,w*0.09,bh*0.7); };
  G.perch=function(c,w,h){ var W=lw(w); rrS(c,w*0.03,h*0.30,w*0.94,h*0.26,h*0.13,P.wood,w); [0.12,0.86].forEach(function(f){ rrS(c,w*f-w*0.03,h*0.5,w*0.06,h*0.46,6,P.woodDk,w); }); shine(c,w*0.08,h*0.35,w*0.8,h*0.06); };
  G.straw=function(c,w,h){ c.save(); c.fillStyle=P.straw; S.ell(c,w*0.5,h*0.62,w*0.48,h*0.36); c.fill(); c.strokeStyle=S.OUT; c.lineWidth=lw(w)*0.9; c.stroke(); c.clip(); for(var i=0;i<46;i++){ var x=w*(0.05+0.9*((i*53)%47)/47), y=h*(0.3+0.6*((i*29)%31)/31), a=((i*71)%100)/100*3-1.5; c.strokeStyle=['#f6dc82','#c99a38','#e6bd55'][i%3]; c.lineWidth=w*0.012; c.beginPath(); c.moveTo(x-w*0.06*Math.cos(a),y-w*0.03*Math.sin(a)); c.lineTo(x+w*0.06*Math.cos(a),y+w*0.03*Math.sin(a)); c.stroke(); } c.restore(); };
  G.cubby=function(c,w,h,open){ var W=lw(w); rrS(c,w*0.02,h*0.02,w*0.96,h*0.96,w*0.08,P.wood,w);
    if(open){ rrS(c,w*0.12,h*0.14,w*0.76,h*0.74,w*0.06,'#3b2412',w,1); c.save(); c.globalAlpha=0.18; c.fillStyle='#fff'; S.rr(c,w*0.14,h*0.16,w*0.72,h*0.06,6); c.fill(); c.restore(); }
    else { rrS(c,w*0.12,h*0.12,w*0.76,h*0.76,w*0.06,P.woodLt,w); for(var i=1;i<4;i++){ c.beginPath(); c.moveTo(w*0.12,h*(0.12+0.19*i)); c.lineTo(w*0.88,h*(0.12+0.19*i)); c.strokeStyle='rgba(60,30,10,0.45)'; c.lineWidth=2; c.stroke(); } ellS(c,w*0.5,h*0.42,w*0.13,h*0.14,'#2f1c0e',w,1); } };
  G.nest_cubby_open=function(c,w,h){ G.cubby(c,w,h,true); }; G.nest_cubby_closed=function(c,w,h){ G.cubby(c,w,h,false); };
  G.nest_box=function(c,w,h){ G.cubby(c,w,h,true); };
  G.bath_tub=function(c,w,h){ var W=lw(w); ellS(c,w*0.5,h*0.6,w*0.48,h*0.36,P.metal,w); ellS(c,w*0.5,h*0.55,w*0.42,h*0.28,'#55b3e6',w); c.save(); c.globalAlpha=0.5; c.strokeStyle='#fff'; c.lineWidth=3; c.beginPath(); c.arc(w*0.4,h*0.55,w*0.08,3.3,5); c.stroke(); c.restore(); };
  G.sack=function(c,w,h,prem){ var W=lw(w); c.beginPath(); c.moveTo(w*0.18,h*0.22); c.quadraticCurveTo(w*0.04,h*0.55,w*0.1,h*0.9); c.quadraticCurveTo(w*0.5,h*0.99,w*0.9,h*0.9); c.quadraticCurveTo(w*0.96,h*0.55,w*0.82,h*0.22); c.closePath(); paint(c,'#d9b27a',w);
    c.beginPath(); c.moveTo(w*0.2,h*0.22); c.quadraticCurveTo(w*0.5,h*0.12,w*0.8,h*0.22); c.lineTo(w*0.82,h*0.10); c.quadraticCurveTo(w*0.5,h*0.0,w*0.18,h*0.10); c.closePath(); paint(c,'#c4955a',w);
    rrS(c,w*0.22,h*0.42,w*0.56,h*0.28,10,prem?'#4e9b3c':'#d0432e',w); c.fillStyle='#fff'; c.font='bold '+Math.round(w*0.16)+'px system-ui,sans-serif'; c.textAlign='center'; c.fillText(prem?'1 kg MIX':'1 kg',w*0.5,h*0.62); };
  G.sack_1kg=function(c,w,h){ G.sack(c,w,h,false); }; G.sack_premium=function(c,w,h){ G.sack(c,w,h,true); };
  G.manure_bag=function(c,w,h){ G.sack(c,w,h,false); };
  G.vet_medicine=function(c,w,h){ var W=lw(w); rrS(c,w*0.3,h*0.03,w*0.4,h*0.16,6,'#c9573a',w); rrS(c,w*0.18,h*0.17,w*0.64,h*0.8,w*0.12,'#7fd0c0',w); rrS(c,w*0.24,h*0.42,w*0.52,h*0.34,6,'#fff',w,1); c.fillStyle='#d0432e'; c.fillRect(w*0.46,h*0.46,w*0.08,h*0.26); c.fillRect(w*0.36,h*0.55,w*0.28,h*0.08); };
  G.race_basket=function(c,w,h){ var W=lw(w); c.beginPath(); c.moveTo(w*0.08,h*0.35); c.lineTo(w*0.14,h*0.95); c.lineTo(w*0.86,h*0.95); c.lineTo(w*0.92,h*0.35); c.closePath(); paint(c,P.straw,w); c.save(); c.clip(); c.strokeStyle='rgba(90,50,10,0.45)'; c.lineWidth=3; for(var i=0;i<8;i++){ c.beginPath(); c.moveTo(0,h*0.35+i*h*0.08); c.lineTo(w,h*0.35+i*h*0.08); c.stroke(); } c.restore(); ellS(c,w*0.5,h*0.35,w*0.42,h*0.1,'#8a5a30',w); c.beginPath(); c.arc(w*0.5,h*0.35,w*0.36,3.3,6.1); c.strokeStyle=S.OUT; c.lineWidth=w*0.04+2*W; c.stroke(); c.strokeStyle=P.wood; c.lineWidth=w*0.04; c.stroke(); };
  G.ring_band=function(c,w,h){ ellS(c,w*0.5,h*0.5,w*0.38,h*0.34,'#e6a82e',w); ellS(c,w*0.5,h*0.5,w*0.22,h*0.18,'#4a3010',w,1); };
  G.grain=function(c,w,h){ grainHeap(c,w*0.5,h*0.6,w*0.48,h*0.4); };
  G.pot=function(c,w,h,x,y,pw,ph){ var W=lw(w); c.beginPath(); c.moveTo(x-pw*0.5,y-ph); c.lineTo(x+pw*0.5,y-ph); c.lineTo(x+pw*0.38,y); c.lineTo(x-pw*0.38,y); c.closePath(); paint(c,P.clay,w); rrS(c,x-pw*0.56,y-ph-ph*0.16,pw*1.12,ph*0.22,ph*0.1,'#d97b4a',w); };
  G.blob=function(c,x,y,r,fill,W){ S.ell(c,x,y,r,r*0.92); paint(c,fill,W); };
  G.plant_tree=function(c,w,h){ var W=lw(w); G.pot(c,w,h,w*0.5,h*0.98,w*0.46,h*0.22); S.line(c,w*0.5,h*0.78,w*0.5,h*0.38,w*0.06,'#8a5a30'); G.blob(c,w*0.34,h*0.40,w*0.22,'#4a9a3a',W); G.blob(c,w*0.66,h*0.40,w*0.22,'#4a9a3a',W); G.blob(c,w*0.5,h*0.22,w*0.27,'#62b447',W); G.blob(c,w*0.40,h*0.52,w*0.18,'#4a9a3a',W); G.blob(c,w*0.62,h*0.54,w*0.17,'#4a9a3a',W); c.save(); c.globalAlpha=0.35; c.fillStyle='#fff'; S.ell(c,w*0.4,h*0.14,w*0.1,h*0.05); c.fill(); c.restore(); };
  G.plant_palm=function(c,w,h){ var W=lw(w); G.pot(c,w,h,w*0.5,h*0.99,w*0.42,h*0.12);
    c.strokeStyle=S.OUT; c.lineWidth=w*0.12; c.beginPath(); c.moveTo(w*0.5,h*0.88); c.quadraticCurveTo(w*0.56,h*0.5,w*0.5,h*0.3); c.stroke(); c.strokeStyle='#a8743f'; c.lineWidth=w*0.085; c.stroke();
    for(var i=0;i<6;i++){ c.strokeStyle='rgba(60,30,10,0.4)'; c.lineWidth=2; c.beginPath(); c.moveTo(w*0.44,h*(0.8-i*0.08)); c.lineTo(w*0.58,h*(0.78-i*0.08)); c.stroke(); }
    for(var j=0;j<8;j++){ var a=-3.4+j*0.62, ex=w*0.5+Math.cos(a)*w*0.46, ey=h*0.3+Math.sin(a)*h*0.14+h*0.05*(Math.abs(Math.cos(a))); c.beginPath(); c.moveTo(w*0.5,h*0.3); c.quadraticCurveTo(w*0.5+Math.cos(a)*w*0.25,h*0.3-h*0.12+Math.sin(a)*h*0.06,ex,ey); c.strokeStyle=S.OUT; c.lineWidth=w*0.11; c.stroke(); c.strokeStyle=j%2?'#4a9a3a':'#62b447'; c.lineWidth=w*0.075; c.stroke(); }
    G.blob(c,w*0.47,h*0.33,w*0.04,'#8a5a30',W*0.7); G.blob(c,w*0.55,h*0.34,w*0.04,'#8a5a30',W*0.7); };
  G.plant_flowers=function(c,w,h){ var W=lw(w); G.pot(c,w,h,w*0.5,h*0.98,w*0.5,h*0.26); G.blob(c,w*0.5,h*0.50,w*0.32,'#3f8f33',W); G.blob(c,w*0.3,h*0.55,w*0.2,'#4a9a3a',W); G.blob(c,w*0.7,h*0.55,w*0.2,'#4a9a3a',W);
    [[0.3,0.36,'#e84a5f'],[0.52,0.26,'#ffd23f'],[0.72,0.38,'#f78fb3'],[0.42,0.5,'#fff'],[0.62,0.52,'#ff8a3d'],[0.22,0.55,'#ffd23f'],[0.8,0.55,'#e84a5f']].forEach(function(f){ for(var i=0;i<5;i++){ var a=i*1.2566; S.ell(c,w*f[0]+Math.cos(a)*w*0.045,h*f[1]+Math.sin(a)*w*0.045,w*0.04,w*0.04); paint(c,f[2],w*0.5,1); } G.blob(c,w*f[0],h*f[1],w*0.028,'#ffe27a',w*0.4); }); };
  G.planter_row=function(c,w,h){ var W=lw(w); rrS(c,w*0.02,h*0.52,w*0.96,h*0.46,h*0.08,P.concrete,w); c.save(); c.globalAlpha=0.5; c.fillStyle=P.concreteDk; c.fillRect(w*0.04,h*0.8,w*0.92,h*0.1); c.restore();
    for(var i=0;i<9;i++){ G.blob(c,w*(0.09+i*0.105),h*(0.42+(i%2)*0.05),w*0.075,i%3?'#4a9a3a':'#62b447',W); }
    [[0.12,'#e84a5f'],[0.27,'#ffd23f'],[0.42,'#fff'],[0.58,'#f78fb3'],[0.73,'#ff8a3d'],[0.88,'#e84a5f']].forEach(function(f,k){ for(var i=0;i<5;i++){ var a=i*1.2566; S.ell(c,w*f[0]+Math.cos(a)*w*0.02,h*(0.22+(k%2)*0.1)+Math.sin(a)*w*0.02,w*0.018,w*0.018); paint(c,f[1],w*0.4,1); } G.blob(c,w*f[0],h*(0.22+(k%2)*0.1),w*0.012,'#ffe27a',w*0.3); }); };
  G.pad=function(c,w,h,locked){ var W=lw(w); c.beginPath(); c.moveTo(w*0.08,h*0.45); c.lineTo(w*0.92,h*0.45); c.lineTo(w*0.98,h*0.92); c.lineTo(w*0.02,h*0.92); c.closePath(); paint(c,P.concrete,w);
    c.save(); c.setLineDash([10,8]); c.strokeStyle='rgba(60,40,20,0.6)'; c.lineWidth=3; c.beginPath(); c.moveTo(w*0.14,h*0.55); c.lineTo(w*0.86,h*0.55); c.lineTo(w*0.9,h*0.84); c.lineTo(w*0.1,h*0.84); c.closePath(); c.stroke(); c.restore();
    if(locked){ for(var i=0;i<6;i++){ var x=w*(0.1+i*0.16); S.line(c,x,h*0.2,x,h*0.9,w*0.016,P.metalDk); } S.line(c,w*0.06,h*0.3,w*0.94,h*0.3,w*0.02,P.metal); S.line(c,w*0.06,h*0.8,w*0.94,h*0.8,w*0.02,P.metal); } };
  G.expansion_plot=function(c,w,h){ G.pad(c,w,h,false); }; G.expansion_plot_locked=function(c,w,h){ G.pad(c,w,h,true); };
  G.building=function(c,w,h,wall,roof,door,label){ var W=lw(w); rrS(c,w*0.08,h*0.34,w*0.84,h*0.62,w*0.03,wall,w); c.beginPath(); c.moveTo(w*0.02,h*0.38); c.lineTo(w*0.5,h*0.06); c.lineTo(w*0.98,h*0.38); c.closePath(); paint(c,roof,w);
    rrS(c,w*0.4,h*0.58,w*0.2,h*0.38,6,door,w); rrS(c,w*0.14,h*0.5,w*0.18,h*0.16,4,'#bfe6f5',w,1); rrS(c,w*0.68,h*0.5,w*0.18,h*0.16,4,'#bfe6f5',w,1); if(label){ c.fillStyle='#fff'; c.font='bold '+Math.round(w*0.12)+'px system-ui,sans-serif'; c.textAlign='center'; c.fillText(label,w*0.5,h*0.3); } };
  G.storage_shed=function(c,w,h){ var W=lw(w); G.building(c,w,h,'#9fb0be','#c9573a','#6b7c8a'); c.save(); c.strokeStyle='rgba(60,70,80,0.45)'; c.lineWidth=2; for(var i=1;i<9;i++){ c.beginPath(); c.moveTo(w*(0.08+i*0.093),h*0.4); c.lineTo(w*(0.08+i*0.093),h*0.95); c.stroke(); } c.restore(); };
  G.vet_room=function(c,w,h){ G.building(c,w,h,'#f4efe2','#4aa8a0','#4aa8a0'); var W=lw(w); c.fillStyle='#d0432e'; c.fillRect(w*0.47,h*0.12,w*0.06,h*0.18); c.fillRect(w*0.41,h*0.18,w*0.18,h*0.06); };
  G.second_loft=function(c,w,h){ G.building(c,w,h,P.wood,'#8a5a30',P.woodDk); };
  G.race_tower=function(c,w,h){ var W=lw(w); c.beginPath(); c.moveTo(w*0.22,h*0.98); c.lineTo(w*0.34,h*0.3); c.lineTo(w*0.66,h*0.3); c.lineTo(w*0.78,h*0.98); c.closePath(); paint(c,P.brick,w); rrS(c,w*0.18,h*0.12,w*0.64,h*0.2,8,P.woodLt,w); c.beginPath(); c.moveTo(w*0.12,h*0.14); c.lineTo(w*0.5,h*0.0); c.lineTo(w*0.88,h*0.14); c.closePath(); paint(c,'#c9573a',w); rrS(c,w*0.4,h*0.7,w*0.2,h*0.28,6,P.woodDk,w); };
  G.training_yard=function(c,w,h){ G.pad(c,w,h,true); };
  var TEXS={
    floor:function(c,n){ c.fillStyle='#bba98f'; c.fillRect(0,0,n,n); var t=n/4; for(var y=0;y<4;y++)for(var x=0;x<4;x++){ var sh=((x*7+y*13)%5)/5; c.fillStyle=S.mix('#c2b196','#a89572',sh*0.6); c.fillRect(x*t+2,y*t+2,t-4,t-4); c.fillStyle='rgba(255,244,214,0.22)'; c.fillRect(x*t+2,y*t+2,t-4,t*0.14); } c.strokeStyle='#8a7858'; c.lineWidth=4; for(var i=0;i<=4;i++){ c.beginPath(); c.moveTo(i*t,0); c.lineTo(i*t,n); c.moveTo(0,i*t); c.lineTo(n,i*t); c.stroke(); } },
    brick:function(c,n){ c.fillStyle='#8a5a38'; c.fillRect(0,0,n,n); var bh=n/6, bw=n/3; for(var r=0;r<6;r++)for(var k=-1;k<3;k++){ var x=k*bw+(r%2?bw/2:0)+3,y=r*bh+3; c.fillStyle=S.mix('#d08a56','#b8683e',((r*5+k*3)%4)/4); S.rr(c,x,y,bw-6,bh-6,8); c.fill(); c.fillStyle='rgba(255,244,214,0.25)'; c.fillRect(x+4,y+3,bw-14,5); } },
    wood:function(c,n){ var ph=n/5; for(var i=0;i<5;i++){ c.fillStyle=S.mix('#c28a50','#a8733f',(i%3)/3); c.fillRect(0,i*ph,n,ph); c.fillStyle='rgba(255,244,214,0.25)'; c.fillRect(0,i*ph+2,n,5); c.strokeStyle='rgba(70,40,15,0.5)'; c.lineWidth=4; c.beginPath(); c.moveTo(0,i*ph+ph-1); c.lineTo(n,i*ph+ph-1); c.stroke(); c.strokeStyle='rgba(90,55,20,0.35)'; c.lineWidth=2; for(var g=0;g<3;g++){ c.beginPath(); c.moveTo(0,i*ph+ph*(0.3+g*0.2)); c.bezierCurveTo(n*0.3,i*ph+ph*(0.2+g*0.2),n*0.6,i*ph+ph*(0.4+g*0.2),n,i*ph+ph*(0.3+g*0.2)); c.stroke(); } } },
    roof:function(c,n){ var ph=n/8; for(var i=0;i<8;i++){ var g=c.createLinearGradient(i*ph,0,(i+1)*ph,0); g.addColorStop(0,'#d9a46a'); g.addColorStop(0.5,'#b87c46'); g.addColorStop(1,'#8f5d32'); c.fillStyle=g; c.fillRect(i*ph,0,ph,n); c.strokeStyle='rgba(60,30,10,0.55)'; c.lineWidth=3; c.beginPath(); c.moveTo(i*ph,0); c.lineTo(i*ph,n); c.stroke(); } }
  };
  function sky(c,W,H,sn){ var tops=['#6fc3ee','#4fb2ea','#f0a96a','#a8c7e3'], bots=['#e8f6fb','#fff1c4','#ffe2b0','#eef3f7'];
    var g=c.createLinearGradient(0,0,0,H*0.64); g.addColorStop(0,tops[sn]); g.addColorStop(1,bots[sn]); c.fillStyle=g; c.fillRect(0,0,W,H*0.64);
    c.fillStyle='#ffe486'; S.ell(c,W*0.8,H*0.40,50,50); c.fill(); c.globalAlpha=0.3; S.ell(c,W*0.8,H*0.40,80,80); c.fill(); c.globalAlpha=1;
    c.fillStyle='rgba(255,255,255,0.9)'; [[0.2,0.3],[0.55,0.22],[0.4,0.42]].forEach(function(p){ [0,28,-26].forEach(function(o,i){ S.ell(c,W*p[0]+o,H*p[1]+(i?6:0),34-i*4,18); c.fill(); }); }); }
  function town(sn){ var W=720,H=1279,k=cv(W,H),c=k.getContext('2d'); sky(c,W,H,sn); var hz=H*0.62; var cols=[['#e9c9a0','#d6a878','#f3dcc0','#c98f66'],['#f6dcae','#e0b484','#fff0d2','#d29a6c'],['#e3b38a','#c78a60','#f0cba6','#a8714b'],['#d9d2c8','#b8b0a6','#ece6dc','#9c948a']][sn];
    function bld(x,w2,h2,col){ c.beginPath(); S.rr(c,x,hz-h2,w2,h2+400,6); S.paint(c,col,3); for(var y=hz-h2+16;y<hz-8;y+=26) for(var xx=x+10;xx<x+w2-14;xx+=22){ c.fillStyle='#6f5036'; c.fillRect(xx,y,10,14); c.fillStyle='rgba(255,226,140,0.5)'; c.fillRect(xx,y,10,4); } }
    var xs=0,i=0; while(xs<W){ var w2=60+((i*37)%50), h2=60+((i*53)%110); bld(xs,w2,h2,cols[i%4]); xs+=w2-4; i++; }
    // minaret + dome
    var mx=W*0.28; c.beginPath(); S.rr(c,mx,hz-230,34,240,5); S.paint(c,'#f2e6cc',3); S.ell(c,mx+17,hz-232,26,12); S.paint(c,'#f2e6cc',3); c.beginPath(); c.moveTo(mx+3,hz-236); c.lineTo(mx+17,hz-290); c.lineTo(mx+31,hz-236); c.closePath(); S.paint(c,'#3f8f6a',3); S.ell(c,mx+17,hz-160,26,10); S.paint(c,'#d9c49a',3);
    var dx=W*0.62; c.beginPath(); c.arc(dx,hz-70,64,3.14,0); c.closePath(); S.paint(c,'#e0c07a',3); c.fillStyle='#f2e6cc'; c.fillRect(dx-72,hz-70,144,70); c.strokeStyle=S.OUT; c.lineWidth=3; c.strokeRect(dx-72,hz-70,144,70);
    // palms
    [[0.08,0.5],[0.45,0.75],[0.86,0.6],[0.96,0.85]].forEach(function(p){ var x=W*p[0], ph2=120*p[1]+60; c.strokeStyle=S.OUT; c.lineWidth=11; c.beginPath(); c.moveTo(x,hz+10); c.quadraticCurveTo(x+8,hz-ph2*0.5,x+4,hz-ph2); c.stroke(); c.strokeStyle='#9a6a3a'; c.lineWidth=7; c.stroke(); for(var j=0;j<7;j++){ var a=-3.14+j*0.52-0.1; c.beginPath(); c.moveTo(x+4,hz-ph2); c.quadraticCurveTo(x+4+Math.cos(a)*30,hz-ph2+Math.sin(a)*30-18,x+4+Math.cos(a)*56,hz-ph2+Math.sin(a)*46+8); c.strokeStyle=S.OUT; c.lineWidth=11; c.stroke(); c.strokeStyle='#4a9a3a'; c.lineWidth=7; c.stroke(); } });
    // Nile band
    c.fillStyle='#57b4e8'; c.fillRect(0,hz-6,W,18);
    return k; }
  function make(n){ if(cache[n]) return cache[n]; var d=SZ[n]; if(!d||!G[n]) return null; var k=cv(d[0],d[1]), c=k.getContext('2d'); c.lineJoin='round'; c.lineCap='round'; G[n](c,d[0],d[1]); return cache[n]=k; }
  function tex(n){ if(cache['t_'+n]) return cache['t_'+n]; var m=/^town(\d)?$/.exec(n); if(m){ return cache['t_'+n]=town(m[1]===undefined?0:+m[1]); } if(!TEXS[n]) return null; var k=cv(256,256), c=k.getContext('2d'); TEXS[n](c,256); return cache['t_'+n]=k; }
  function url(n){ if(urls[n]) return urls[n]; var k=make(n); return k?(urls[n]=k.toDataURL('image/png')):null; }
  return {has:function(n){ return !!(SZ[n]&&G[n]); },make:make,tex:tex,url:url,names:Object.keys(SZ)};
})();
