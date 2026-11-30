// Decoration shop for the 3D build. Items are bought here, then placed and moved with the move mode (v30_3d.js). Saved in G.d3.
(function(){
  var Sim=BLS.Sim, D=BLS.Decor3D;
  function ar(){ var g=Sim.G; return !g||(g.lang||'ar')==='ar'; }
  function tx(a,e){ return ar()?a:e; }
  function findSpot(k,id){
    var G=Sim.G, E=window.BLS_EDIT; if(!E||!E.okSpot) return null;
    var tmp={id:id,k:k,x:7,y:6,rot:0}; G.d3.push(tmp); var best=null;
    var c=[]; for(var x=2;x<=12.2;x+=0.5) for(var y=0.5;y<=16.4;y+=0.5) c.push([x,y,Math.hypot(x-7,(y-9)*0.8)]); c.sort(function(a,b){ return a[2]-b[2]; });
    for(var i=0;i<c.length;i++){ tmp.x=c[i][0]; tmp.y=c[i][1]; if(E.okSpot(tmp.x,tmp.y,'d'+id)){ best=[tmp.x,tmp.y]; break; } }
    G.d3.pop(); return best;
  }
  function buy(k){
    var G=Sim.G, T=D.byKey[k]; if(!T) return false; G.d3=G.d3||[]; if(G.coins<T.p){ Sim.emit('toast',tx('محتاج عملات أكتر','Not enough coins')); return false; }
    var id=(G.d3n=(G.d3n||0)+1); var sp=findSpot(k,id); if(!sp){ G.d3n--; Sim.emit('toast',tx('مفيش مكان فاضي كفاية على السطح','No free spot on the roof')); return false; }
    G.coins-=T.p; G.d3.push({id:id,k:k,x:sp[0],y:sp[1],rot:0}); Sim.emit('sfx','build'); Sim.emit('toast','✅ '+(ar()?T.ar:T.en)+' '+tx('اتحطت على السطح. حرّكها من وضع التحريك','placed on the roof. Move it with move mode')); BLS.UI.hud&&BLS.UI.hud(); Sim.save(); return true;
  }
  // tower capacity is wired to gameplay through the housing-capacity hook (popCap = base + per-nest + V71.cap()); capped by MAX_BIRDS (40) as before
  function towerCap(){ var G=Sim.G, n=0; (G&&G.d3||[]).forEach(function(d){ var T=D.byKey[d.k]; if(T&&T.cap) n+=T.cap; }); return n; }
  BLS.Decor3D.towerCap=towerCap;
  if(BLS.V71&&BLS.V71.cap){ var oc=BLS.V71.cap; BLS.V71.cap=function(){ return (oc.apply(this,arguments)||0)+towerCap(); }; }
  function shop(){
    var G=Sim.G; G.d3=G.d3||[]; var cnt={}; G.d3.forEach(function(d){ cnt[d.k]=(cnt[d.k]||0)+1; });
    var rows=D.list.filter(function(d){ return !d.tower&&!d.loftm; }).map(function(d){ return '<div class="rw"><div class="nm"><b>'+(ar()?d.ar:d.en)+'</b>'+(cnt[d.k]?' <small>×'+cnt[d.k]+'</small>':'')+'</div><button data-k="'+d.k+'"'+(G.coins>=d.p?'':' disabled')+'>'+d.p+' 🪙</button></div>'; }).join('');
    var o=BLS_OV('<h3>'+tx('الزينة','Decorations')+'</h3><button id="dc-lf" style="width:100%;margin-bottom:8px">🏠 '+tx('أشكال الغيّة (15 شكل)','Loft designs (15)')+'</button><button id="dc-mv" style="width:100%;margin-bottom:8px">✋ '+tx('تحريك الأغراض على السطح','Move things on the roof')+'</button><p class="est">'+tx('زينة شكلية بس، من غير أي ميزة في اللعب. الأسعار اختيار تصميم (DESIGN CHOICE). البيع بنص السعر.','Looks only, no gameplay bonus. Prices are a design choice. Selling gives half back.')+'</p>'+rows+'<h3 style="margin-top:12px">🕊️ '+tx('أبراج الحمام','Pigeon towers')+'</h3><p class="est">'+tx('كل برج بيزوّد سعة الطيور (تصميم اللعبة). مش بيزوّد عششة جديدة لسه.','Each tower adds bird housing capacity (game mechanic). It does not add new nests yet.')+'</p>'+D.list.filter(function(d){ return d.tower; }).map(function(d){ return '<div class="rw"><div class="nm"><b>'+(ar()?d.ar:d.en)+'</b>'+(cnt[d.k]?' <small>×'+cnt[d.k]+'</small>':'')+'<br><small>+'+d.cap+' '+tx('طير سعة','bird capacity')+'</small></div><button data-k="'+d.k+'"'+(G.coins>=d.p?'':' disabled')+'>'+d.p+' 🪙</button></div>'; }).join('')+'<button id="dc-x" style="margin-top:10px;width:100%">'+tx('إغلاق','Close')+'</button>');
    o.querySelector('#dc-x').onclick=function(){ o.remove(); };
    o.querySelector('#dc-lf').onclick=function(){ o.remove(); loftShop(); };
    o.querySelector('#dc-mv').onclick=function(){ o.remove(); BLS_EDIT.toggle(true); };
    o.querySelectorAll('[data-k]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-k'); if(buy(k)){ o.remove(); BLS_EDIT.toggle(true); var t=BLS_EDIT.targets(); var last=t.filter(function(q){ return q.decor; }).pop(); if(last){ BLS_EDIT.sel=last.id; BLS.Scene.focus(last.x,last.y,0,1); } } }; });
  }
  function loftShop(){
    var G=Sim.G; G.d3=G.d3||[]; G.lofts=G.lofts||[]; var cur=G.loftStyle||'';
    var rows='<div class="rw"><div class="nm"><b>'+tx('الغيّة الأصلية','Original loft')+'</b></div>'+(cur?'<button data-r="">'+tx('رجّع الأصلية (ببلاش)','Restore (free)')+'</button>':'<button disabled>✔</button>')+'</div>';
    BLS_LOFTS.list.forEach(function(d){ var own=G.lofts.indexOf(d.sk)>=0, on=cur===d.sk; rows+='<div class="rw"><div class="nm"><b>'+(ar()?d.ar.replace('غيّة: ',''):d.en.replace('Loft: ',''))+'</b></div><button data-a="'+d.k+'"'+(G.coins>=d.p?'':' disabled')+'>'+tx('زوّد على السطح','Add to roof')+' · '+d.p+' 🪙</button><button data-r="'+d.sk+'"'+(on?' disabled':(own||G.coins>=d.p?'':' disabled'))+'>'+(on?'✔ '+tx('شغّالة','In use'):own?tx('بدّل الغيّة (ببلاش)','Use as main loft (free)'):tx('بدّل الغيّة','Replace main loft')+' · '+d.p+' 🪙')+'</button></div>'; });
    var o=BLS_OV('<h3>🏠 '+tx('أشكال الغيّة','Loft designs')+'</h3><p class="est">'+tx('شكل بس، من غير أي ميزة في اللعب: العشش والسعة زي ما هي. الأسعار اختيار تصميم (DESIGN CHOICE). بعد ما تشتري شكل تقدر تبدّل بينه وبين غيره ببلاش.','Looks only: nests and capacity are unchanged. Prices are a design choice. Once bought, you can switch designs for free.')+'</p>'+rows);
    o.querySelectorAll('[data-a]').forEach(function(b){ b.onclick=function(){ if(buy(b.getAttribute('data-a'))){ o.remove(); BLS_EDIT.toggle(true); var t=BLS_EDIT.targets(); var last=t.filter(function(q){ return q.decor; }).pop(); if(last){ BLS_EDIT.sel=last.id; BLS.Scene.focus(last.x,last.y,0,1); } } }; });
    o.querySelectorAll('[data-r]').forEach(function(b){ b.onclick=function(){ var sk=b.getAttribute('data-r'); if(sk){ var d=D.byKey['loft_'+sk]; if(G.lofts.indexOf(sk)<0){ if(G.coins<d.p){ Sim.emit('toast',tx('محتاج عملات أكتر','Not enough coins')); return; } G.coins-=d.p; G.lofts.push(sk); } } G.loftStyle=sk; Sim.emit('sfx','build'); BLS.UI.hud&&BLS.UI.hud(); Sim.save(); o.remove(); loftShop(); }; });
  }
  BLS.Decor3D.loftShop=loftShop;
  BLS.Life.shop=shop; BLS.Decor3D.shop=shop; BLS.Decor3D.buy=buy;
  setTimeout(function(){ var d=document.getElementById('b-decor'); if(d) d.onclick=shop; },200);
})();
