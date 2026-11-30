window.BLS_FREEZE=/[?&]freeze=1(&|$)/.test(location.search); /* test-only: ?freeze=1 stops the sim so a bird can be photographed */
// Bird Life Simulator, 3D build (Three.js). Same game logic and HTML UI; the scene is scene3d.js.
(function(){
  window.BLS_PORT_MODE=true;
  var Sim=BLS.Sim, SC=BLS.Scene, A=BLS.Audio;
  if(!Sim.load()) Sim.newGame('ar');
  // TEST MODE (port only): ?rich=1 -> 1,000,000 in-game coins, level 20 (unlocks every level-gated buy), full barrel (10 kg cap unchanged), full dishes.
  // In-game currency only. Marked in the save (G.testRich) and announced by a toast on every load.
  if(/[?&]rich=1/.test(location.search)){ var RG=Sim.G; RG.coins=Math.max(RG.coins||0,1000000); RG.level=Math.max(RG.level||1,20); RG.xp=0; RG.feed=BLS.CFG.FEED_STOCK_CAP; RG.testRich=true;
    try{ Sim.refillFeeder(); Sim.refillWater(); }catch(e){}
    setTimeout(function(){ Sim.emit('toast','TEST MODE (?rich=1): 1,000,000 coins, level 20'); },1500); }
  SC.init();
  BLS.UI.init();
  Sim.on('sfx',function(n){ A.play(n); });
  ['pointerdown','touchstart','keydown'].forEach(function(e){ window.addEventListener(e,function(){ A.start(); },{passive:true}); });
  document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('button')) A.play('click'); });
  setInterval(A.tick,4500);
  setInterval(function(){ if(!document.hidden) Sim.save(); },15000);
  var hiddenSaved=false, S={fps:0,frames:0};
  window.__port=S;
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){ Sim.save(); hiddenSaved=true; A.pause(true); }
    else { A.pause(false); if(hiddenSaved){ hiddenSaved=false; if(Sim.catchUp(10)) BLS.UI.welcomeBack(); } }
  });
  window.addEventListener('pagehide',function(){ if(!document.hidden) Sim.save(); });
  window.BLS_DEBUG={Sim:Sim};
  var sp=document.getElementById('splash'); if(sp){ setTimeout(function(){ sp.classList.add('out'); setTimeout(function(){ sp.remove(); },600); }, 700); }
  try{ if(navigator.storage&&navigator.storage.persist&&navigator.storage.persisted){ navigator.storage.persisted().then(function(p){ if(!p) navigator.storage.persist().catch(function(){}); }).catch(function(){}); } }catch(e){}

  // ---- collision: ground birds are pushed out of props and never walk through them (sim coords: x=depth, y=lateral).
  var GR={idle:1,walk:1,eat:1,drink:1,peck:1,preen:1,coo:1};
  function obstacles(){
    var G=Sim.G, L=BLS.LAYOUT, o=BLS.OBST.slice().concat(BLS.Decor3D.obstacles());
    var ft=Math.min(G.fTier||0,4), fl=[L.feeder].concat(G.xf||[]); fl.forEach(function(p){ o.push({x:p.x,y:p.y,r:0.4+0.05*ft}); });
    (G.xw?[L.water].concat(G.xw):[L.water]).forEach(function(p){ o.push({x:p.x,y:p.y,r:0.4}); });
    (BLS.Scene.statObstacles?BLS.Scene.statObstacles():[]).forEach(function(q){ o.push(q); });
    (G.perches||[]).forEach(function(q){ var sp=L.perchSpots[q]; if(sp) o.push({x:sp[0],y:sp[1],r:0.3}); });
    return o;
  }
  function avoid(){
    var G=Sim.G; if(!G) return; var ob=obstacles();
    G.birds.forEach(function(b){
      if(b.z>0.05||!GR[b.st]||b.nest>=0&&(b.st==='squabnest')) return;
      for(var k=0;k<ob.length;k++){ var q=ob[k];
        if(b.st==='walk'&&b.tx!==undefined){ var td=Math.hypot(b.tx-q.x,b.ty-q.y); if(td<q.r+0.05){ var ax=b.x-q.x, ay=b.y-q.y, al=Math.hypot(ax,ay)||1; b.tx=q.x+ax/al*(q.r+0.12); b.ty=q.y+ay/al*(q.r+0.12); } }
        var dx=b.x-q.x, dy=b.y-q.y, d=Math.hypot(dx,dy);
        if(d<q.r){ if(d<1e-4){ dx=1; dy=0; d=1; } var nx=dx/d, ny=dy/d, sg=(b.id%2)?1:-1; b.x=q.x+nx*q.r+(-ny)*sg*0.03; b.y=q.y+ny*q.r+nx*sg*0.03; }
      }
    });
    // m13 anti-crowding: ground birds that overlap are nudged apart a little each frame (feeding/drinking birds are left alone so the feeder ring still works)
    var gb=G.birds.filter(function(b){ return b.z<=0.05&&GR[b.st]&&b.st!=='eat'&&b.st!=='drink'&&!(b.nest>=0&&b.st==='squabnest'); });
    for(var i=0;i<gb.length;i++) for(var j=i+1;j<gb.length;j++){ var p=gb[i],q=gb[j], dx=p.x-q.x, dy=p.y-q.y, d=Math.hypot(dx,dy); if(d<0.34){ if(d<1e-4){ dx=((p.id%2)?1:-1); dy=0.3; d=1; } var push=(0.34-d)*0.12, nx=dx/d, ny=dy/d; p.x+=nx*push; p.y+=ny*push; q.x-=nx*push; q.y-=ny*push; } }
  }
  (function(){ var rs=BLS.LAYOUT.randSpot; BLS.LAYOUT.randSpot=function(){ var best; for(var i=0;i<12;i++){ best=rs(); var ok=true, ob=obstacles(); for(var k=0;k<ob.length;k++) if(Math.hypot(best.x-ob[k].x,best.y-ob[k].y)<ob[k].r+0.25){ ok=false; break; } if(ok){ var GG=Sim.G; if(GG&&i<10){ for(var bi=0;bi<GG.birds.length;bi++){ var ob2=GG.birds[bi]; var tx2=ob2.tx!==undefined&&ob2.st==='walk'?ob2.tx:ob2.x, ty2=ob2.tx!==undefined&&ob2.st==='walk'?ob2.ty:ob2.y; if(Math.hypot(best.x-tx2,best.y-ty2)<0.6){ ok=false; break; } } } } if(ok) break; } return best; }; })();
  var last=performance.now(), acc=0, n=0, t0=last;
  function loop(now){
    requestAnimationFrame(loop);
    if(window.BLS_FPSCAP&&now-last<1000/window.BLS_FPSCAP-3) return;
    var dt=Math.min(1000,now-last)/1000; last=now; window.BLS_FRAME_DT=dt;
    if(document.hidden) return;
    if(!(window.BLS_FREEZE&&!SC.__unfreeze)) Sim.update(dt); avoid(); SC.frame(now);
    S.frames++; n++; if(now-t0>1000){ S.fps=Math.round(n*1000/(now-t0)*10)/10; n=0; t0=now; }
  }
  requestAnimationFrame(loop);
})();
