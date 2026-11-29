// v0.71: loft levels, league, first-steps goals, extra alerts (+ Notification API), grain-to-bar, level-up stars, menu.
// Numbers are DESIGN CHOICE / ESTIMATE, see assets/REALISM.md v0.71.
BLS.V71 = (function(){
  var Sim=BLS.Sim, C=BLS.CFG, last={x:innerWidth/2,y:innerHeight*0.6};
  addEventListener('pointerdown',function(e){ last={x:e.clientX,y:e.clientY}; },true);
  function G(){ return Sim.G; }
  function ar(){ return !(G()&&G().lang==='en'); }
  function tx(a,b){ return ar()?a:b; }
  function st(){ var g=G(); if(!g) return null; var s=g.v71; if(!s){ s=g.v71={loft:1,tier:0,lw:0,hist:[],fs:{},tap:0,fed:0}; } if(!s.fs) s.fs={}; if(!s.hist) s.hist=[]; return s; }
  // ---- loft levels: more room for birds. cap: extra bird places (DESIGN CHOICE: 6+3*8 nests = 30, +4, +6 reaches the 40-bird limit)
  var LOFT=[ {lv:1,cap:0}, {lv:2,cap:4,need:6,cost:1500}, {lv:3,cap:6,need:10,cost:4000} ];
  function cap(){ var s=G()&&G().v71; if(!s) return 0; var t=0; for(var i=1;i<LOFT.length&&i<s.loft;i++) t+=LOFT[i].cap; return t; }
  function loftLevel(){ var s=G()&&G().v71; return s?s.loft:1; }
  function buyLoft(){ var s=st(), n=LOFT[s.loft]; if(!n) return false; if(G().level<n.need||G().coins<n.cost) return false; G().coins-=n.cost; s.loft++; Sim.emit('sfx','build'); Sim.emit('toast','🏠 '+tx('العشة بقت مستوى ','Loft is now level ')+s.loft); BLS.UI.hud(); Sim.save(); return true; }
  // ---- league
  var TIERS=[ {ar:'برونز',en:'Bronze',c:'#c98a4b'}, {ar:'فضة',en:'Silver',c:'#b9c3cc'}, {ar:'ذهب',en:'Gold',c:'#f2c33c'}, {ar:'بلاتين',en:'Platinum',c:'#7fd6d0'}, {ar:'ألماس',en:'Diamond',c:'#7fb8ff'} ];
  function leagueStep(){ var g=G(), s=st(), K=g.comp; if(!K||!K.last||K.last.week<=s.lw) return; var L=K.last; s.lw=L.week; var old=s.tier, msg='';
    if(L.place===1&&s.tier<TIERS.length-1){ s.tier++; var bonus=100*s.tier; g.coins+=bonus; msg='⬆️ '+tx('ترقية لدوري ','Promoted to ')+TIERS[s.tier][ar()?'ar':'en']+' (+'+bonus+' 🪙)'; }
    else if((L.place===0||L.place===4)&&s.tier>0){ s.tier--; msg='⬇️ '+tx('نزلت لدوري ','Relegated to ')+TIERS[s.tier][ar()?'ar':'en']; }
    else msg='🏆 '+tx('فضلت في دوري ','Stayed in ')+TIERS[s.tier][ar()?'ar':'en'];
    s.hist.push({w:L.week,p:L.place,sc:L.score,t:old}); if(s.hist.length>8) s.hist.shift(); Sim.emit('toast',msg); BLS.UI.hud(); Sim.save(); }
  // ---- first steps (simpler start): 5 small goals, 25 coins each (game mechanic)
  var FS=[ {k:'tap',ar:'دوس على طائر وشوف كارته',en:'Tap a bird and read its card',ok:function(s){ return s.tap; }},
           {k:'feed',ar:'اشتري علف من السوق',en:'Buy feed from the market',ok:function(s){ return s.fed; }},
           {k:'egg',ar:'استنى أول بيضة',en:'Wait for the first egg',ok:function(){ return (G().stats.eggs||0)>0; }},
           {k:'hatch',ar:'استنى أول فرخ يفقس',en:'See the first chick hatch',ok:function(){ return (G().stats.hatched||0)>0; }},
           {k:'sell',ar:'بيع طائر أو نفّذ طلب',en:'Sell a bird or fill an order',ok:function(){ return (G().stats.sold||0)>0; }} ];
  var FS_REW=25;
  function fsDone(){ var s=st(); return FS.filter(function(f){ return s.fs[f.k]; }).length; }
  function fsReady(){ var s=st(); return FS.filter(function(f){ return !s.fs[f.k]&&f.ok(s); }); }
  // ---- alerts: bird hungry, egg about to hatch; Notification API only when the tab is hidden and permission was granted
  var lastBroke=0, hungryFlag={}, soonFlag={}, lastAlert=0;
  function notify(m){ try{ if(document.hidden&&window.Notification&&Notification.permission==='granted') new Notification('Bird Life Simulator',{body:m,tag:'bls'}); }catch(e){} }
  function alertStep(){ var g=G(); if(!g||!g.birds) return; var now=Date.now(), fresh=[];
    g.birds.forEach(function(b){ if(b.hunger>=80&&!hungryFlag[b.id]){ hungryFlag[b.id]=1; fresh.push(b); } else if(b.hunger<55) delete hungryFlag[b.id]; });
    if(fresh.length&&now-lastAlert>45000){ lastAlert=now; var m=fresh.length===1?tx(fresh[0].name+' جعان','%s is hungry'.replace('%s',fresh[0].name)):tx(fresh.length+' طيور جعانة',fresh.length+' birds are hungry'); Sim.emit('event','🍽️ '+m,'birds',fresh.length===1?fresh[0].id:undefined); notify(m); }
    if(g.birds.length&&g.feed<0.5&&Sim.feeders().every(function(u){ return u.grain<0.05; })&&g.coins<Sim.feedPrice()&&now-lastBroke>120000){ lastBroke=now; Sim.emit('event','⚠️ '+tx('مفيش علف ولا فلوس لشراء كيس. بيع طائر أو بيضة قبل ما الطيور تجوع.','No feed and not enough coins for a bag. Sell a bird or an egg before the flock starves.'),'market'); }
    (g.eggs||[]).forEach(function(e){ if(!e.dead&&!soonFlag[e.id]&&e.prog>=C.EGG_INCUBATION_H-12){ soonFlag[e.id]=1; var m=tx('بيضة في العش '+(e.nest+1)+' هتفقس قريب','Egg in nest '+(e.nest+1)+' hatches soon'); Sim.emit('event','🥚 '+m,'breeding'); notify(m); } }); }
  function grainFly(){ var tgt=document.getElementById('h-feed'); if(!tgt||BLS.REDUCED||(BLS.Life&&BLS.Life.isSaver())) return; var r=tgt.parentNode.getBoundingClientRect();
    for(var i=0;i<6;i++){ var d=document.createElement('div'); d.innerHTML='<span class="ic" data-ic="grain" data-sz="24"></span>'; if(BLS.Icons) BLS.Icons.fill(d); d.style.cssText='position:fixed;z-index:60;pointer-events:none;font-size:20px;left:'+last.x+'px;top:'+last.y+'px;'; document.body.appendChild(d);
      var dx=r.left+r.width/2-last.x+(Math.random()*20-10), dy=r.top+r.height/2-last.y;
      var a=d.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+(dx*0.4+(Math.random()*60-30))+'px,'+(dy*0.4-50)+'px) scale(1.2)',opacity:1,offset:0.4},{transform:'translate('+dx+'px,'+dy+'px) scale(.4)',opacity:0.2}],{duration:750+i*70,easing:'ease-in'});
      a.onfinish=(function(el){ return function(){ el.remove(); }; })(d); } }
  var lastFeed=null;
  function poll(){ var g=G(); if(!g) return; var s=st(); if(lastFeed!==null&&g.feed>lastFeed+0.05){ s.fed=1; grainFly(); } lastFeed=g.feed; try{ leagueStep(); alertStep(); }catch(e){} }
  // ---- menu overlay
  function menu(){ var g=G(), s=st(), t=TIERS[s.tier];
    var fsRows=FS.map(function(f){ var done=!!s.fs[f.k], rd=!done&&f.ok(s); return '<div class="rw"><div class="nm">'+(done?'✅ ':rd?'🎁 ':'⬜ ')+(ar()?f.ar:f.en)+'</div>'+(rd?'<button data-fs="'+f.k+'">+'+FS_REW+' 🪙</button>':'')+'</div>'; }).join('');
    var nx=LOFT[s.loft], loft='<p><b>'+tx('مستوى العشة ','Loft level ')+s.loft+'</b> · '+tx('مكان للطيور: ','Bird places: ')+Math.min(C.MAX_BIRDS,Sim.popCap())+'</p>'+(nx?'<div class="rw"><div class="nm">'+tx('مستوى ','Level ')+nx.lv+' (+'+nx.cap+' '+tx('أماكن','places')+')<br><small>'+tx('محتاج مستوى لاعب ','Needs player level ')+nx.need+'</small></div><button id="lf-go"'+((g.level>=nx.need&&g.coins>=nx.cost)?'':' disabled')+'>'+nx.cost+' 🪙</button></div>':'<p>'+tx('أعلى مستوى.','Max level.')+'</p>');
    var hist=s.hist.slice(-5).reverse().map(function(h){ return tx('أسبوع ','Week ')+h.w+': '+(h.p?tx('مركز ','place ')+h.p+' ('+h.sc+')':tx('ماشتركتش','missed')); }).join('<br>');
    var lg='<p><b style="color:'+t.c+';-webkit-text-stroke:.7px #3b2a1e">'+tx('دوري ','League: ')+t[ar()?'ar':'en']+'</b> ('+(s.tier+1)+'/'+TIERS.length+')</p><p><small>'+tx('المركز الأول في عرض الأسبوع = ترقية وجايزة. المركز الأخير أو عدم الاشتراك = نزول. كل دوري أعلى بيرفع مستوى المنافسين.','Win the weekly show to be promoted (with a bonus). Last place or skipping it relegates you. Each higher league makes the rivals stronger.')+'</small></p>'+(hist?'<p><small>'+hist+'</small></p>':'');
    var perm=window.Notification?Notification.permission:'unsupported';
    var nt='<p><small>'+tx('إشعارات المتصفح بتظهر بس والصفحة مفتوحة في الخلفية. مفيش إشعارات والتطبيق مقفول.','Browser notifications only show while the page stays open in the background. Nothing arrives when it is closed.')+'</small></p>'+(perm==='granted'?'<p>🔔 '+tx('الإشعارات شغّالة','Notifications are on')+'</p>':perm==='denied'?'<p>🔕 '+tx('مرفوضة من المتصفح','Blocked in the browser')+'</p>':perm==='unsupported'?'<p>'+tx('المتصفح مش بيدعم الإشعارات','Not supported here')+'</p>':'<button id="nt-go" style="width:100%">🔔 '+tx('شغّل الإشعارات','Turn on notifications')+'</button>');
    var o=BLS_OV('<h3>⭐ '+tx('الأهداف والمزرعة','Goals and farm')+'</h3><h4>'+tx('أول خطوات ('+fsDone()+'/5)','First steps ('+fsDone()+'/5)')+'</h4>'+fsRows+'<h4>🏠 '+tx('توسعة العشة','Loft expansion')+'</h4>'+loft+'<h4>🏆 '+tx('الدوري','League')+'</h4>'+lg+'<h4>🔔 '+tx('الإشعارات','Alerts')+'</h4>'+nt+'<p class="est">'+tx('الأرقام اختيار تصميم، مش أرقام حقيقية.','Numbers are design choices, not real-world figures.')+'</p><button id="mn-x" style="margin-top:10px;width:100%">'+tx('إغلاق','Close')+'</button>');
    o.querySelector('#mn-x').onclick=function(){ o.remove(); };
    o.querySelectorAll('[data-fs]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-fs'); if(s.fs[k]) return; s.fs[k]=1; g.coins+=FS_REW; Sim.emit('sfx','coin'); BLS.UI.hud(); Sim.save(); o.remove(); menu(); }; });
    var lb=o.querySelector('#lf-go'); if(lb) lb.onclick=function(){ if(buyLoft()){ o.remove(); menu(); } };
    var nb=o.querySelector('#nt-go'); if(nb) nb.onclick=function(){ try{ Notification.requestPermission().then(function(){ o.remove(); menu(); }); }catch(e){} };
  }
  // ---- loft flags on the roof edge (visual)
  function flags(c,t,gy){ var n=loftLevel()-1; for(var i=0;i<n;i++){ var x=520+i*44, w=Math.sin(t*3+i)*3; gy=gy-74; c.save(); c.strokeStyle='#3b2a1e'; c.lineWidth=2; c.beginPath(); c.moveTo(x,gy-40); c.lineTo(x,gy-4); c.stroke(); c.fillStyle=i?'#4aa8e0':'#e8553a'; c.beginPath(); c.moveTo(x,gy-40); c.lineTo(x+22+w,gy-34); c.lineTo(x,gy-27); c.closePath(); c.fill(); c.stroke(); c.restore(); } }
  function compBadge(){ try{ var b=document.getElementById('sheet-body'), t=TIERS[st().tier]; if(!b) return; var d=document.createElement('div'); d.style.cssText='margin:6px 0 10px;padding:8px 12px;border:3px solid #3b2a1e;border-radius:16px;background:#fff;font-weight:900;cursor:pointer'; d.innerHTML='🏆 '+tx('الدوري: ','League: ')+'<span style="color:'+t.c+';-webkit-text-stroke:.7px #3b2a1e">'+t[ar()?'ar':'en']+'</span> <small>('+(st().tier+1)+'/'+TIERS.length+')</small>'; d.onclick=menu; b.insertBefore(d,b.firstChild); }catch(e){} }
  function init(){
    var tl=document.getElementById('tools'); if(tl&&!document.getElementById('b-more')){ var b=document.createElement('button'); b.className='sq'; b.id='b-more'; b.setAttribute('data-ic','star'); b.title='Goals'; tl.appendChild(b); if(BLS.Icons) BLS.Icons.fill(tl); }
    var m=document.getElementById('b-more'); if(m) m.onclick=menu;
    Sim.on('levelup',function(){ var cm=BLS.Scene.cam; BLS.FX.burst('spark',cm.x,cm.y+40); setTimeout(function(){ BLS.FX.burst('spark',cm.x,cm.y+120); },350); });
    Sim.on('event',function(m,go){ var g=G(); if(!g||!document.hidden) return; var h=BLS.TXT[g.lang||'ar'].ev_hatch.split('{0}')[0]; if(go==='breeding'&&m.indexOf(h)===0) return; if(m.indexOf('🍽️')===0||m.indexOf('🥚')===0) return; notify(m); });
    if(BLS.Scene&&BLS.Scene.select&&!BLS.Scene._v71){ var o=BLS.Scene.select; BLS.Scene.select=function(id){ if(id>=0&&G()){ st().tap=1; } return o.apply(this,arguments); }; BLS.Scene._v71=1; }
    setInterval(poll,600);
  }
  setTimeout(init,0);
  return {compBadge:compBadge,grainFly:grainFly,cap:cap,loftLevel:loftLevel,menu:menu,flags:flags,TIERS:TIERS,LOFT:LOFT,st:st,buyLoft:buyLoft};
})();
