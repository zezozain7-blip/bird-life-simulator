BLS.BATHP=[8.4,5.2];
// v0.70: background life, decorations, bath water and platform, count-up numbers, battery saver.
// Visual only (never changes the simulation). Colours and outline come from BLS.Style (one style).
BLS.Life = (function(){
  var S=BLS.Style, O=S.OUT, geo={D:22,U:64}, saver=false, lastDraw=0, cnt=new WeakMap();
  try{ saver=localStorage.getItem('bls_saver')==='1'; }catch(e){}
  var DECO=[ // id, price EGP (DESIGN CHOICE, cosmetic only, no gameplay bonus), names
    {k:'bunting',p:150,ar:'زينة أعلام',en:'Bunting flags'},
    {k:'laundry',p:120,ar:'حبل غسيل',en:'Laundry line'},
    {k:'lights',p:300,ar:'لمبات زينة (بالليل)',en:'String lights (night)'},
    {k:'rug',p:180,ar:'سجادة',en:'Rug'},
    {k:'palm',p:200,ar:'نخلة في أصيص',en:'Potted palm'}];
  function st(){ var G=BLS.Sim.G; if(!G) return {deco:{}}; if(!G.v35) G.v35={ver:1,deco:{}}; if(!G.v35.deco) G.v35.deco={}; return G.v35; }
  function has(k){ return !!st().deco[k]; }
  function lw(c,w){ c.lineWidth=w; c.lineJoin='round'; c.lineCap='round'; c.strokeStyle=O; }
  // ---- sky: clouds, far birds, far people and cars (screen space, behind the world)
  var clouds=[{x:.1,y:.10,s:1,v:.006},{x:.55,y:.17,s:.7,v:.004},{x:.85,y:.07,s:1.2,v:.008}], fb=[{x:.2,y:.2,v:.02,p:0},{x:.23,y:.22,v:.02,p:1.3},{x:.17,y:.23,v:.02,p:2.1}];
  var ppl=[{x:.3,v:.010,c:'#c0392b'},{x:.7,v:-.008,c:'#2f6ea8'},{x:.5,v:.006,c:'#e9a23b'}], cars=[{x:.1,v:.035,c:'#e9772e'},{x:.8,v:-.03,c:'#4aa8a0'}];
  if(window.BLS_REAL){ ppl=[]; cars=[]; } // logic build: nobody walks or drives in mid-air above the roofline
  function cloud(c,x,y,s){ c.save(); c.translate(x,y); c.scale(s,s); var cs=[[0,2,13],[17,-5,17],[38,0,13],[21,5,14]]; c.strokeStyle='rgba(59,42,30,.4)'; c.lineWidth=3.6; cs.forEach(function(k){ c.beginPath(); c.arc(k[0],k[1],k[2],0,6.3); c.stroke(); }); c.fillStyle='rgba(255,252,240,.96)'; cs.forEach(function(k){ c.beginPath(); c.arc(k[0],k[1],k[2],0,6.3); c.fill(); }); c.restore(); }
  function sky(c,t,W,H,wt){
    var h=BLS.Sim.hourOfDay(), night=(h>=19||h<5); if(night) return;
    var wx=BLS.Sim.G&&BLS.Sim.G.weather; var dense=(wx==='rain'||wx==='cold')?1.4:1;
    clouds.forEach(function(k,i){ var x=((k.x+t*k.v)%1.3)-0.15; cloud(c,x*W,k.y*H+Math.sin(t*0.2+i)*3,k.s*dense*(W/390)); });
    c.save(); c.strokeStyle='rgba(59,42,30,.75)'; c.lineWidth=1.3; c.lineCap='round'; fb.forEach(function(b){ var x=((b.x+t*b.v)%1.2)-0.1, y=b.y*H+Math.sin(t*.6+b.p)*6, f=Math.sin(t*7+b.p)*2.5; c.beginPath(); c.moveTo(x*W-6,y-f); c.quadraticCurveTo(x*W-3,y-3,x*W,y); c.quadraticCurveTo(x*W+3,y-3,x*W+6,y-f); c.stroke(); }); c.restore();
    // street life on the far skyline, just above the back wall
    if(wt>-20&&wt<H){ var z=Math.max(0.6,Math.min(1.4,W/390));
      ppl.forEach(function(p,i){ var x=(((p.x+t*p.v)%1.1)+1.1)%1.1-0.05, px=x*W, py=wt-2, bob=Math.abs(Math.sin(t*5+i))*1.2; c.fillStyle=p.c; lw(c,1); c.beginPath(); c.ellipse(px,py-6*z-bob,2.6*z,4*z,0,0,6.3); c.fill(); c.stroke(); c.fillStyle='#f0c9a0'; c.beginPath(); c.arc(px,py-12*z-bob,2.2*z,0,6.3); c.fill(); c.stroke(); });
      cars.forEach(function(k){ var x=(((k.x+t*k.v)%1.2)+1.2)%1.2-0.1, px=x*W, py=wt-2; c.fillStyle=k.c; lw(c,1.2); S.rr(c,px-8*z,py-6*z,16*z,5*z,2); c.fill(); c.stroke(); S.rr(c,px-4*z,py-9*z,8*z,4*z,2); c.fill(); c.stroke(); c.fillStyle='#3b2a1e'; c.beginPath(); c.arc(px-4*z,py-1,1.7*z,0,6.3); c.arc(px+4*z,py-1,1.7*z,0,6.3); c.fill(); }); } }
  // ---- world-space decorations (animated) drawn on the back wall
  function bunting(c,t,gy){ var x0=400, x1=800, y0=gy-72, n=11, cols=['#e0432e','#ffc83d','#6fae4a','#4aa8e0'];
    c.save(); lw(c,1.6); c.beginPath(); for(var i=0;i<=40;i++){ var u=i/40, x=x0+(x1-x0)*u, y=y0+Math.sin(u*Math.PI)*14; i?c.lineTo(x,y):c.moveTo(x,y); } c.stroke();
    for(i=0;i<n;i++){ var u2=(i+.5)/n, fx=x0+(x1-x0)*u2, fy=y0+Math.sin(u2*Math.PI)*14, sw=Math.sin(t*2.2+i*0.7)*2.2; c.beginPath(); c.moveTo(fx-6,fy); c.lineTo(fx+6,fy); c.lineTo(fx+sw,fy+13); c.closePath(); c.fillStyle=cols[i%4]; c.fill(); lw(c,1.3); c.stroke(); }
    c.restore(); }
  function laundry(c,t,gy){ var x0=830, x1=1030, y0=gy-62; c.save();
    lw(c,3); c.beginPath(); c.moveTo(x0,y0-18); c.lineTo(x0,gy+4); c.moveTo(x1,y0-18); c.lineTo(x1,gy+4); c.stroke(); lw(c,1.6); c.beginPath(); c.moveTo(x0,y0-12); c.quadraticCurveTo((x0+x1)/2,y0+6,x1,y0-12); c.stroke();
    var cl=[['#fff3d6',22,26],['#4aa8e0',20,30],['#e0432e',24,22],['#ffc83d',18,28]];
    cl.forEach(function(q,i){ var u=(i+.7)/(cl.length+.4), x=x0+(x1-x0)*u, y=y0-12+Math.sin(u*Math.PI)*12+ (0), sw=Math.sin(t*1.8+i*1.3)*3; c.beginPath(); c.moveTo(x-q[1]/2,y); c.lineTo(x+q[1]/2,y); c.lineTo(x+q[1]/2+sw,y+q[2]); c.lineTo(x-q[1]/2+sw,y+q[2]); c.closePath(); c.fillStyle=q[0]; c.fill(); lw(c,1.5); c.stroke(); c.fillStyle='#8a5a30'; c.fillRect(x-q[1]/2+1,y-2,3,5); c.fillRect(x+q[1]/2-4,y-2,3,5); });
    c.restore(); }
  function lights(c,t,gy,night){ var x0=70, x1=366, y0=gy-126, n=14; c.save(); lw(c,1.4); c.beginPath(); for(var i=0;i<=44;i++){ var u=i/44; var x=x0+(x1-x0)*u, y=y0+Math.sin(u*Math.PI*3)*5; i?c.lineTo(x,y):c.moveTo(x,y); } c.stroke();
    for(i=0;i<n;i++){ var u2=(i+.5)/n, x2=x0+(x1-x0)*u2, y2=y0+Math.sin(u2*Math.PI*3)*5+4, on=night?(0.75+0.25*Math.sin(t*3+i)):0.0; if(night){ var g=c.createRadialGradient(x2,y2,1,x2,y2,26); g.addColorStop(0,'rgba(255,214,120,'+(0.8*on)+')'); g.addColorStop(1,'rgba(255,214,120,0)'); c.fillStyle=g; c.fillRect(x2-26,y2-26,52,52); } c.fillStyle=night?'#ffe08a':'#d8c58a'; c.beginPath(); c.arc(x2,y2,3.8,0,6.3); c.fill(); lw(c,1.1); c.stroke(); }
    c.restore(); }
  function world(c,t,gy){ if(!BLS.Sim.G) return; var h=BLS.Sim.hourOfDay(), night=(h>=18.5||h<5.5);
    if(BLS.V71) BLS.V71.flags(c,t,gy); if(has('bunting')) bunting(c,t,gy); if(has('laundry')) laundry(c,t,gy); if(has('lights')) lights(c,t,gy,night); }
  // rug and potted palm are depth-sorted ground items (see scene.js)
  function groundItems(c,items,P,pimg,shadow){ if(has('rug')) items.push({k:0.03,f:function(){ var p=P(4.6,8.2,0); c.save(); c.translate(p[0],p[1]); c.scale(1,0.4); c.beginPath(); S.rr(c,-70,-70,140,140,16); c.restore(); c.save(); c.translate(p[0],p[1]); c.scale(1,0.42); S.rr(c,-72,-62,144,124,14); c.fillStyle='#c8683c'; c.fill(); lw(c,3); c.stroke(); S.rr(c,-58,-48,116,96,10); c.fillStyle='#f0d9a4'; c.fill(); lw(c,2); c.stroke(); c.beginPath(); c.arc(0,0,22,0,6.3); c.fillStyle='#4aa8a0'; c.fill(); c.stroke(); c.restore(); }}); 
    if(has('palm')) items.push({k:3.4,f:function(){ var p=P(9.6,5.2,0); shadow(c,p[0],p[1]+1,22,6,0.25); pimg(c,'plant_palm',p[0],p[1]+4,70); }}); }
  // ---- bath: separate wooden platform + animated water
  var bathUntil=0;
  function startBath(){ bathUntil=performance.now()+7000; var sc=BLS.Scene; if(sc&&sc.focus) sc.focus(BLS.BATHP[0],BLS.BATHP[1],0,1.1); }
  function bathing(c,x,y,t){ var G=BLS.Sim.G, bs=(G.birds||[]).filter(function(b){ return b.age!==undefined; }).slice(0,3), left=(bathUntil-performance.now())/7000, k=Math.min(1,left*4);
    c.save(); c.beginPath(); c.rect(x-60,y-110,120,98); c.clip(); c.beginPath();
    bs.forEach(function(b,i){ var bx=x+(i-1)*15, by=y-9+Math.sin(t*9+i*2)*2.2; c.save(); c.translate(bx,by); c.rotate(Math.sin(t*11+i*1.7)*0.14); BLS.Sprites.draw(c,0,6,0.62,i%2?1:-1,{br:BLS.Gen.breedOf(b.g),col:BLS.Gen.phenoColor(b.g),pat:BLS.Gen.phenoPattern(b.g),pose:'preen',ph:t*3+i,stage:'adult'}); c.restore(); });
    c.restore(); c.save(); c.fillStyle='rgba(190,235,255,.9)'; c.strokeStyle='#3b8fc4'; c.lineWidth=0.8; for(var i=0;i<16;i++){ var ph=(t*1.6+i*0.37)%1, a=(i*2.399)%6.28, dx=Math.cos(a)*(10+ph*26), dy=-14-Math.sin(ph*Math.PI)*(26+(i%3)*8); c.globalAlpha=k*(1-ph*0.6); c.beginPath(); c.arc(x+dx,y+dy+ph*10,2.2-ph,0,6.3); c.fill(); c.stroke(); } c.restore(); }
  function bath(c,p,t,pimg,shadow){ var x=p[0], y=p[1];
    c.save(); lw(c,2.4); S.rr(c,x-62,y-2,124,26,6); c.fillStyle='#d9a468'; c.fill(); c.stroke(); c.lineWidth=1.4; for(var i=1;i<5;i++){ c.beginPath(); c.moveTo(x-62+i*24.8,y-2); c.lineTo(x-62+i*24.8,y+24); c.stroke(); } c.fillStyle='rgba(42,22,8,.18)'; c.fillRect(x-60,y+16,120,6); c.restore();
    shadow(c,x,y+10,44,9,0.22); pimg(c,'bath_tub',x,y+8,84);
    c.save(); c.beginPath(); c.ellipse(x,y-12,27,6.2,0,0,6.3); c.clip(); c.fillStyle='#58b4e8'; c.fillRect(x-30,y-20,60,16); c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=1.3; for(var r=0;r<3;r++){ var ph=(t*0.7+r/3)%1; c.globalAlpha=1-ph; c.beginPath(); c.ellipse(x+Math.sin(r*2)*6,y-12,4+ph*20,1+ph*4.5,0,0,6.3); c.stroke(); } c.restore();
    c.save(); lw(c,1.6); c.beginPath(); c.ellipse(x,y-12,27,6.2,0,0,6.3); c.stroke(); c.restore(); if(performance.now()<bathUntil) bathing(c,x,y,t); }
  // ---- perf
  function skipFrame(now){ if(!saver) return false; if(now-lastDraw<33) return true; lastDraw=now; return false; }
  function setSaver(v){ saver=!!v; try{ localStorage.setItem('bls_saver',saver?'1':'0'); }catch(e){} var b=document.getElementById('b-saver'); if(b) b.classList.toggle('on',saver); }
  // ---- count-up numbers
  function count(el,v,fmt){ if(!el) return; var s=cnt.get(el); if(!s){ s={cur:v,to:v,raf:0}; cnt.set(el,s); el.textContent=fmt?fmt(v):String(v); return; } if(s.to===v) return; s.to=v; if(saver||BLS.REDUCED){ s.cur=v; el.textContent=fmt?fmt(v):String(v); return; } var from=s.cur, t0=performance.now(); cancelAnimationFrame(s.raf);
    (function step(n){ var u=Math.min(1,(n-t0)/450), e=1-Math.pow(1-u,3), x=Math.round(from+(v-from)*e); s.cur=x; el.textContent=fmt?fmt(x):String(x); if(u<1) s.raf=requestAnimationFrame(step); else s.cur=v; })(t0); }
  // ---- decorations shop
  function shop(){ var Sim=BLS.Sim, G=Sim.G, ar=G.lang!=='en', tx=function(a,b){ return ar?a:b; };
    var rows=DECO.map(function(d){ var own=has(d.k); return '<div class="rw"><div class="nm"><b>'+(ar?d.ar:d.en)+'</b></div>'+(own?'<button disabled>'+tx('اتشترت','Owned')+'</button>':'<button data-k="'+d.k+'"'+(G.coins>=d.p?'':' disabled')+'>'+d.p+' 🪙</button>')+'</div>'; }).join('');
    var o=BLS_OV('<h3>'+tx('الزينة','Decorations')+'</h3><p class="est">'+tx('زينة شكلية بس، من غير أي ميزة في اللعب. الأسعار اختيار تصميم.','Looks only, no gameplay bonus. Prices are a design choice.')+'</p>'+rows+'<button id="dc-x" style="margin-top:10px;width:100%">'+tx('إغلاق','Close')+'</button>');
    o.querySelector('#dc-x').onclick=function(){ o.remove(); };
    o.querySelectorAll('[data-k]').forEach(function(b){ b.onclick=function(){ var d=DECO.filter(function(x){ return x.k===b.getAttribute('data-k'); })[0]; if(!d||has(d.k)||G.coins<d.p) return; G.coins-=d.p; st().deco[d.k]=1; Sim.emit('sfx','build'); Sim.emit('toast','✅ '+(ar?d.ar:d.en)); BLS.UI.hud(); Sim.save(); o.remove(); shop(); }; }); }
  function init(){ var b=document.getElementById('b-saver'); if(b){ b.classList.toggle('on',saver); b.onclick=function(){ setSaver(!saver); BLS.Sim.emit('toast','ℹ️ '+(BLS.Sim.G.lang==='en'?(saver?'Battery saver ON (30 fps, fewer effects)':'Battery saver OFF'):(saver?'وضع توفير البطارية شغّال (٣٠ فريم)':'وضع توفير البطارية اتقفل'))); }; }
    var d=document.getElementById('b-decor'); if(d) d.onclick=shop; BLS.Icons&&BLS.Icons.fill(document); }
  setTimeout(init,0);
  return {geo:geo,sky:sky,world:world,groundItems:groundItems,bath:bath,startBath:startBath,skipFrame:skipFrame,setSaver:setSaver,isSaver:function(){ return saver; },count:count,shop:shop,init:init,has:has,DECO:DECO};
})();
