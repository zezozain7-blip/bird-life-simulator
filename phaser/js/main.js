(function(){
  var Sim=BLS.Sim;
  if(!Sim.load()) Sim.newGame('ar');
  BLS.Scene.init(document.getElementById('game'));
  BLS.Art.init(function(){ if(BLS.Art.count()&&BLS.Scene.rebuild) BLS.Scene.rebuild(); });
  BLS.UI.init();
  var A=BLS.Audio;
  Sim.on('sfx',function(n){ A.play(n); });
  ['pointerdown','touchstart','keydown'].forEach(function(e){ window.addEventListener(e,function(){ A.start(); },{passive:true}); });
  document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('button')) A.play('click'); });
  setInterval(A.tick,4500);
  var last=performance.now();
  function tick(now){ var dt=(now-last)/1000; last=now; Sim.update(dt); requestAnimationFrame(tick); }
  requestAnimationFrame(tick);
  setInterval(function(){ if(!document.hidden) Sim.save(); },15000);
  var hiddenSaved=false;
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){ Sim.save(); hiddenSaved=true; A.pause(true); }
    else { A.pause(false); if(hiddenSaved){ hiddenSaved=false; if(Sim.catchUp(10)) BLS.UI.welcomeBack(); last=performance.now(); } }
  });
  // do not move savedAt forward while hidden, or the time away would be lost
  window.addEventListener('pagehide',function(){ if(!document.hidden) Sim.save(); });
  window.BLS_DEBUG={Sim:Sim};
  var sp=document.getElementById('splash'); if(sp){ var t0=window.__t0||0; setTimeout(function(){ sp.classList.add('out'); setTimeout(function(){ sp.remove(); },600); }, 700); }
})();

// v0.84: brighter palette on the scene (colour filter only, no repaint)
(function(){ var cv=document.getElementById('game'); if(cv) cv.style.filter='saturate(1.2) brightness(1.07) contrast(1.03)'; })();

// v0.85: ask the browser to keep the save (localStorage/IndexedDB) from being evicted under storage pressure. No UI, no effect if refused or unsupported.
(function(){ try{ if(navigator.storage&&navigator.storage.persist&&navigator.storage.persisted){ navigator.storage.persisted().then(function(p){ if(!p) navigator.storage.persist().catch(function(){}); }).catch(function(){}); } }catch(e){} })();
