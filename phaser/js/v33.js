// v0.59: keeper systems (vet plan, homing races, rings and pedigree, molting, buyer visits, manure, bird bath, heat alert, loft diary,
// per-breed coo) and the merged "Quests and Encyclopedia" hub. State lives in G.v33 (created lazily, so every old save loads safely).
// NUMBERS: each constant says REAL (sourced) or ESTIMATE / Game mechanic. See assets/REALISM.md v0.59.
(function(){
  var Sim=BLS.Sim, UI=BLS.UI, Gen=BLS.Gen, T=BLS.T;
  function $(i){ return document.getElementById(i); }
  function ar(){ return !(Sim.G&&Sim.G.lang==='en'); }
  function tx(a,e){ return ar()?a:e; }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function G(){ return Sim.G; }
  function OV(h){ return BLS_OV(h); }
  var K={
    PMV_MIN_D:42,        // REAL: first paramyxo shot at 6 weeks (Neorni vaccination schedule 2026)
    POX_MIN_D:70,        // REAL: smallpox at 10 weeks (same schedule)
    PMV_VALID_D:365, POX_VALID_D:365,   // ESTIMATE: yearly booster is common practice; exact interval depends on the vaccine
    WORM_VALID_D:84,     // ESTIMATE: worming about every 12 weeks, and before breeding and racing (vet tables differ)
    P_PMV:45, P_POX:40, P_WORM:15,       // ESTIMATE: EGP per bird, no sourced Egyptian price list
    OUTBREAK_P:0.015, OUTBREAK_HIT:0.5,  // ESTIMATE: daily outbreak chance, share of unprotected birds hit (Game mechanic)
    CUT_PMV:0.9, CUT_POX:0.9, CUT_WORM:0.6, // ESTIMATE: share of cases a valid shot or worming cancels (Game mechanic)
    MOLT_SEASON:2, MOLT_HUNGER:6, MOLT_SPEED:0.9, // ESTIMATE: molt in autumn (real: late summer to autumn), extra hunger per day, speed factor
    SPEED:1200, SPEED_SPREAD:0.08,       // loftoria.eu speed calculator uses 1200 m/min as its expected speed (REAL example); level flight rarely exceeds ~96 km/h = 1600 m/min (pigeonpedia.com), so speed is capped there
    LOSS_BASE:0.02, LOSS_PER100:0.01, BACK_P:0.7, BACK_H:72, // ESTIMATE: loss chance, share of lost birds that come home, hours until they do
    REST_H:24, TIRED:{h:25,t:30,st:8,hp:2}, // ESTIMATE: rest between races, hunger/thirst/stress/health cost per 100 km
    FEE0:20, FEE_PER_KM:0.1, PRIZE:[8,4,2], RIVALS:12, // ESTIMATE: entry fee EGP, prize multiples of the fee for places 1-3
    DIST:[[100,1],[200,2],[300,3],[500,4]], // km and level to unlock: REAL race classes start near 200 km (short 200-400); 100 km is a training class (design)
    DROP_G:10, MANURE_EGP:12,            // REAL: dry droppings 8-12 g per bird per day (kleinlogel.de); ESTIMATE: EGP per kg
    BATH_COST:120, BATH_CD_H:84, BATH_CLEAN:35, // ESTIMATE: price, 3.5 days between baths (pigeons bathe 1-2 times a week), cleanliness gain
    BUY_P:0.35, BUY_PREM:[1.3,1.6], BUY_H:72, // ESTIMATE: daily chance of a buyer visit, premium over the sell price, waiting time
    PED_PER_GEN:0.03                       // ESTIMATE: +3% sell price per documented ancestor generation (up to 3)
  };
  BLS.V33K=K;
  function S(){ var g=G(); if(!g) return null; var s=g.v33;
    if(!s){ s=g.v33={ver:1,vac:{},worm:{},ring:{},rest:{},bath:{own:0,last:-999},man:{unc:0,stock:0},buyers:[],diary:[],miss:[],lines:[],st:{races:0,wins:0,pod:0,vacc:0,worm:0,bath:0,kg:0,buy:0},lastDay:Sim.dayNum(),snap:null,mon:{},seq:0}; }
    return s; }
  function day(){ return Sim.dayNum(); }
  function line(t){ var s=S(); if(s){ s.lines.push(t); if(s.lines.length>12) s.lines.shift(); } }
  var NAMES=['أبو أحمد','الحاج سيد','عم محمود','أستاذ هاني','مدحت','أبو يوسف','Mr. Karim','Haji Sayed'];
  // ---------- rings and pedigree
  function ring(b){ var s=S(); if(!s.ring[b.id]){ s.ring[b.id]='EG-'+String(new Date().getFullYear()%100)+'-'+String(10000+b.id*7%90000).slice(-5); } return s.ring[b.id]; }
  function depth(id){ var A=G().archive||{}; function d(i,n){ if(n===0) return 0; var a=A[i]; if(!a) return 0; var P=(a.parents||[]).filter(function(p){ return p>0&&A[p]; }); if(!P.length) return 0; return 1+Math.max.apply(null,P.map(function(p){ return d(p,n-1); })); } return d(id,3); }
  BLS.PED=function(b){ try{ return 1+K.PED_PER_GEN*depth(b.id); }catch(e){ return 1; } };
  function lineage(b){ var A=G().archive||{}; function nm(i){ var a=A[i]; return i>0&&a?esc(a.name)+(a.sex==='M'?' ♂':' ♀'):'?'; }
    var P=(A[b.id]&&A[b.id].parents)||[-1,-1]; var gp=[]; P.forEach(function(p){ var q=(p>0&&A[p])?A[p].parents:[-1,-1]; gp.push(q[0],q[1]); });
    return '<div class="ped"><div class="ped-h"><b>'+esc(b.name)+'</b><span>'+ring(b)+'</span></div><div class="ped-g"><div>'+tx('الأب','Sire')+': '+nm(P[0])+'</div><div>'+tx('الأم','Dam')+': '+nm(P[1])+'</div></div><div class="ped-g s">'+gp.map(nm).map(function(x,i){ return '<div>'+['أبو الأب|Sire sire','أم الأب|Sire dam','أبو الأم|Dam sire','أم الأم|Dam dam'][i].split('|')[ar()?0:1]+': '+x+'</div>'; }).join('')+'</div><div class="ped-n">'+tx('أجيال موثقة','Documented generations')+': '+depth(b.id)+' / 3 · '+tx('زيادة سعر البيع','Sell price bonus')+': +'+Math.round(K.PED_PER_GEN*depth(b.id)*100)+'%</div></div>'; }
  // ---------- vaccines, worming, molt
  function ageD(b){ return b.age/24; }
  function vOK(b,k){ var s=S(), v=s.vac[b.id]; if(!v||v[k]===undefined) return false; return day()-v[k]<(k==='pmv'?K.PMV_VALID_D:K.POX_VALID_D); }
  function wOK(b){ var w=S().worm[b.id]; return w!==undefined&&day()-w<K.WORM_VALID_D; }
  function needs(b){ var n=[]; if(ageD(b)>=K.PMV_MIN_D&&!vOK(b,'pmv')) n.push('pmv'); if(ageD(b)>=K.POX_MIN_D&&!vOK(b,'pox')) n.push('pox'); if(ageD(b)>=K.PMV_MIN_D&&!wOK(b)) n.push('worm'); return n; }
  function price(k){ return k==='pmv'?K.P_PMV:k==='pox'?K.P_POX:K.P_WORM; }
  function give(b,k){ var s=S(), g=G(), p=price(k); if(g.coins<p) return false; g.coins-=p; if(k==='worm'){ s.worm[b.id]=day(); s.st.worm++; } else { (s.vac[b.id]=s.vac[b.id]||{})[k]=day(); s.st.vacc++; } return true; }
  function molting(b){ return Sim.season()===K.MOLT_SEASON&&Sim.stageOf(b)==='adult'; }
  function statusChips(b){ var h=''; function c(t,cl){ h+='<span class="chip '+cl+'">'+t+'</span>'; }
    c(vOK(b,'pmv')?'💉 PMV ✓':(ageD(b)>=K.PMV_MIN_D?'💉 PMV ✗':'💉 PMV '+tx('بعد','at')+' '+K.PMV_MIN_D+tx(' يوم',' d')),vOK(b,'pmv')?'ok':'no');
    c(vOK(b,'pox')?'💉 '+tx('جدري','Pox')+' ✓':(ageD(b)>=K.POX_MIN_D?'💉 '+tx('جدري','Pox')+' ✗':'💉 '+tx('جدري','Pox')+' '+tx('بعد','at')+' '+K.POX_MIN_D+tx(' يوم',' d')),vOK(b,'pox')?'ok':'no');
    c(wOK(b)?'🪱 '+tx('مدوّد','Wormed')+' ✓':'🪱 '+tx('مدوّد','Wormed')+' ✗',wOK(b)?'ok':'no'); if(molting(b)) c('🪶 '+tx('بيغيّر الريش','Molting'),'warn'); return h; }
  function vetOpen(){
    var g=G(), s=S(), bs=g.birds.slice().sort(function(a,b){ return a.id-b.id; }), tot={pmv:0,pox:0,worm:0}, cost=0;
    bs.forEach(function(b){ needs(b).forEach(function(k){ tot[k]++; cost+=price(k); }); });
    var rows=bs.map(function(b){ var n=needs(b); return '<div class="v33r"><div class="v33n"><b>'+esc(b.name)+'</b> '+(b.sex==='M'?'♂':'♀')+'<small>'+ring(b)+'</small></div><div class="chips">'+statusChips(b)+'</div>'+(n.length?'<button class="v33b" data-b="'+b.id+'">'+tx('اطعّم','Treat')+' · '+n.reduce(function(a,k){ return a+price(k); },0)+' 🪙</button>':'')+'</div>'; }).join('')||'<p>'+tx('مفيش طيور','No birds')+'</p>';
    var o=OV('<h3>🩺 '+tx('العيادة','Vet plan')+'</h3><p class="v33p">'+tx('التطعيم من 6 أسابيع (PMV) و10 أسابيع (جدري)، والتدويد كل 12 أسبوع تقريباً. الحمام المطعّم بيتصاب أقل. الأسعار تقدير.','Shots from 6 weeks (PMV) and 10 weeks (pox), worming about every 12 weeks. Protected birds get sick less. Prices are estimates.')+'</p><button id="v-all" class="v33b big" '+(cost&&g.coins>=cost?'':'disabled')+'>💉 '+tx('اعمل الكل','Do all')+' · '+cost+' 🪙 ('+tot.pmv+' PMV, '+tot.pox+' '+tx('جدري','pox')+', '+tot.worm+' '+tx('تدويد','worm')+')</button><div class="v33l">'+rows+'</div><button id="v-x" class="v33b alt big">'+tx('إغلاق','Close')+'</button>');
    o.querySelector('#v-x').onclick=function(){ o.remove(); };
    o.querySelector('#v-all').onclick=function(){ var n=0; g.birds.forEach(function(b){ needs(b).forEach(function(k){ if(give(b,k)) n++; }); }); if(n){ line('💉 '+n); Sim.emit('sfx','coin'); Sim.emit('toast','💉 '+n); } o.remove(); vetOpen(); UI.hud(); };
    o.querySelectorAll('[data-b]').forEach(function(e){ e.onclick=function(){ var b=Sim.bird(+e.getAttribute('data-b')); if(b){ needs(b).forEach(function(k){ give(b,k); }); } o.remove(); vetOpen(); UI.hud(); }; });
  }
  // disease filter + outbreaks (once per new case, checked every second)
  function checkDisease(){ var g=G(), s=S(); g.birds.forEach(function(b){ if(!b.dis||b.dis._c) return; b.dis._c=1; var k=b.dis.k, cut=0;
      if(k==='d_pox'&&vOK(b,'pox')) cut=K.CUT_POX; else if(k==='d_pmv'&&vOK(b,'pmv')) cut=K.CUT_PMV; else if(k==='d_gut'&&wOK(b)) cut=K.CUT_WORM;
      if(cut&&Math.random()<cut){ b.dis=null; Sim.emit('toast','💉 '+esc(b.name)+': '+tx('التطعيم حماه من المرض','protected by treatment')); line('💉 '+b.name); } }); }
  // ---------- races
  function raceElig(b){ if(Gen.breedOf(b.g)!=='homer') return tx('زاجل بس','Homers only'); if(Sim.stageOf(b)!=='adult') return tx('لسه صغير','Too young'); if(b.dis||b.iso) return tx('عيّان','Sick'); if(b.health<70) return tx('صحته ضعيفة','Low health'); if(b.hunger>70||b.thirst>70) return tx('جعان أو عطشان','Hungry or thirsty'); if(b.nest>=0) return tx('في عش','In a nest'); if(!vOK(b,'pmv')) return tx('محتاج PMV','Needs PMV'); var r=S().rest[b.id]; if(r&&r>G().t) return tx('بيرتاح','Resting'); return ''; }
  function fee(km){ return Math.round(K.FEE0+K.FEE_PER_KM*km); }
  function hm(min){ var h=Math.floor(min/60), m=Math.round(min%60); return h+tx(' س ',' h ')+(m<10?'0':'')+m+tx(' د',' m'); }
  function racesOpen(sel,km){
    var g=G(), s=S(); sel=sel||[]; km=km||K.DIST[0][0];
    var hom=g.birds.filter(function(b){ return Gen.breedOf(b.g)==='homer'; });
    var rows=hom.map(function(b){ var why=raceElig(b), on=sel.indexOf(b.id)>=0; return '<label class="v33r'+(why?' dis':'')+'"><input type="checkbox" data-b="'+b.id+'" '+(on?'checked ':'')+(why?'disabled':'')+'><span class="v33n"><b>'+esc(b.name)+'</b> '+(b.sex==='M'?'♂':'♀')+'<small>'+ring(b)+'</small></span><span class="chip '+(why?'no':'ok')+'">'+(why||tx('جاهز','Ready'))+'</span></label>'; }).join('')||'<p>'+tx('محتاج حمام زاجل (من السوق).','You need homers (buy them in the shop).')+'</p>';
    var ds=K.DIST.map(function(d){ var lock=g.level<d[1]; return '<button class="v33b'+(d[0]===km?'':' alt')+'" data-km="'+d[0]+'" '+(lock?'disabled':'')+'>'+d[0]+' km'+(lock?' 🔒'+tx(' م',' L')+d[1]:'')+'</button>'; }).join('');
    var cost=sel.length*fee(km);
    var o=OV('<h3>🏁 '+tx('سباق الزاجل','Homing race')+'</h3><p class="v33p">'+tx('الطيور بتتسيّب بعيد وترجع. السرعة بالمتر في الدقيقة. فيه احتمال إن طير يضيع (ممكن يرجع بعد أيام). الأرقام تقدير.','Birds are released far away and fly home. Speed is in metres per minute. A bird can get lost (it may return after some days). Numbers are estimates.')+'</p><div class="v33d">'+ds+'</div><div class="v33l">'+rows+'</div><button id="r-go" class="v33b big" '+(sel.length&&g.coins>=cost?'':'disabled')+'>🏁 '+tx('ابدأ السباق','Start race')+' · '+cost+' 🪙</button><button id="r-x" class="v33b alt big">'+tx('إغلاق','Close')+'</button>');
    o.querySelector('#r-x').onclick=function(){ o.remove(); };
    function cur(){ return [].slice.call(o.querySelectorAll('[data-b]:checked')).map(function(e){ return +e.getAttribute('data-b'); }).slice(0,5); }
    o.querySelectorAll('[data-b]').forEach(function(e){ e.onchange=function(){ var c=cur(); o.remove(); racesOpen(c,km); }; });
    o.querySelectorAll('[data-km]').forEach(function(e){ e.onclick=function(){ var c=cur(); o.remove(); racesOpen(c,+e.getAttribute('data-km')); }; });
    o.querySelector('#r-go').onclick=function(){ var c=cur(); o.remove(); runRace(c,km); };
  }
  function runRace(ids,km){
    var g=G(), s=S(), cost=ids.length*fee(km); if(!ids.length||g.coins<cost) return; g.coins-=cost; var mine=[], lostN=0, rows=[], i;
    ids.forEach(function(id){ var b=Sim.bird(id); if(!b||raceElig(b)) return; var vit=(b.g.vit||50)/100, mol=molting(b)?K.MOLT_SPEED:1, noise=1+(Math.random()*2-1)*K.SPEED_SPREAD;
      var spd=Math.min(1600,K.SPEED*(0.9+0.2*vit)*Math.sqrt(Math.max(0.3,b.health/100))*mol*noise); var lossP=(K.LOSS_BASE+K.LOSS_PER100*km/100)*(b.health<85?1.5:1)*(mol<1?1.3:1);
      mine.push({b:b,spd:spd,min:km*1000/spd,lost:Math.random()<lossP}); });
    var lv=1+0.01*g.level; for(i=0;i<K.RIVALS;i++){ var sp=Math.min(1600,K.SPEED*(0.9+0.2*Math.random())*lv); rows.push({who:NAMES[i%NAMES.length],spd:sp,min:km*1000/sp}); }
    mine.forEach(function(m){ if(!m.lost) rows.push({who:m.b.name,mine:m,spd:m.spd,min:m.min}); });
    rows.sort(function(a,b){ return a.min-b.min; }); var f=fee(km), pay=0;
    rows.forEach(function(r,idx){ r.rank=idx+1; if(r.mine&&idx<3){ r.prize=f*K.PRIZE[idx]; pay+=r.prize; s.st.pod++; if(idx===0) s.st.wins++; } });
    g.coins+=pay; s.st.races++;
    mine.forEach(function(m){ var b=m.b, sc=km/100; b.hunger=Math.min(100,b.hunger+K.TIRED.h*sc); b.thirst=Math.min(100,b.thirst+K.TIRED.t*sc); b.stress=Math.min(100,(b.stress||0)+K.TIRED.st*sc); b.health=Math.max(5,b.health-K.TIRED.hp*sc); s.rest[b.id]=g.t+K.REST_H*sc;
      if(m.lost){ lostN++; Sim.unpair(b); var i2=g.birds.indexOf(b); if(i2>=0) g.birds.splice(i2,1); if(Math.random()<K.BACK_P){ s.miss.push({b:b,back:g.t+K.BACK_H}); } else { g.deaths=g.deaths||[]; g.deaths.unshift({id:b.id,name:b.name,sex:b.sex,age:Math.floor(b.age/24),day:day(),c:'c_lost',why:null,dis:null,stage:'adult'}); g.stats.died=(g.stats.died||0)+1; if(g.archive&&g.archive[b.id]) g.archive[b.id].death=g.deaths[0]; } } });
    line('🏁 '+km+' km: '+(pay?'+'+pay+' 🪙':'—')); Sim.emit('sfx',pay?'level':'click'); UI.hud();
    var t='<h3>🏁 '+km+' km '+tx('— النتيجة','— Results')+'</h3><div class="v33l">'+rows.slice(0,10).map(function(r){ return '<div class="v33r'+(r.mine?' me':'')+'"><span class="rk">'+r.rank+'</span><span class="v33n"><b>'+esc(r.who)+'</b><small>'+hm(r.min)+' · '+Math.round(r.spd)+' m/min</small></span>'+(r.prize?'<span class="chip ok">+'+r.prize+' 🪙</span>':'')+'</div>'; }).join('')+'</div>';
    mine.forEach(function(m){ if(m.lost) t+='<div class="v33r lost"><span class="v33n"><b>'+esc(m.b.name)+'</b> '+tx('ضاع في السباق','got lost')+'</span></div>'; else if(!rows.slice(0,10).some(function(r){ return r.mine===m; })) { var rr=rows.filter(function(r){ return r.mine===m; })[0]; t+='<div class="v33r me"><span class="rk">'+rr.rank+'</span><span class="v33n"><b>'+esc(m.b.name)+'</b><small>'+hm(rr.min)+'</small></span></div>'; } });
    var o=OV(t+'<button id="r-x" class="v33b alt big">'+tx('تمام','OK')+'</button>'); o.querySelector('#r-x').onclick=function(){ o.remove(); };
  }
  function returnLost(){ var g=G(), s=S(); for(var i=s.miss.length-1;i>=0;i--){ var m=s.miss[i]; if(g.t>=m.back&&g.birds.length<Sim.popCap()){ s.miss.splice(i,1); var b=m.b; b.st='idle'; b.mate=-1; b.nest=-1; b.hunger=60; b.thirst=60; b.x=5; b.y=5; b.z=0; delete b.dis; g.birds.push(b); Sim.emit('toast','🕊️ '+esc(b.name)+' '+tx('رجع البيت','came back home')); line('🕊️ '+b.name); } } }
  // ---------- buyers
  function newBuyer(){ var g=G(), s=S(), keys=Object.keys(BLS.BREEDS).filter(function(k){ return BLS.BREEDS[k].lv<=g.level; }), own=g.birds.map(function(b){ return Gen.breedOf(b.g); });
    var br=(own.length&&Math.random()<0.7)?own[(Math.random()*own.length)|0]:keys[(Math.random()*keys.length)|0];
    s.seq++; s.buyers.push({id:s.seq,who:NAMES[(Math.random()*NAMES.length)|0],br:br,prem:K.BUY_PREM[0]+Math.random()*(K.BUY_PREM[1]-K.BUY_PREM[0]),exp:g.t+K.BUY_H}); Sim.emit('toast','🤝 '+tx('زبون جاي يشتري','A buyer is visiting')); }
  var arm=null;
  function buyersOpen(){
    var g=G(), s=S(); s.buyers=s.buyers.filter(function(b){ return b.exp>g.t; });
    var h=s.buyers.map(function(by){ var cand=g.birds.filter(function(b){ return Gen.breedOf(b.g)===by.br&&Sim.stageOf(b)==='adult'; });
      return '<div class="v33c"><div class="v33h"><b>'+esc(by.who)+'</b><span class="chip warn">'+tx('عايز','wants')+' '+T('br_'+by.br)+' · +'+Math.round((by.prem-1)*100)+'%</span></div><small>'+tx('باقي','Left')+': '+Math.max(1,Math.round((by.exp-g.t)/24*10)/10)+tx(' يوم',' d')+'</small>'
       +(cand.map(function(b){ var p=Sim.sellPrice(b), tot=Math.round(p*by.prem), a=arm===by.id+':'+b.id, w=''; if(a&&b.mate>=0){ var m=Sim.bird(b.mate); if(m) w='<div class="pw">⚠ '+esc(b.name)+' '+tx('متجوز مع','is paired with')+' '+esc(m.name)+'</div>'; }
         return w+'<div class="v33r"><span class="v33n"><b>'+esc(b.name)+'</b> '+(b.sex==='M'?'♂':'♀')+'<small>'+T({G:'grey',R:'red',W:'white'}[Gen.phenoColor(b.g)])+(b.mate>=0?' · ❤':'')+'</small></span><button class="v33b'+(a?' red':'')+'" data-s="'+by.id+':'+b.id+'">'+(a?tx('متأكد؟ ','Sure? '):tx('بيع ','Sell '))+tot+' 🪙</button></div>'; }).join('')||'<div class="v33p">'+tx('مفيش عندك طير مناسب.','You have no suitable adult.')+'</div>')+'</div>'; }).join('')||'<p class="v33p">'+tx('مفيش زباين دلوقتي. بيجوا كل شوية.','No buyers right now. They visit from time to time.')+'</p>';
    var kg=s.man.stock, mv=Math.round(kg*K.MANURE_EGP);
    var o=OV('<h3>🤝 '+tx('الزباين','Buyers')+'</h3>'+h+'<div class="v33c"><div class="v33h"><b>💩 '+tx('سماد الحمام','Pigeon manure')+'</b><span class="chip">'+kg.toFixed(2)+' kg</span></div><small>'+tx('بيتجمع لما تنضّف العشة (10 جم/طير/يوم). السعر تقدير.','Collected when you clean the loft (10 g dry per bird per day). Price is an estimate.')+'</small><button id="m-sell" class="v33b big" '+(kg>=0.05?'':'disabled')+'>'+tx('بيع السماد','Sell manure')+' · '+mv+' 🪙</button></div><button id="b-x" class="v33b alt big">'+tx('إغلاق','Close')+'</button>');
    o.querySelector('#b-x').onclick=function(){ arm=null; o.remove(); };
    o.querySelector('#m-sell').onclick=function(){ var v=Math.round(s.man.stock*K.MANURE_EGP); if(s.man.stock<0.05) return; g.coins+=v; s.st.kg+=s.man.stock; s.man.stock=0; Sim.emit('sfx','coin'); Sim.emit('toast','💩 +'+v+' 🪙'); line('💩 +'+v); o.remove(); UI.hud(); buyersOpen(); };
    o.querySelectorAll('[data-s]').forEach(function(e){ e.onclick=function(){ var a=e.getAttribute('data-s').split(':'), by=s.buyers.filter(function(x){ return x.id===+a[0]; })[0], b=Sim.bird(+a[1]); if(!by||!b) return;
      if(arm!==e.getAttribute('data-s')){ arm=e.getAttribute('data-s'); o.remove(); return buyersOpen(); }
      var p=Sim.sellPrice(b), extra=Math.round(p*(by.prem-1)); Sim.sell(b); g.coins+=extra; s.st.buy++; s.buyers=s.buyers.filter(function(x){ return x!==by; }); arm=null; line('🤝 '+by.who+' +'+(p+extra)); o.remove(); UI.hud(); buyersOpen(); }; });
  }
  // ---------- yard: bath and manure info
  function bathOpen(){
    var g=G(), s=S(), b=s.bath, ready=g.t-b.last>=K.BATH_CD_H, avg=g.birds.length?Math.round(g.birds.reduce(function(a,x){ return a+(x.clean||0); },0)/g.birds.length):0;
    var o=OV('<h3>🛁 '+tx('الاستحمام والنظافة','Bath and hygiene')+'</h3><p class="v33p">'+tx('الحمام بيستحمى مرة أو اتنين في الأسبوع. الحمّام بيحسّن نضافة الريش ويقلل التوتر. السعر والمدة تقدير.','Pigeons bathe once or twice a week. A bath improves feather cleanliness and lowers stress. Price and timing are estimates.')+'</p><div class="v33c"><div class="v33h"><b>'+tx('متوسط النضافة','Average cleanliness')+'</b><span class="chip">'+avg+' / 100</span></div><div class="bar33"><i style="width:'+avg+'%"></i></div></div>'
      +(b.own?'<button id="bt-go" class="v33b big" '+(ready&&g.birds.length?'':'disabled')+'>🛁 '+(ready?tx('وقت الاستحمام','Bath time'):tx('استنى ','Wait ')+Math.max(1,Math.round((K.BATH_CD_H-(g.t-b.last))/24*10)/10)+tx(' يوم',' d'))+'</button>':'<button id="bt-buy" class="v33b big" '+(g.coins>=K.BATH_COST?'':'disabled')+'>'+tx('اشتري حمّام','Buy a bath')+' · '+K.BATH_COST+' 🪙</button>')
      +'<button id="cl-go" class="v33b alt big">🧹 '+tx('نضّف العشة','Clean the loft')+' ('+Math.round(g.dirt||0)+' / 100)</button><button id="bt-x" class="v33b alt big">'+tx('إغلاق','Close')+'</button>');
    o.querySelector('#bt-x').onclick=function(){ o.remove(); };
    if(o.querySelector('#bt-buy')) o.querySelector('#bt-buy').onclick=function(){ if(g.coins<K.BATH_COST) return; g.coins-=K.BATH_COST; b.own=1; Sim.emit('sfx','build'); o.remove(); UI.hud(); bathOpen(); };
    if(o.querySelector('#bt-go')) o.querySelector('#bt-go').onclick=function(){ if(g.t-b.last<K.BATH_CD_H) return; b.last=g.t; s.st.bath++; g.birds.forEach(function(x){ x.clean=Math.min(100,(x.clean||0)+K.BATH_CLEAN); x.stress=Math.max(0,(x.stress||0)-5); }); Sim.emit('fx','spark'); Sim.emit('sfx','build'); Sim.emit('toast','🛁 '+tx('الطيور اتحممت','The birds had a bath')); line('🛁'); o.remove(); if(BLS.Life) BLS.Life.startBath(); };
    o.querySelector('#cl-go').onclick=function(){ Sim.cleanLoft(); o.remove(); bathOpen(); };
  }
  // ---------- diary
  function diaryOpen(){
    var s=S(), h=s.diary.slice().reverse().map(function(d){ return '<div class="v33c"><div class="v33h"><b>'+tx('يوم ','Day ')+d.d+'</b><span class="chip">'+T('w_'+(d.w||'clear'))+'</span></div><div class="chips">'+(d.h?'<span class="chip ok">🥚 '+d.h+'</span>':'')+(d.s?'<span class="chip">🪙 '+d.s+' '+tx('اتباعوا','sold')+'</span>':'')+(d.x?'<span class="chip no">✝ '+d.x+'</span>':'')+'<span class="chip '+(d.c>=0?'ok':'no')+'">'+(d.c>=0?'+':'')+d.c+' 🪙</span></div>'+(d.l&&d.l.length?'<small>'+d.l.map(esc).join(' · ')+'</small>':'')+'</div>'; }).join('')||'<p class="v33p">'+tx('اليوميات بتبدأ من أول يوم جديد.','The diary starts with the next new day.')+'</p>';
    var o=OV('<h3>📔 '+tx('يوميات العشة','Loft diary')+'</h3><div class="v33l">'+h+'</div><button id="d-x" class="v33b alt big">'+tx('إغلاق','Close')+'</button>'); o.querySelector('#d-x').onclick=function(){ o.remove(); };
  }
  // ---------- daily tick
  function snap(){ var g=G(); return {h:g.stats.hatched||0,s:g.stats.sold||0,x:g.stats.died||0,c:g.coins}; }
  function daily(gap){
    var g=G(), s=S(), now=snap(), p=s.snap||now;
    s.diary.push({d:day()-1,w:g.weather||'clear',h:now.h-p.h,s:now.s-p.s,x:now.x-p.x,c:now.c-p.c,l:s.lines.slice()}); if(s.diary.length>60) s.diary.shift(); s.lines=[]; s.snap=now;
    s.man.unc+=g.birds.length*K.DROP_G/1000*Math.max(1,gap);
    if(gap<=1){ var unp=g.birds.filter(function(b){ return !vOK(b,'pmv'); });
      if(unp.length&&Math.random()<K.OUTBREAK_P){ var n=0; unp.forEach(function(b){ if(!b.dis&&Math.random()<K.OUTBREAK_HIT){ b.dis={k:'d_pmv',t:0,why:'why_pmv'}; n++; } }); if(n) Sim.emit('event',tx('ظهر وباء باراميكسو (PMV) في المنطقة. الطيور اللي مش مطعّمة اتصابت.','A paramyxovirus (PMV) outbreak hit the area. Unvaccinated birds got sick.'),'birds'); }
      if(Sim.season()===K.MOLT_SEASON) g.birds.forEach(function(b){ if(molting(b)) b.hunger=Math.min(100,b.hunger+K.MOLT_HUNGER); });
      if(Math.random()<K.BUY_P&&s.buyers.filter(function(b){ return b.exp>g.t; }).length<2) newBuyer(); }
    if(Sim.season()===K.MOLT_SEASON&&!s.mon.molt){ s.mon.molt=1; Sim.emit('event',tx('موسم تغيير الريش بدأ: الطيور بتاكل أكتر وأبطأ في السباق.','Molting season: birds eat more and race slower.'),'birds'); line('🪶'); } if(Sim.season()!==K.MOLT_SEASON) s.mon.molt=0;
    checkAch();
  }
  // collect manure when the loft is cleaned
  var clean0=Sim.cleanLoft; Sim.cleanLoft=function(){ var s=S(); if(s){ s.man.stock+=s.man.unc; s.man.unc=0; } return clean0.apply(this,arguments); };
  // ---------- heat / cold alert
  var chipH=document.createElement('div'); chipH.id='heat33'; chipH.style.display='none'; chipH.setAttribute('role','alert'); document.body.appendChild(chipH);
  chipH.onclick=function(){ UI.showShop(); };
  function weatherChip(){ var g=G(), w=g.weather, bad=g.weatherBad; if((w==='heat'||w==='cold')&&bad){ chipH.style.display='block'; chipH.textContent=w==='heat'?'🔥 '+tx('موجة حر: املأ المية كتير وركّب مروحة','Heat wave: refill water often, get a vent'):'❄ '+tx('موجة برد: دفّي العشة','Cold snap: heat the loft'); } else chipH.style.display='none'; }
  // ---------- per-breed coo (design choice: pitch per breed)
  var PITCH={baladi:1,homer:0.95,roller:1.08,swallow:1.05,nun:1.02,helmet:1.02,king:0.8,fantail:1.1,magpie:0.98,maltese:1,pouter:0.75,trumpet:1.15,jacobin:1.05,roman:0.8};
  function cooBreed(br){ var A=BLS.Audio; if(!A||!A.play) return; var p=PITCH[br]||1; A.play('coo',p); if(br==='trumpet') setTimeout(function(){ A.play('coo',p*1.04); },260); }
  BLS.cooBreed=cooBreed;
  // ---------- bird sheet extras
  var sb0=UI.showBird; UI.showBird=function(id){ var r=sb0.apply(this,arguments); try{ var b=Sim.bird(id), bd=$('sheet-body'); if(b&&bd){ cooBreed(Gen.breedOf(b.g)); var d=document.createElement('div'); d.className='v33x'; d.innerHTML='<h4>🪪 '+tx('الحلقة والرعاية','Ring and care')+'</h4><div class="chips"><span class="chip">'+ring(b)+'</span>'+statusChips(b)+'</div><div class="row"><button class="btn2 alt" id="v33ped">📜 '+tx('شهادة النسب','Pedigree papers')+'</button><button class="btn2 alt" id="v33vet">🩺 '+tx('العيادة','Vet')+'</button></div>'; bd.appendChild(d); $('v33ped').onclick=function(){ var o=OV('<h3>📜 '+tx('شهادة النسب','Pedigree papers')+'</h3>'+lineage(b)+'<button id="p-x" class="v33b alt big">'+tx('إغلاق','Close')+'</button>'); o.querySelector('#p-x').onclick=function(){ o.remove(); }; }; $('v33vet').onclick=vetOpen; } }catch(e){} return r; };
  // ---------- achievements
  function checkAch(){ var V=window.BLS_V29; if(!V||!V.ACH||V.ACH.__v33) return; V.ACH.__v33=1; var A=V.ACH, add=function(id,e,a,en,f){ A.push([id,e,a,en,f]); };
    add('vacc10','💉','طعّمت 10 مرات','10 shots given',function(g){ return g.v33&&g.v33.st.vacc>=10; });
    add('worm10','🪱','دوّدت 10 طيور','Wormed 10 birds',function(g){ return g.v33&&g.v33.st.worm>=10; });
    add('race1','🏁','أول سباق','First race',function(g){ return g.v33&&g.v33.st.races>=1; });
    add('race1st','🥇','كسبت سباق','Won a race',function(g){ return g.v33&&g.v33.st.wins>=1; });
    add('podium5','🏅','5 مرات على المنصة','5 podium finishes',function(g){ return g.v33&&g.v33.st.pod>=5; });
    add('buyer3','🤝','بعت لـ3 زباين','Sold to 3 buyers',function(g){ return g.v33&&g.v33.st.buy>=3; });
    add('manure5','💩','بعت 5 كجم سماد','Sold 5 kg of manure',function(g){ return g.v33&&g.v33.st.kg>=5; });
    add('bath5','🛁','5 استحمامات','5 baths',function(g){ return g.v33&&g.v33.st.bath>=5; });
    add('ped3','📜','نسب موثق 3 أجيال','A 3-generation pedigree',function(g){ return g.birds.some(function(b){ return depth(b.id)>=3; }); });
    add('diary7','📔','7 أيام يوميات','7 diary days',function(g){ return g.v33&&g.v33.diary.length>=7; }); }
  // ---------- poll
  setInterval(function(){ var g=G(); if(!g||!g.birds||!$('sheet')) return; var s=S();
    if(g.t<s.snap?0:0){}
    var d=day(); if(d!==s.lastDay){ var gap=d-s.lastDay; s.lastDay=d; if(gap>0) daily(gap); }
    checkDisease(); returnLost(); weatherChip(); }, 1000);

  // ================= merged hub: Quests, Goals, Encyclopedia, Achievements (one sheet, four tabs)
  var tab='q', cat='all';
  function pct(a,b){ return b?Math.max(0,Math.min(100,Math.round(a/b*100))):0; }
  function bar(p,cl){ return '<div class="hb"><i class="'+(cl||'')+'" style="width:'+p+'%"></i></div>'; }
  function collName(x){ return x.type==='breed'?T({G:'grey',R:'red',W:'white'}[x.k[0]])+' '+T(x.k[2]==='B'?'bar':'check'):T(x.k); }
  function collCat(x){ return x.type==='breed'?'col':(/^br_/.test(x.k)?'brd':'trt'); }
  function collIcon(x){ if(x.type==='breed'){ var c={G:'#8a909a',R:'#b8442e',W:'#f4f1ea'}[x.k[0]]; return '<span class="hic dot" style="background:'+c+'"></span>'; } return '<span class="hic">'+(/^br_/.test(x.k)?'🕊️':'🧬')+'</span>'; }
  function hubData(){ var g=G(); Sim.ensureQuests(); var Q=g.quests, cl=Sim.collList(), ach=(window.BLS_V29&&BLS_V29.ACH)||[], gDone=Sim.TASKS.filter(function(t){ return g.tasks[t.id]; }).length;
    return {g:g,Q:Q,cl:cl,ach:ach,gDone:gDone,aDone:ach.filter(function(a){ return g.ach&&g.ach[a[0]]; }).length,cGot:cl.filter(function(x){ return x.got; }).length,
      badge:{q:Q.dq.concat(Q.wq).filter(function(q,i){ return !q.got&&Sim.qProg(q,Q.dq.indexOf(q)>=0?Q.dbase:Q.wbase)>=q.t; }).length+(Sim.loginReady()?1:0),
        t:Sim.TASKS.filter(function(t){ return !g.tasks[t.id]&&t.ok(); }).length,e:cl.filter(function(x){ return x.have&&!x.got; }).length,a:0}}; }
  function card(ic,title,sub,p,reward,btn,state){ return '<div class="hc '+(state||'')+'"><div class="hci">'+ic+'</div><div class="hcm"><b>'+title+'</b>'+(sub?'<small>'+sub+'</small>':'')+(p===null?'':bar(p,state==='ready'?'rd':state==='done'?'dn':''))+'</div><div class="hcr">'+(reward?'<span class="chip gold">🪙 '+reward+'</span>':'')+(btn||'')+'</div></div>'; }
  function hub(want,c2){
    if(want) tab=want; if(c2) cat=c2; var _sb=document.getElementById('sheet-body'), _sy=_sb?_sb.scrollTop:0; var d=hubData(), g=d.g, T2=tab, h='';
    var total=Sim.TASKS.length+d.cl.length+d.ach.length, done=d.gDone+d.cGot+d.aDone, xpn=100*g.level;
    h+='<div class="hhero"><div class="hlv"><b>'+g.level+'</b><small>'+tx('مستوى','LV')+'</small></div><div class="hhm"><div class="hht"><b>'+tx('رحلتك','Your journey')+'</b><span class="chip gold">🪙 '+g.coins+'</span></div>'+bar(pct(g.xp,xpn))+'<small>XP '+Math.round(g.xp)+' / '+xpn+' · '+tx('مكتمل','Complete')+' '+done+' / '+total+'</small></div></div>';
    var tabs=[['q','🎯',tx('مهام','Quests'),d.badge.q],['g','🏁',tx('أهداف','Goals'),d.badge.t],['e','📖',tx('الموسوعة','Encyclopedia'),d.badge.e],['a','🏆',tx('إنجازات','Badges'),0]];
    h+='<div class="htabs" role="tablist">'+tabs.map(function(t){ return '<button role="tab" aria-selected="'+(T2===t[0])+'" class="'+(T2===t[0]?'on':'')+'" data-t="'+t[0]+'"><span>'+t[1]+'</span><em>'+t[2]+'</em>'+(t[3]?'<i class="hbg">'+t[3]+'</i>':'')+'</button>'; }).join('')+'</div><div class="hpane">';
    if(T2==='q'){ var Q=d.Q;
      h+=Sim.loginReady()?card('🎁',T('login'),T('login_claim',Q.streak%7+1,Sim.LOGIN[Q.streak%7]),null,Sim.LOGIN[Q.streak%7],'<button class="v33b" id="q-login">'+T('claim')+'</button>','ready'):card('✅',T('login'),T('login_done'),null,0,'','done');
      [[T('daily'),Q.dq,Q.dbase,'d'],[T('weekly'),Q.wq,Q.wbase,'w']].forEach(function(s){ h+='<h4 class="hh">'+s[0]+'</h4>'; s[1].forEach(function(q,i){ var pg=Sim.qProg(q,s[2]), ok=pg>=q.t; h+=card(q.got?'✅':ok?'🎯':'⬜',T(q.k),pg+' / '+q.t,pct(pg,q.t),q.r,q.got?'':'<button class="v33b" data-q="'+s[3]+i+'" '+(ok?'':'disabled')+'>'+T('claim')+'</button>',q.got?'done':ok?'ready':''); }); }); }
    else if(T2==='g'){ h+='<h4 class="hh">'+tx('الأهداف','Goals')+' · '+d.gDone+' / '+Sim.TASKS.length+'</h4>'; Sim.TASKS.forEach(function(t){ var dn=g.tasks[t.id], ok=t.ok(); h+=card(dn?'✅':ok?'🏁':'⬜',T(t.k),'',dn?100:ok?100:0,t.r,dn?'':'<button class="v33b" data-g="'+t.id+'" '+(ok?'':'disabled')+'>'+T('claim')+'</button>',dn?'done':ok?'ready':''); }); }
    else if(T2==='e'){ var cats=[['all',tx('الكل','All')],['col',tx('ألوان','Colours')],['brd',tx('سلالات','Breeds')],['trt',tx('صفات','Traits')]];
      var cl=d.cl.filter(function(x){ return cat==='all'||collCat(x)===cat; }), got=cl.filter(function(x){ return x.got; }).length, ready=d.cl.filter(function(x){ return x.have&&!x.got; });
      h+='<div class="hchips">'+cats.map(function(c){ return '<button class="'+(cat===c[0]?'on':'')+'" data-c="'+c[0]+'">'+c[1]+'</button>'; }).join('')+'</div><div class="hsum"><span>'+got+' / '+cl.length+' '+tx('اتفتحت','discovered')+'</span>'+(ready.length?'<button class="v33b" id="e-all">'+tx('خد الكل','Claim all')+' ('+ready.length+')</button>':'')+'</div>'+bar(pct(got,cl.length))+'<div class="hgrid">'
        +cl.map(function(x){ return '<div class="hg '+(x.got?'done':x.have?'ready':'lock')+'">'+(x.have?collIcon(x):'<span class="hic">🔒</span>')+'<b>'+(x.have?esc(collName(x)):'???')+'</b><small>'+(x.got?'✅':x.have?'':T('coll_locked'))+'</small><span class="chip gold">🪙 '+x.r+'</span>'+(x.have&&!x.got?'<button class="v33b" data-cl="'+x.k+'">'+T('claim')+'</button>':'')+'</div>'; }).join('')+'</div><p class="v33p">'+T('coll_hint')+'</p>'; }
    else { h+='<h4 class="hh">'+tx('الإنجازات','Badges')+' · '+d.aDone+' / '+d.ach.length+'</h4><div class="hgrid">'+d.ach.map(function(a){ var dn=g.ach&&g.ach[a[0]]; return '<div class="hg '+(dn?'done':'lock')+'"><span class="hic">'+(dn?a[1]:'🔒')+'</span><b>'+tx(a[2],a[3])+'</b><small>'+(dn?tx('يوم ','Day ')+dn:'')+'</small></div>'; }).join('')+'</div><p class="v33p">'+tx('شارات بس، من غير مكافأة عملات.','Badges only, no coin reward.')+'</p>'; }
    h+='</div>';
    BLS.UIopen('tasks',tx('المهام والموسوعة','Quests and Encyclopedia'),h,{full:1});
    var b=$('sheet-body'), pane=b.querySelector('.hpane'); if(pane) pane.classList.add('in');
    b.querySelectorAll('[data-t]').forEach(function(e){ e.onclick=function(){ var k=e.getAttribute('data-t'); if(k!==tab){ tab=k; b.scrollTop=0; hub(); } }; });
    b.querySelectorAll('[data-c]').forEach(function(e){ e.onclick=function(){ cat=e.getAttribute('data-c'); hub(); }; });
    var lg=$('q-login'); if(lg) lg.onclick=function(){ Sim.claimLogin(); hub(); };
    b.querySelectorAll('[data-q]').forEach(function(e){ e.onclick=function(){ var a=e.getAttribute('data-q'); Sim.claimQuest(a[0],+a.slice(1)); hub(); }; });
    b.querySelectorAll('[data-g]').forEach(function(e){ e.onclick=function(){ Sim.claim(e.getAttribute('data-g')); hub(); }; });
    b.querySelectorAll('[data-cl]').forEach(function(e){ e.onclick=function(){ Sim.claimColl(e.getAttribute('data-cl')); hub(); }; });
    var ea=$('e-all'); if(ea) ea.onclick=function(){ Sim.collList().forEach(function(x){ if(x.have&&!x.got) Sim.claimColl(x.k); }); hub(); };
    if(BLS.UIkeepScroll) BLS.UIkeepScroll(_sy);
  }
  BLS.hub=hub; checkAch();

  // ---------- v0.60 care alerts (each at most once per game day). Intake 38 g/bird/day is the game's existing value (real range 30-40 g).
  function alerts(){ var g=G(), s=S(), a=s.al=s.al||{f:-99,w:-99,v:-99,b:-99}, n=g.birds.length; if(!n) return;
    var cap=BLS.CFG.FEED_STOCK_CAP||10, days=g.feed*1000/(38*n);
    if(g.t-a.f>=24){ if(g.feed<=0.02){ a.f=g.t; Sim.emit('toast','⚠ '+tx('العلف خلص! اشتري من السوق','Out of feed! Buy more in the shop')); } else if(days<3){ a.f=g.t; Sim.emit('toast','⚠ '+tx('العلف يكفي '+Math.max(1,Math.floor(days))+' يوم بس','Feed lasts only '+Math.max(1,Math.floor(days))+' more day(s)')); } }
    var ws=Sim.waters?Sim.waters():[], wc=Sim.waterCap?Sim.waterCap():1500, wt=ws.reduce(function(x,u){ return x+(u.amt||0); },0)/Math.max(1,ws.length*wc);
    if(g.t-a.w>=24&&wt<0.2){ a.w=g.t; Sim.emit('toast','⚠ '+tx('المية قليلة: املأ المشرب','Water is low: refill the drinker')); }
    var due=g.birds.filter(function(b){ return needs(b).length; }).length;
    if(g.t-a.v>=72&&due){ a.v=g.t; Sim.emit('toast','💉 '+tx(due+' طير محتاج تطعيم أو تدويد','Birds needing shots or worming: '+due)); } }
  setInterval(function(){ if(G()&&G().birds&&$('sheet')) alerts(); },3000);
  // ---------- More grid: add the new screens, drop the old duplicates (Collection, Achievements live inside the merged hub)
  var V31=window.BLS_V31;
  window.BLS_V33={vet:vetOpen,races:racesOpen,buyers:buyersOpen,bath:bathOpen,diary:diaryOpen,ring:ring,depth:depth,molting:molting,K:K,S:S,needs:needs,give:give,runRace:runRace,raceElig:raceElig,newBuyer:newBuyer,daily:daily};
})();
