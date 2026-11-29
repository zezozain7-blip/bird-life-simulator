// v0.63: expansion plots on the rooftop. Locked/empty pads that unlock with level + coins and host buildings.
// Numbers: unlock level/price and building cost are DESIGN CHOICE / ESTIMATE (see assets/REALISM.md v0.63). Storage shed: +20 kg barrel
// capacity (ESTIMATE: one more 60 L drum filled to ~85%, see v0.60 note).
BLS.Plots = (function(){
  var C=BLS.CFG, Sim=BLS.Sim;
  var BASE_CAP=C.FEED_STOCK_CAP||10, SHED_KG=20;
  var PLOTS=[ {id:0,x:900,y:196,w:176,h:72,lv:4,cost:600}, {id:1,x:112,y:182,w:136,h:66,lv:8,cost:1500}, {id:2,x:478,y:238,w:150,h:46,lv:12,cost:3500} ];
  var BUILD=[ {k:'shed',cost:900,img:'storage_shed',ar:['مخزن علف (+20 كجم للبرميل)','Storage shed (+20 kg barrel)'],dar:['يزوّد سعة البرميل 20 كجم.','Adds 20 kg to the barrel capacity.']},
              {k:'loft2',soon:1,img:'second_loft',ar:['عشة ثانية (+٤ أعشاش)','Second loft (+4 nests)'],dar:['قريباً','Coming soon']},
              {k:'train',soon:1,img:'training_yard',ar:['ساحة تدريب','Training yard'],dar:['قريباً','Coming soon']},
              {k:'vetroom',soon:1,img:'vet_room',ar:['غرفة بيطري','Vet room'],dar:['قريباً','Coming soon']},
              {k:'tower',soon:1,img:'race_tower',ar:['برج سباقات','Race tower'],dar:['قريباً','Coming soon']} ];
  function ar(){ return !(Sim.G&&Sim.G.lang==='en'); }
  function tx(a,e){ return ar()?a:e; }
  function st(){ var G=Sim.G; if(!G) return null; var s=G.v34; if(!s){ s=G.v34={ver:1,pl:[]}; } while(s.pl.length<PLOTS.length) s.pl.push({u:0,b:null}); return s; }
  function sheds(){ var s=Sim.G&&Sim.G.v34; return s?s.pl.filter(function(p){return p.b==='shed';}).length:0; }
  Object.defineProperty(C,'FEED_STOCK_CAP',{get:function(){ return BASE_CAP+SHED_KG*sheds(); },set:function(v){ BASE_CAP=v; },configurable:true,enumerable:true});
  function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
  function chip(c,x,y,txt,col){ c.font='bold 12px system-ui,sans-serif'; c.textAlign='center'; c.direction=(/[\u0600-\u06ff]/.test(txt)?'rtl':'ltr'); var w=c.measureText(txt).width+18; c.fillStyle='#fff3d6'; rr(c,x-w/2,y-11,w,22,10); c.fill(); c.strokeStyle='#3b2a1e'; c.lineWidth=2.4; c.stroke(); c.fillStyle=(col==='#ff9d8f')?'#c0392b':'#3b2a1e'; c.fillText(txt,x,y+4); c.direction='inherit'; }
  function lock(c,x,y){ c.save(); c.lineJoin='round'; c.strokeStyle='#3b2a1e'; c.lineWidth=6; c.beginPath(); c.arc(x,y-2,6,Math.PI,0); c.stroke(); c.strokeStyle='#cfd8e0'; c.lineWidth=2.6; c.stroke(); c.fillStyle='#ffc83d'; rr(c,x-9,y-2,18,14,3); c.fill(); c.lineWidth=2.4; c.strokeStyle='#3b2a1e'; c.stroke(); c.fillStyle='#3b2a1e'; c.fillRect(x-1.5,y+2,3,5); c.restore(); }
  function shedVec(c,x,y){ c.fillStyle='rgba(30,20,10,0.28)'; c.beginPath(); c.ellipse(x,y+2,64,10,0,0,6.3); c.fill();
    c.fillStyle='#8a5a33'; rr(c,x-50,y-52,100,52,4); c.fill(); c.strokeStyle='rgba(40,22,8,0.55)'; c.lineWidth=1.5; for(var i=1;i<6;i++){ c.beginPath(); c.moveTo(x-50+i*100/6,y-52); c.lineTo(x-50+i*100/6,y); c.stroke(); }
    c.fillStyle='#5b6670'; c.beginPath(); c.moveTo(x-58,y-50); c.lineTo(x,y-78); c.lineTo(x+58,y-50); c.closePath(); c.fill(); c.fillStyle='#3a2410'; rr(c,x-12,y-34,24,34,3); c.fill(); }
  function variant(c,p,u){ var cx=p.x,cy=p.y,w=p.w,h=p.h,O='#3b2a1e',i; c.save(); c.lineJoin='round'; c.lineCap='round';
    if(p.id===0){ // green planter bed along the back edge, two small bushes
      for(i=0;i<5;i++){ var bx=cx-w*0.38+i*w*0.19; c.fillStyle=i%2?'#6fae4a':'#4a8534'; c.strokeStyle=O; c.lineWidth=2; c.beginPath(); c.ellipse(bx,cy-h*0.1,11,8,0,0,6.3); c.fill(); c.stroke(); } }
    else if(p.id===1){ // wooden deck planks over the pad
      c.fillStyle='#d9a468'; c.strokeStyle=O; c.lineWidth=2; for(i=0;i<5;i++){ var px=cx-w*0.42+i*w*0.168; rr(c,px,cy-h*0.05,w*0.15,h*0.5,3); c.fill(); c.stroke(); } }
    else { // gravel with two clay pots and a small palm
      c.fillStyle='#d8c9a5'; c.strokeStyle=O; c.lineWidth=2; for(i=0;i<7;i++){ c.beginPath(); c.ellipse(cx-w*0.35+i*w*0.115,cy+h*0.28+((i*7)%3)*3,6,3.4,0,0,6.3); c.fill(); c.stroke(); }
      c.fillStyle='#c8683c'; [-0.34,0.34].forEach(function(o){ c.beginPath(); c.moveTo(cx+w*o-9,cy-6); c.lineTo(cx+w*o+9,cy-6); c.lineTo(cx+w*o+6,cy+8); c.lineTo(cx+w*o-6,cy+8); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#6fae4a'; c.beginPath(); c.arc(cx+w*o,cy-12,8,0,6.3); c.fill(); c.stroke(); c.fillStyle='#c8683c'; }); }
    c.restore(); }
  function drawOne(c,P,pimg,p,s){ var cx=p.x, cy=p.y, w=p.w, h=p.h;
    if(s.b){ var bd=BUILD.filter(function(b){return b.k===s.b;})[0]; var box=bd&&bd.img?pimg(c,bd.img,cx,cy+h*0.35,w*0.9):null; if(!box) shedVec(c,cx,cy+h*0.35); return; }
    var pic=pimg(c,s.u?'expansion_plot':'expansion_plot_locked',cx,cy+h/2+6,w*1.08);
    if(!pic){ c.save(); c.fillStyle=s.u?'rgba(255,238,190,0.16)':'rgba(40,26,12,0.30)'; rr(c,cx-w/2,cy-h/2,w,h,10); c.fill();
    c.setLineDash([9,6]); c.lineWidth=2.4; c.strokeStyle=s.u?'rgba(255,214,120,0.9)':'rgba(230,200,150,0.65)'; c.stroke(); c.setLineDash([]); c.restore(); }
    variant(c,p,s.u);
    var lvOk=Sim.G.level>=p.lv;
    if(!s.u){ if(!pic) lock(c,cx,cy-6); chip(c,cx,cy+h/2-12,tx('مستوى ','Lv ')+p.lv+' · '+p.cost.toLocaleString('en'),lvOk?'#ffe3a0':'#ff9d8f'); }
    else { c.fillStyle='#ffc83d'; c.beginPath(); c.arc(cx,cy,15,0,6.3); c.fill(); c.strokeStyle='#3b2a1e'; c.lineWidth=2.6; c.stroke(); c.fillStyle='#3b2a1e'; c.fillRect(cx-8,cy-2,16,4); c.fillRect(cx-2,cy-8,4,16); chip(c,cx,cy+h/2-12,tx('أرض فاضية','Empty plot')); } }
  function items(c,list,P,pimg){ var S=st(); if(!S) return; PLOTS.forEach(function(p,i){ var s=S.pl[i]; list.push({k:s.b?(p.y/22):0.04,f:function(){ drawOne(c,P,pimg,p,s); }}); }); }
  function pick(sx,sy,cam,W,H){ var S=st(); if(!S) return null; var wx=(sx-W/2)/cam.z+cam.x, wy=(sy-H/2)/cam.z+cam.y;
    for(var i=0;i<PLOTS.length;i++){ var p=PLOTS[i], s=S.pl[i], up=s.b?120:(s.u?0:50); if(Math.abs(wx-p.x)<=p.w/2+6&&wy>=p.y-p.h/2-up-4&&wy<=p.y+p.h/2+6) return {type:'plot',i:i}; } return null; }
  function sheet(i){ var S=st(), p=PLOTS[i], s=S.pl[i], G=Sim.G, h='', n=i+1;
    if(!s.u){ var lvOk=G.level>=p.lv, coOk=G.coins>=p.cost;
      h+='<p>'+tx('أرض فاضية على السطح تقدر تبني عليها بعدين.','An empty rooftop plot you can build on.')+'</p><div class="kv"><span>'+tx('المستوى المطلوب','Level needed')+'</span><span>'+p.lv+(lvOk?' ✔':' ✖')+'</span></div><div class="kv"><span>'+tx('السعر','Price')+'</span><span>'+p.cost.toLocaleString('en')+(coOk?' ✔':' ✖')+'</span></div>';
      h+='<button class="btn2" id="pl-u"'+((lvOk&&coOk)?'':' disabled')+'>'+tx('افتح الأرض','Unlock plot')+'</button>'; BLS.UIopen('plot',tx('أرض ','Plot ')+n,h);
      var b=document.getElementById('pl-u'); if(b) b.onclick=function(){ if(G.level<p.lv||G.coins<p.cost) return; G.coins-=p.cost; s.u=1; Sim.emit('sfx','build'); Sim.emit('toast','🧱 '+tx('اتفتحت أرض '+n,'Plot '+n+' unlocked')); sheet(i); }; return; }
    if(s.b){ var bd=BUILD.filter(function(b){return b.k===s.b;})[0]; h+='<p><b>'+tx(bd.ar[0],bd.ar[1])+'</b></p><p>'+tx(bd.dar[0],bd.dar[1])+'</p><div class="kv"><span>'+tx('سعة البرميل','Barrel capacity')+'</span><span>'+C.FEED_STOCK_CAP+' kg</span></div>'; BLS.UIopen('plot',tx('أرض ','Plot ')+n,h); return; }
    h+='<p>'+tx('اختار مبنى:','Choose a building:')+'</p>';
    BUILD.forEach(function(b){ var poor=G.coins<b.cost; h+='<div class="kv"><span>'+(b.img?'<img src="'+BLS.Art.propSrc(b.img)+'" alt="" style="width:54px;height:40px;object-fit:contain;vertical-align:middle;margin-inline-end:8px">':'')+tx(b.ar[0],b.ar[1])+'</span><span>'+(b.soon?tx('قريباً','Soon'):'<button class="btn2" data-b="'+b.k+'"'+(poor?' disabled':'')+'>'+b.cost.toLocaleString('en')+'</button>')+'</span></div>'; });
    BLS.UIopen('plot',tx('أرض ','Plot ')+n,h);
    [].slice.call(document.querySelectorAll('#sheet [data-b]')).forEach(function(el){ el.onclick=function(){ var bd=BUILD.filter(function(b){return b.k===el.getAttribute('data-b');})[0]; if(!bd||G.coins<bd.cost) return; G.coins-=bd.cost; s.b=bd.k; Sim.emit('sfx','build'); Sim.emit('toast','🏗 '+tx(bd.ar[0],bd.ar[1])); sheet(i); }; }); }
  return {items:items,pick:pick,open:sheet,PLOTS:PLOTS,BUILD:BUILD};
})();
