// v0.56: accessibility labels for icon-only buttons + "empty farm" rescue chip.
(function(){
  'use strict';
  var L={
    'b-build':['وضع البناء','Build mode'],'b-tasks':['المهام','Tasks'],'b-tools':['الأدوات','Tools'],
    'b-zin':['تكبير','Zoom in'],'b-zout':['تصغير','Zoom out'],'b-center':['توسيط الكاميرا','Center camera'],
    'b-speed':['سرعة اللعب','Game speed'],'b-skip':['تخطّي الوقت','Skip time'],'b-snd':['الصوت','Sound'],
    'b-feeder':['املأ المعلف','Refill feeder'],'b-water':['املأ المشرب','Refill drinker'],'b-fly':['طيّر السرب','Fly the flock'],
    'sheet-x':['إغلاق','Close'],'hubb':['ملف المزرعة','Farm hub'],'b-lang':['اللغة','Language'],'bnb':['الهدف الحالي','Current goal']
  };
  function isAr(){ try{ return !BLS.Sim.G||BLS.Sim.G.lang!=='en'; }catch(e){ return true; } }
  function label(){
    var a=isAr();
    Object.keys(L).forEach(function(id){ var e=document.getElementById(id); if(e) e.setAttribute('aria-label',L[id][a?0:1]); });
    var nav=document.getElementById('bottom-nav'); if(nav) nav.setAttribute('role','navigation');
    var sh=document.getElementById('sheet'); if(sh){ sh.setAttribute('role','dialog'); sh.setAttribute('aria-modal','true'); }
  }
  // rescue chip: no birds and no eggs left -> point the player to the market instead of a silent dead end
  var chip=null;
  function rescue(){
    var G=BLS.Sim&&BLS.Sim.G; if(!G||!G.birds) return;
    var empty=G.birds.length===0&&(!G.eggs||G.eggs.length===0);
    if(empty&&!chip){
      chip=document.createElement('button'); chip.id='rescue32';
      chip.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(150px + env(safe-area-inset-bottom));z-index:9;padding:10px 16px;border-radius:22px;border:1.5px solid #d8b04a;background:#2c261d;color:#f5ead2;font:700 14px/1.4 inherit;box-shadow:0 4px 14px #0009;max-width:86%';
      chip.onclick=function(){ var b=document.querySelectorAll('#bottom-nav button')[2]; if(b) b.click(); };
      document.body.appendChild(chip);
    }
    if(chip){ chip.style.display=empty?'block':'none'; chip.textContent=isAr()?'🐦 المزرعة فاضية — اضغط واشتري طيور من السوق':'🐦 The farm is empty — tap to buy birds at the market'; }
  }
  function tick(){ try{ label(); rescue(); }catch(e){} }
  setInterval(tick,1500);
  var pend=false; new MutationObserver(function(){ if(pend) return; pend=true; setTimeout(function(){ pend=false; label(); },300); }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  tick();
})();
