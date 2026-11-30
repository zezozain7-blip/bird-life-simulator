// 3D-only: optional "city view" toggle. Camera only; no gameplay change.
(function(){
  function init(){
    var b=document.createElement('button'); b.id='cityview-btn'; b.type='button'; b.textContent='🏙';
    b.setAttribute('aria-label','City view');
    b.style.cssText='position:fixed;left:10px;top:272px;width:44px;height:44px;border-radius:50%;border:2px solid #5a3a1c;background:linear-gradient(#a8764a,#7a4e2c);color:#fff;font-size:22px;z-index:30;box-shadow:0 2px 0 #3a2410;padding:0;touch-action:manipulation';
    var prev=0.84;
    b.addEventListener('click',function(){
      var S=window.BLS&&BLS.Scene; if(!S) return; var on=!window.BLS_CITYVIEW; window.BLS_CITYVIEW=on;
      var cs=S.camState; if(cs){ if(on){ prev=cs.gpitch; cs.gpitch=0.55; cs.gyaw=0; } else cs.gpitch=prev||0.84; }
      b.style.filter=on?'brightness(1.3)':'';
    });
    document.body.appendChild(b);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else setTimeout(init,300);
})();
