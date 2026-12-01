/* 3D-only HUD regroup: bottom nav is the only navigation; duplicates hidden; extra tools live inside "More" */
(function(){ if(!window.BLS_3D&&!document.getElementById('b-build')) return;
  var st=document.createElement('style');
  st.textContent='#b-build,#hubb,#cityview-btn,#set3d-btn,#sheet-x:not(.show){display:none!important}';
  document.head.appendChild(st);
  // settings gear: find the unnamed floating gear button and tag it
  function tag(){ Array.prototype.forEach.call(document.querySelectorAll('body > button'),function(b){ if(!b.id&&/⚙/.test(b.textContent||'')){ b.id='set3d-btn'; } }); }
  tag(); setTimeout(tag,1500); setTimeout(tag,4000);
  new MutationObserver(function(ms){ var g=document.querySelector('.moregrid'); if(!g||g.getAttribute('data-h3d')) return; g.setAttribute('data-h3d','1'); tag();
    function add(ic,label,id){ var src=document.getElementById(id); if(!src) return; var b=document.createElement('button'); b.innerHTML='<span aria-hidden="true">'+ic+'</span>'+label; b.onclick=function(){ var o=g.closest('.ov,#ov,div'); document.querySelectorAll('.moregrid').forEach(function(x){ var p=x.parentNode; while(p&&p!==document.body&&p.parentNode!==document.body) p=p.parentNode; if(p&&p!==document.body) p.remove(); }); src.click(); }; g.appendChild(b); }
    var ar=document.documentElement.lang!=='en';
    add('⚙️',ar?'الإعدادات والحساب':'Settings & account','set3d-btn'); add('🏙',ar?'منظر المدينة':'City view','cityview-btn'); add('🏅',ar?'الإنجازات':'Achievements','hubb');
  }).observe(document.body,{childList:true,subtree:true});
})();
