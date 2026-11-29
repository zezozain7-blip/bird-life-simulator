// Bird Life Simulator, Phaser port. Phaser 3 (MIT) owns the main loop, the camera, GPU compositing and the layer stack.
// Game logic (BLS.Sim) and the HTML UI (v0.71 look) are the v0.84 code, unchanged. Scene art is the same in-code drawing:
//   layer 0 sky (screen canvas) -> layer 1 ground (baked, GPU camera zoom/pan) -> layer 2 depth-sorted world (props + birds + FX, screen canvas)
//   -> layer 3 day/season tint (MULTIPLY) + vignette -> layer 4 light/glow/weather overlay.  The HTML UI sits above Phaser.
(function(){
  window.BLS_PORT_MODE=true;
  var Sim=BLS.Sim, SC=BLS.Scene, PT=SC.Port2, A=BLS.Audio;
  if(!Sim.load()) Sim.newGame('ar');
  // TEST MODE (port only): ?rich=1 -> 1,000,000 in-game coins, level 20 (unlocks every level-gated buy), full barrel (10 kg cap unchanged), full dishes.
  // In-game currency only. Marked in the save (G.testRich) and announced by a toast on every load.
  if(/[?&]rich=1/.test(location.search)){ var RG=Sim.G; RG.coins=Math.max(RG.coins||0,1000000); RG.level=Math.max(RG.level||1,20); RG.xp=0; RG.feed=BLS.CFG.FEED_STOCK_CAP; RG.testRich=true;
    try{ Sim.refillFeeder(); Sim.refillWater(); }catch(e){}
    setTimeout(function(){ Sim.emit('toast','TEST MODE (?rich=1): 1,000,000 coins, level 20'); },1500); }
  var gcv=document.getElementById('game'); gcv.style.opacity='0';
  SC.init(gcv);
  BLS.Art.init(function(){ if(BLS.Art.count()&&SC.rebuild) SC.rebuild(); });
  BLS.UI.init();
  Sim.on('sfx',function(n){ A.play(n); });
  ['pointerdown','touchstart','keydown'].forEach(function(e){ window.addEventListener(e,function(){ A.start(); },{passive:true}); });
  document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('button')) A.play('click'); });
  setInterval(A.tick,4500);
  setInterval(function(){ if(!document.hidden) Sim.save(); },15000);
  var hiddenSaved=false, game, sc, T={}, ground, groundVer=-1, tintA, tintB, vig, S={fps:0,renderer:'',frames:0};
  window.__port=S;
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){ Sim.save(); hiddenSaved=true; A.pause(true); }
    else { A.pause(false); if(hiddenSaved){ hiddenSaved=false; if(Sim.catchUp(10)) BLS.UI.welcomeBack(); } }
  });
  window.addEventListener('pagehide',function(){ if(!document.hidden) Sim.save(); });
  window.BLS_DEBUG={Sim:Sim};
  var sp=document.getElementById('splash'); if(sp){ setTimeout(function(){ sp.classList.add('out'); setTimeout(function(){ sp.remove(); },600); }, 700); }
  try{ if(navigator.storage&&navigator.storage.persist&&navigator.storage.persisted){ navigator.storage.persisted().then(function(p){ if(!p) navigator.storage.persist().catch(function(){}); }).catch(function(){}); } }catch(e){}

  function dims(){ return PT.dims(); }
  var d0=dims();
  game=new Phaser.Game({
    type:(location.search.indexOf('canvas=1')>=0)?Phaser.CANVAS:Phaser.AUTO, parent:'phaser-root',
    width:Math.round(d0.W*d0.dpr), height:Math.round(d0.H*d0.dpr), backgroundColor:'#6fa4d4',
    input:{mouse:false,touch:false,keyboard:false,gamepad:false}, audio:{noAudio:true},
    render:{antialias:true,powerPreference:'low-power'}, fps:{target:60},
    scale:{mode:Phaser.Scale.NONE}, scene:{create:create,update:update}
  });
  function mkTex(key,cv){ if(sc.textures.exists(key)) sc.textures.remove(key); return sc.textures.addCanvas(key,cv); }
  function layout(){
    var d=dims(), gw=Math.round(d.W*d.dpr), gh=Math.round(d.H*d.dpr);
    game.scale.resize(gw,gh); game.canvas.style.width=d.W+'px'; game.canvas.style.height=d.H+'px';
    ['sky','dyn','ov'].forEach(function(k){ if(T[k]){ T[k].img.destroy(); } });
    function layer(k,cv,depth){ var tx=mkTex(k,cv); var im=sc.add.image(0,0,k).setOrigin(0,0).setScrollFactor(0).setDepth(depth).setDisplaySize(gw,gh); T[k]={tex:tx,img:im,cv:cv}; }
    layer('sky',PT.sky,0); layer('dyn',gcv,2); layer('ov',PT.ov,4);
    if(tintA){ tintA.destroy(); tintB.destroy(); vig.destroy(); }
    tintA=sc.add.rectangle(0,0,gw,gh,0xffffff).setOrigin(0,0).setScrollFactor(0).setDepth(3).setBlendMode(Phaser.BlendModes.MULTIPLY);
    tintB=sc.add.rectangle(0,0,gw,gh,0xffffff).setOrigin(0,0).setScrollFactor(0).setDepth(3.1).setBlendMode(Phaser.BlendModes.MULTIPLY);
    var vc=document.createElement('canvas'); vc.width=gw; vc.height=gh; var x=vc.getContext('2d'); var g=x.createRadialGradient(gw/2,gh*0.5,Math.min(gw,gh)*0.5,gw/2,gh*0.5,Math.max(gw,gh)*0.8); g.addColorStop(0,'rgba(20,12,0,0)'); g.addColorStop(1,'rgba(20,12,0,0.3)'); x.fillStyle=g; x.fillRect(0,0,gw,gh);
    mkTex('vig',vc); vig=sc.add.image(0,0,'vig').setOrigin(0,0).setScrollFactor(0).setDepth(3.2);
  }
  function rgb(s){ var m=/rgb\((\d+),\s*(\d+),\s*(\d+)\)/.exec(s); return m?((+m[1]<<16)|(+m[2]<<8)|(+m[3])):0xffffff; }
  var SEA=[0xf6fff0,0xfff8e8,0xffe8c8,0xe4eeff];
  function create(){
    sc=this; layout();
    window.addEventListener('resize',function(){ setTimeout(layout,60); });
    var lc=PT.layer(); mkTex('ground',lc); ground=sc.add.image(PT.BK.x,PT.BK.y,'ground').setOrigin(0,0).setDepth(1).setDisplaySize(PT.BK.w,PT.BK.h); groundVer=PT.ver();
  }
  var lastTint=0;
  function update(time,dt){
    var G=Sim.G; if(!G) return;
    Sim.update(Math.min(dt,1000)/1000);
    var now=performance.now();
    if(!(BLS.Life&&BLS.Life.skipFrame(now))){
      PT.frame(now);
      var d=dims(), cam=PT.cam;
      S.frames%3===0&&T.sky.tex.refresh(); T.dyn.tex.refresh(); S.frames%2===0&&T.ov.tex.refresh();
      var lc=PT.layer(); if(PT.ver()!==groundVer){ groundVer=PT.ver(); mkTex('ground',lc); ground.setTexture('ground'); ground.setDisplaySize(PT.BK.w,PT.BK.h); }
      var cm=sc.cameras.main; cm.setZoom(cam.z*d.dpr); cm.centerOn(cam.x,cam.y);
    }
    if(now-lastTint>500){ lastTint=now; tintA.setFillStyle(rgb(PT.tint(Sim.hourOfDay()))); tintB.setFillStyle(SEA[Sim.season()]||0xffffff); }
    S.frames++; S.fps=Math.round(game.loop.actualFps*10)/10; S.renderer=game.config.renderType===Phaser.WEBGL?'WEBGL':'CANVAS';
  }
})();
