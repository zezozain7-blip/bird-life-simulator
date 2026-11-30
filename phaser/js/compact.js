// tap a compact notice to expand it; a second tap on a toast dismisses it (the old behaviour)
(function(){
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('#toasts .tcard,#goal,#sev,#tut-card,#hint'); if(!t) return;
    if(t.closest('button')&&t.id==='tut-card'&&e.target.closest('button')) return;
    if(!t.classList.contains('open')){ t.classList.add('open'); e.stopImmediatePropagation(); e.preventDefault(); setTimeout(function(){ t.classList.remove('open'); },6000); }
  },true);
})();

/* build label (changes every release so the player can tell which build is running) */
(function(){ BLS.BUILD='3D-m19'; function add(){ if(document.getElementById('bld-tag')) return; var d=document.createElement('div'); d.id='bld-tag'; d.textContent='build '+BLS.BUILD; d.style.cssText='position:fixed;left:6px;bottom:calc(66px + env(safe-area-inset-bottom));z-index:3;font:600 9px sans-serif;color:#fff;opacity:.55;pointer-events:none;text-shadow:0 1px 2px #000'; document.body.appendChild(d); } if(document.body) add(); else addEventListener('DOMContentLoaded',add); })();

/* 3D build: clearer bottom-nav icons (same inline-SVG set as the side buttons and market tabs) */
(function(){ var MAP={farm:'farm',birds:'birds',shop:'market',tasks:'tasks'}; var busy=false;
  function patch(){ var nav=document.getElementById('bottom-nav'); if(!nav||!BLS.Icons||busy) return; busy=true; try{ nav.querySelectorAll('button[data-t]').forEach(function(b){ var n=MAP[b.getAttribute('data-t')]; var ind=b.querySelector('.ind'); if(n&&ind&&ind.getAttribute('data-p')!==n){ ind.innerHTML=BLS.Icons.svg(n,26); ind.setAttribute('data-p',n); } }); } finally { busy=false; } }
  function init(){ var nav=document.getElementById('bottom-nav'); if(!nav) return setTimeout(init,300); patch(); new MutationObserver(function(){ patch(); }).observe(nav,{childList:true,subtree:true}); }
  init(); })();
