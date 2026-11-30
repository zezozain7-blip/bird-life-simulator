// 3D-only: info badge on every bird (pigeons + aviary birds) and an info card.
// Facts: from game data, or from Wikipedia summaries read 2026-11-30 (see FACTS). 'unv' = not verified.
(function(){
  var FACTS={
    zebra:{en:'Two species in genus Taeniopygia, found in Australia and Indonesia. Seed eaters that travel in large flocks. Typically live 2 to 3 years in the wild.',ar:'نوعين من جنس Taeniopygia في أستراليا وإندونيسيا. بياكلوا بذور وبيتحركوا في أسراب كبيرة. بيعيشوا غالبا من سنتين لتلات سنين في البرية.'},
    bengal:{en:'A domesticated subspecies of estrildid finch, also called the society finch. Domesticated in China, and reached European zoos in the 1860s from Japan.',ar:'سلالة مستأنسة من فصيلة الفنش، واسمها كمان فنش المجتمع. اتأنست في الصين ووصلت حدائق أوروبا في ستينات القرن التاسع عشر من اليابان.'},
    canary:{en:'A domesticated form of the wild canary, a small finch from the Macaronesian Islands. About 500 years of captive breeding produced many colours and singing types.',ar:'نسخة مستأنسة من الكناري البري، عصفور صغير من جزر ماكارونيزيا. حوالي 500 سنة تربية خلت فيه ألوان وأنواع غنا كتير.'},
    budgie:{en:'A small, long-tailed, seed-eating parrot native to Australia. Wild birds are green and yellow with black scalloped markings.',ar:'ببغاء صغير ديله طويل وبياكل بذور، أصله من أستراليا. البري أخضر وأصفر وعليه علامات سودا.'},
    java:{en:'A small bird of the family Estrildidae. Breeds in the wild on Java, Bali and Bawean in Indonesia. A popular cage bird, introduced to many other countries.',ar:'عصفور صغير من فصيلة Estrildidae. بيتوالد في البرية في جاوة وبالي وباويان في إندونيسيا. طير قفص مشهور واتنقل لبلاد كتير.'},
    gold:{unv:1,en:'No source checked yet for this species, so no facts are shown.',ar:'لسه ما راجعناش مصدر للنوع ده، فمفيش معلومات حقيقية معروضة.'},
    gouldian:{en:'A colourful finch native to Australia, also called Gould\'s finch or the rainbow finch.',ar:'فنش ملوّن أصله من أستراليا، واسمه كمان فنش قوس قزح.'},
    waxbill:{en:'A small finch (common waxbill) native to sub-Saharan Africa, introduced to many other regions. Easy to keep in captivity.',ar:'فنش صغير (waxbill) أصله من أفريقيا جنوب الصحراء واتنقل لمناطق كتير. سهل في التربية.'},
    bullfinch:{en:'The Eurasian bullfinch is a small bird of the finch family (Fringillidae). In Europe it is the original bird called "bullfinch".',ar:'الدغناش الأوراسي عصفور صغير من فصيلة الفنش. في أوروبا هو الطير الأصلي اللي اسمه bullfinch.'},
    lovebird:{en:'Genus Agapornis: nine species, all native to Africa (one from Madagascar). Strong pair bonds. Eat fruit, vegetables, grasses and seeds. Average lifespan 10 to 12 years.',ar:'جنس Agapornis: تسع أنواع كلها من أفريقيا (واحد من مدغشقر). ارتباط قوي بين الزوج. بياكلوا فاكهة وخضار وحشائش وبذور. متوسط العمر 10 لـ 12 سنة.'},
    cockatiel:{en:'The smallest member of the cockatoo family. Native to Australia.',ar:'أصغر فرد في عيلة الكوكاتو. أصله من أستراليا.'},
    ringneck:{unv:1,en:'No source checked yet for this species, so no facts are shown.',ar:'لسه ما راجعناش مصدر للنوع ده، فمفيش معلومات حقيقية معروضة.'},
    grey:{en:'The grey parrot (Congo grey) is an African parrot, regarded as one of the smartest bird species and known for speaking ability.',ar:'الببغاء الرمادي (كونغو) ببغاء أفريقي، من أذكى الطيور ومشهور بالكلام.'}
  };
  function lang(){ var G=BLS.Sim&&BLS.Sim.G; return (G&&G.lang)||'ar'; }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  var layer, pool=[], card;
  function kv(a,b){ return '<div style="display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px dashed #d8c39a"><span>'+a+'</span><b><bdi>'+b+'</bdi></b></div>'; }
  function showCard(html){ if(!card){ card=document.createElement('div'); card.style.cssText='position:fixed;left:0;right:0;top:0;bottom:0;z-index:200;background:rgba(30,20,10,.55);display:flex;align-items:center;justify-content:center;padding:16px;touch-action:manipulation';
      card.addEventListener('click',function(e){ if(e.target===card) card.style.display='none'; }); document.body.appendChild(card); }
    var rtl=lang()==='ar'; card.innerHTML='<div style="background:#fff6dc;border:3px solid #7a4e2c;border-radius:16px;max-width:360px;width:100%;max-height:80vh;overflow:auto;padding:14px;color:#3a2410;font-size:14px;line-height:1.5;direction:'+(rtl?'rtl':'ltr')+'">'+html+'<button id="bdg-x" style="margin-top:10px;width:100%;padding:10px;border-radius:12px;border:2px solid #5a3a1c;background:#a8764a;color:#fff;font-weight:800;font-size:15px">'+(rtl?'تمام':'OK')+'</button></div>'; card.style.display='flex'; card.querySelector('#bdg-x').onclick=function(){ card.style.display='none'; }; }
  function sec(t){ return '<div style="font-weight:800;margin:8px 0 2px">'+t+'</div>'; }
  function avCard(k){ var S=BLS.SPECIES[k]; if(!S) return; var ar=lang()==='ar', Sim=BLS.Sim, n=(Sim.G.av||{})[k]||0, f=FACTS[k]||FACTS.gold;
    var h='<div style="font-size:19px;font-weight:800">'+esc(ar?S.ar:S.en)+'</div>'+sec(ar?'معلومات حقيقية':'Real facts')
     +'<div>'+esc(ar?f.ar:f.en)+'</div><div style="font-size:12px;opacity:.7">'+(f.unv?(ar?'غير مؤكد':'Unverified'):(ar?'المصدر: ملخصات ويكيبيديا (قُرئت 30-11-2026)':'Source: Wikipedia summaries (read 2026-11-30)'))+'</div>'
     +sec(ar?'في اللعبة':'In the game')
     +kv(ar?'عندك من النوع ده':'You own',n)+kv(ar?'سعر الزوج':'Pair price','🪙 '+S.price)+kv(ar?'سعر بيع الواحد':'Sell one','🪙 '+Sim.avSellPrice(k))+kv(ar?'مستوى الفتح':'Unlock level',S.lv)
     +kv(ar?'مصاريف اليوم للطير':'Upkeep per bird/day','🪙 '+BLS.AVIARY_UPKEEP+' (DESIGN CHOICE)')+kv(ar?'فرصة فرخ لكل زوج/يوم':'Chick chance per pair/day',Math.round(BLS.AVIARY_BREED_P*100)+'% (DESIGN CHOICE)')
     +'<div style="font-size:12px;opacity:.7;margin-top:6px">'+(ar?'طيور القفص بتتعد كعدد لكل نوع، مفيش حالة فردية لكل طير.':'Aviary birds are counted per species, so there are no per-bird stats.')+'</div>';
    showCard(h); }
  function pgCard(id){ var Sim=BLS.Sim, b=Sim.bird(id); if(!b) return; var ar=lang()==='ar', Gen=BLS.Gen, br=Gen.breedOf(b.g), B=BLS.BREEDS[br]||{}, T=BLS.T;
    var h='<div style="font-size:19px;font-weight:800">'+esc(b.name)+'</div><div>'+esc(T('br_'+br))+' · '+esc(T('stage_'+Sim.stageOf(b))==='stage_'+Sim.stageOf(b)?T(Sim.stageOf(b)):T('stage_'+Sim.stageOf(b)))+'</div>'
     +sec(ar?'عن السلالة':'About the breed')
     +(B.pp?kv(ar?'سعر الزوج في السوق (جنيه)':'Market price of a pair (EGP)',B.pp+' ('+(['baladi','king','roman','fantail','homer'].indexOf(br)>=0?(ar?'من قوائم منشورة':'published lists'):(ar?'تقدير':'ESTIMATE'))+')'):'')
     +kv(ar?'مستوى الفتح':'Unlock level',B.lv||1)
     +'<div style="font-size:12px;opacity:.7">'+(ar?'معلومات تاريخية عن السلالة لسه ما اتراجعتش، فمش معروضة (غير مؤكد).':'Historical facts about the breed are not verified yet, so none are shown (unverified).')+'</div>'
     +sec(ar?'حالة الطير':'This bird')
     +kv(ar?'العمر (أيام)':'Age (days)',(b.age/24).toFixed(1))+kv(ar?'الوزن':'Weight',Sim.weightOf(b)+' g')
     +kv(ar?'شبع':'Fullness',Math.round(100-b.hunger)+'%')+kv(ar?'ترطيب':'Hydration',Math.round(100-b.thirst)+'%')+kv(ar?'صحة':'Health',Math.round(b.health)+'%')+kv(ar?'مزاج':'Mood',Math.round(b.mood)+'%')+kv(ar?'توتر':'Stress',Math.round(b.stress)+'%')
     +kv(ar?'جينات':'Genes','<span dir="ltr">'+esc(Gen.geneString(b.g))+'</span>')+kv(ar?'سعر البيع':'Sell price','🪙 '+Sim.sellPrice(b));
    showCard(h); }
  function mk(){ var el=document.createElement('button'); el.type='button'; el.textContent='i'; el.style.cssText='position:absolute;left:0;top:0;width:22px;height:22px;border-radius:50%;border:2px solid #fff;background:#2a7fd0;color:#fff;font:italic 800 14px serif;padding:0;line-height:18px;pointer-events:auto;touch-action:manipulation;display:none;box-shadow:0 1px 3px rgba(0,0,0,.5)';
    ['pointerdown','touchstart','mousedown'].forEach(function(ev){ el.addEventListener(ev,function(e){ e.stopPropagation(); },{passive:true}); });
    el.addEventListener('click',function(e){ e.stopPropagation(); var d=el._d; if(!d) return; if(d.t==='p') pgCard(d.id); else avCard(d.k); }); layer.appendChild(el); pool.push(el); return el; }
  var fr=0;
  function tick(){ requestAnimationFrame(tick); if(++fr%3) return; var S=window.BLS&&BLS.Scene; if(!S||!S.badgePts||!BLS.Sim||!BLS.Sim.G) return;
    var pts; try{ pts=S.badgePts(); }catch(e){ return; } var seen={}, used=0;
    pts.forEach(function(d){ var el=pool[used]||mk(); used++; el._d=d; var s=S.projPt(d.p); var ok=s[2]<1&&s[0]>8&&s[0]<window.innerWidth-8&&s[1]>90&&s[1]<window.innerHeight-70;
      if(ok){ el.style.display='block'; el.style.transform='translate('+Math.round(s[0]-11)+'px,'+Math.round(s[1]-11)+'px)'; } else el.style.display='none'; });
    for(var i=used;i<pool.length;i++){ pool[i].style.display='none'; pool[i]._d=null; } }
  function initOff(){ layer=document.createElement('div'); layer.id='bird-badges'; layer.style.cssText='position:fixed;left:0;top:0;width:0;height:0;z-index:6;pointer-events:none'; document.body.appendChild(layer); requestAnimationFrame(tick); }
  function pgInfoHtml(b){ var Sim=BLS.Sim, ar=lang()==='ar', Gen=BLS.Gen, br=Gen.breedOf(b.g), B=BLS.BREEDS[br]||{};
    return '<div class="kv"><span><b>'+(ar?'عن السلالة':'About the breed')+'</b></span><span></span></div>'
     +(B.pp?'<div class="kv"><span>'+(ar?'سعر الزوج في السوق (جنيه)':'Market price of a pair (EGP)')+'</span><span><bdi>'+B.pp+' ('+(['baladi','king','roman','fantail','homer'].indexOf(br)>=0?(ar?'من قوائم منشورة':'published lists'):(ar?'تقدير':'ESTIMATE'))+')</bdi></span></div>':'')
     +'<div class="kv"><span>'+(ar?'مستوى الفتح':'Unlock level')+'</span><span>'+(B.lv||1)+'</span></div>'
     +'<div style="font-size:12px;opacity:.7;margin:2px 0 6px">'+(ar?'معلومات تاريخية عن السلالة لسه ما اتراجعتش (غير مؤكد).':'Historical facts about the breed are not verified yet (unverified).')+'</div>'; }
  function aviaryInfoHtml(){ var ar=lang()==='ar', h='<div class="sec" style="margin-top:10px"><b>'+(ar?'ℹ️ معلومات عن الأنواع':'ℹ️ Species info')+'</b></div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">';
    Object.keys(BLS.SPECIES).forEach(function(k){ h+='<button class="btn2 alt" style="flex:0 0 auto;padding:6px 10px" onclick="BLS_BADGE.avCard(\''+k+'\')">'+esc(ar?BLS.SPECIES[k].ar:BLS.SPECIES[k].en)+'</button>'; }); return h+'</div>'; }
  window.BLS_BADGE={FACTS:FACTS,avCard:avCard,pgCard:pgCard,pgInfoHtml:pgInfoHtml,aviaryInfoHtml:aviaryInfoHtml};
})();
