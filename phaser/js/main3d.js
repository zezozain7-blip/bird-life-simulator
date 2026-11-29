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

  var last=performance.now(), acc=0, n=0, t0=last;
  function loop(now){
    requestAnimationFrame(loop);
    var dt=Math.min(1000,now-last)/1000; last=now;
    if(document.hidden) return;
    Sim.update(dt); SC.frame(now);
    S.frames++; n++; if(now-t0>1000){ S.fps=Math.round(n*1000/(now-t0)*10)/10; n=0; t0=now; }
  }
  requestAnimationFrame(loop);
})();
