// 3D-only: Settings screen (graphics quality, sound, language, camera, profile, account, reset).
(function(){
  var KEY='bls3d_cfg', cfg={q:null,auto:false,fps:0,sens:1,inv:0,showfps:0};
  try{ var s=JSON.parse(localStorage.getItem(KEY)||'null'); if(s) for(var k in s) cfg[k]=s[k]; }catch(e){}
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(cfg)); }catch(e){} }
  function lang(){ var G=BLS.Sim&&BLS.Sim.G; return (G&&G.lang)||'ar'; }
  function ar(){ return lang()==='ar'; }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function autoPick(){ var mob=/Android|iPhone|iPad/i.test(navigator.userAgent), cores=navigator.hardwareConcurrency||4, mem=navigator.deviceMemory||4;
    if(cores<=4||mem<=3) return 'low'; return 'high'; }
  function applyAll(){ window.BLS_CAMSENS=cfg.sens; window.BLS_CAMINV=!!cfg.inv; var S=window.BLS&&BLS.Scene; if(S&&S.setQuality&&window.BLS_RENDERER){ S.setQuality(cfg.q); if(cfg.fps) window.BLS_FPSCAP=cfg.fps; } fpsBox(); }
  var fb=null, fc=0, ft=0;
  function fpsBox(){ if(cfg.showfps){ if(!fb){ fb=document.createElement('div'); fb.style.cssText='position:fixed;right:6px;bottom:96px;z-index:40;background:rgba(0,0,0,.6);color:#9f9;font:12px monospace;padding:2px 6px;border-radius:6px;pointer-events:none'; document.body.appendChild(fb); (function lp(now){ requestAnimationFrame(lp); fc++; if(now-ft>1000){ if(fb&&fb.style.display!=='none') fb.textContent=Math.round(fc*1000/(now-ft))+' fps ('+(BLS.Scene&&BLS.Scene.stats?BLS.Scene.stats.draw:'?')+' draws)'; fc=0; ft=now; } })(performance.now()); } fb.style.display='block'; } else if(fb) fb.style.display='none'; }
  function init(){ if(!cfg.q){ cfg.q=autoPick(); cfg.auto=true; save(); }
    var n=0, t=setInterval(function(){ n++; if(window.BLS_RENDERER&&BLS.Scene&&BLS.Scene.setQuality){ clearInterval(t); applyAll(); } if(n>60) clearInterval(t); },500);
    var b=document.createElement('button'); b.type='button'; b.textContent='⚙️'; b.setAttribute('aria-label','Settings');
    b.style.cssText='position:fixed;left:10px;top:326px;width:44px;height:44px;border-radius:50%;border:2px solid #5a3a1c;background:linear-gradient(#a8764a,#7a4e2c);color:#fff;font-size:22px;z-index:30;box-shadow:0 2px 0 #3a2410;padding:0;touch-action:manipulation';
    b.onclick=open; document.body.appendChild(b); }
  var AV=['🕊️','🐦','🦜','🐓','🦆','🦉','🐣','🦅','🧑‍🌾','👨‍🌾','👩‍🌾','🧢'];
  function prof(){ try{ return JSON.parse(localStorage.getItem('bls3d_profile')||'{}'); }catch(e){ return {}; } }
  function setProf(p){ var o=prof(); for(var k in p) o[k]=p[k]; try{ localStorage.setItem('bls3d_profile',JSON.stringify(o)); }catch(e){} }
  var ov;
  function sec(t){ return '<div style="font-weight:800;margin:14px 0 4px;border-bottom:2px solid #d8c39a">'+t+'</div>'; }
  function btn(id,t,on,extra){ return '<button id="'+id+'" style="flex:1;padding:9px 4px;border-radius:10px;border:2px solid #5a3a1c;background:'+(on?'#6b8f4e':'#c9b48a')+';color:'+(on?'#fff':'#3a2410')+';font-weight:800;font-size:14px;'+(extra||'')+'">'+t+'</button>'; }
  function open(){ var a=ar(), A=window.BLS_ACCT||{}, P=prof(), vol=1; try{ var v=parseFloat(localStorage.getItem('bls_vol')); if(isFinite(v)) vol=v; else vol=0.9; }catch(e){}
    var muted=false; try{ muted=localStorage.getItem('bls_mute')==='1'; }catch(e){}
    var QD={low:[a?'خفيف':'Low',a?'دقة 0.8، من غير ظلال، ضباب أقرب، جزيئات أقل (30)، حد 30 إطار':'Resolution 0.8x, no shadows, closer fog, fewer particles (30), 30 fps cap'],medium:[a?'متوسط':'Medium',a?'دقة 1x، ظلال 1024، جزيئات 70، حد 45 إطار':'Resolution 1x, 1024 shadows, 70 particles, 45 fps cap'],high:[a?'عالي':'High',a?'دقة كاملة حتى 2x وحواف ناعمة، ظلال 2048، جزيئات 120، من غير حد إطارات. تنعيم الحواف بيشتغل بعد إعادة الفتح':'Full resolution up to 2x with smooth edges, 2048 shadows, 120 particles, no fps cap. Smooth edges apply after reopening']};
    var h='<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:20px">⚙️ '+(a?'الإعدادات':'Settings')+'</b><button id="s-x" style="border:0;background:none;font-size:24px">✖</button></div>';
    h+=sec(a?'👤 اللاعب':'👤 Player')+'<input id="s-name" maxlength="16" value="'+esc(P.name||'')+'" placeholder="'+(a?'اسم اللاعب':'Player name')+'" style="width:100%;padding:9px;border-radius:10px;border:2px solid #b89868;font-size:15px;box-sizing:border-box"><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">'+AV.map(function(e){ return '<button data-av="'+e+'" style="width:42px;height:42px;font-size:24px;border-radius:50%;border:3px solid '+((P.avatar||AV[0])===e?'#2a7fd0':'#d8c39a')+';background:#fff">'+e+'</button>'; }).join('')+'</div><div style="font-size:11px;opacity:.7">'+(a?'اختيار من صور جاهزة. رفع صورة مخصصة مش موجود دلوقتي.':'Pick a built-in avatar. Custom photo upload is not included.')+'</div>';
    h+=sec(a?'🎨 الجرافيك':'🎨 Graphics')+'<div style="display:flex;gap:6px">'+['low','medium','high'].map(function(q){ return btn('q-'+q,QD[q][0],cfg.q===q); }).join('')+'</div><div style="font-size:12px;margin-top:4px">'+QD[cfg.q][1]+'</div><div style="font-size:11px;opacity:.7">'+(cfg.auto?(a?'اتختار تلقائي حسب الجهاز، تقدر تغيّره.':'Picked automatically for this device; you can change it.'):'')+'</div>'
      +'<label style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="s-fps" '+(cfg.showfps?'checked':'')+'> '+(a?'اعرض الإطارات (FPS)':'Show FPS')+'</label>';
    h+=sec(a?'🔊 الصوت':'🔊 Sound')+'<input id="s-vol" type="range" min="0" max="100" value="'+Math.round(vol*100)+'" style="width:100%"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="s-mute" '+(muted?'checked':'')+'> '+(a?'كتم الصوت':'Mute')+'</label><div style="font-size:11px;opacity:.7">'+(a?'اللعبة فيها مؤثرات صوتية بس، مفيش موسيقى.':'The game has sound effects only, no music.')+'</div>';
    h+=sec(a?'🌐 اللغة':'🌐 Language')+'<div style="display:flex;gap:6px">'+btn('lg-ar','العربية',a)+btn('lg-en','English',!a)+'</div>';
    h+=sec(a?'🎥 الكاميرا':'🎥 Camera')+'<div>'+(a?'حساسية السحب':'Drag sensitivity')+'</div><input id="s-sens" type="range" min="50" max="200" value="'+Math.round(cfg.sens*100)+'" style="width:100%"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="s-inv" '+(cfg.inv?'checked':'')+'> '+(a?'اعكس اتجاه السحب':'Invert drag')+'</label>';
    var u=A.user; h+=sec(a?'☁️ الحساب':'☁️ Account')+'<div id="s-acc">'+(u?(a?'مسجّل دخول: ':'Signed in: ')+esc(u.email||u.displayName||u.uid)+'<button id="s-so" style="width:100%;margin-top:6px;padding:10px;border-radius:10px;border:2px solid #5a3a1c;background:#a8764a;color:#fff;font-weight:800">'+(a?'تسجيل الخروج':'Sign out')+'</button>':(a?'بتلعب كضيف. التقدّم محفوظ على الجهاز ده بس.':'Playing as guest. Progress is saved on this device only.')+'<button id="s-si" style="width:100%;margin-top:6px;padding:10px;border-radius:10px;border:2px solid #5a3a1c;background:#a8764a;color:#fff;font-weight:800">'+(A.offline?(a?'السيرفر مش متاح دلوقتي':'Server unavailable'):(a?'تسجيل الدخول / إنشاء حساب':'Sign in / create account'))+'</button>')+'</div>'+(A.status?'<div style="color:#b0301f;font-size:12px">'+esc(A.status)+'</div>':'');
    h+=sec(a?'🗑 مسح التقدّم':'🗑 Reset')+'<button id="s-reset" style="width:100%;padding:10px;border-radius:10px;border:2px solid #7a2418;background:#c0463a;color:#fff;font-weight:800">'+(a?'مسح التقدّم على الجهاز ده':'Clear progress on this device')+'</button><div style="font-size:11px;opacity:.7">'+(a?'ده بيمسح الحفظ المحلي بس، ومش بيمسح نسخة السحابة.':'This clears the local save only. It does not delete the cloud copy.')+'</div>';
    h+='<div style="font-size:11px;opacity:.6;margin-top:10px;text-align:center">build '+esc(BLS.BUILD||'')+'</div>';
    if(!ov){ ov=document.createElement('div'); ov.style.cssText='position:fixed;inset:0;z-index:90;background:rgba(30,20,10,.6);display:flex;align-items:flex-start;justify-content:center;padding:12px;overflow:auto'; document.body.appendChild(ov); }
    ov.dir=a?'rtl':'ltr'; ov.innerHTML='<div style="background:#fff6dc;border:3px solid #7a4e2c;border-radius:16px;max-width:400px;width:100%;padding:14px;color:#3a2410;font-size:14px;line-height:1.45">'+h+'</div>'; ov.style.display='flex';
    var q=function(s){ return ov.querySelector(s); };
    q('#s-x').onclick=function(){ ov.style.display='none'; };
    ov.onclick=function(e){ if(e.target===ov) ov.style.display='none'; };
    q('#s-name').onchange=function(){ setProf({name:this.value.trim().slice(0,16)}); if(A.push) A.push(false); };
    ov.querySelectorAll('[data-av]').forEach(function(b){ b.onclick=function(){ setProf({avatar:b.getAttribute('data-av')}); if(A.push) A.push(false); open(); }; });
    ['low','medium','high'].forEach(function(k){ q('#q-'+k).onclick=function(){ cfg.q=k; cfg.auto=false; cfg.fps=0; save(); applyAll(); open(); }; });
    q('#s-fps').onchange=function(){ cfg.showfps=this.checked?1:0; save(); fpsBox(); };
    q('#s-vol').oninput=function(){ try{ BLS.Audio.setVol(this.value/100); }catch(e){} };
    q('#s-mute').onchange=function(){ try{ var want=this.checked; if(BLS.Audio.isOn()===want) BLS.Audio.toggle(); var b=document.getElementById('b-snd'); }catch(e){} };
    q('#lg-ar').onclick=function(){ setLang('ar'); }; q('#lg-en').onclick=function(){ setLang('en'); };
    q('#s-sens').oninput=function(){ cfg.sens=this.value/100; save(); window.BLS_CAMSENS=cfg.sens; };
    q('#s-inv').onchange=function(){ cfg.inv=this.checked?1:0; save(); window.BLS_CAMINV=!!cfg.inv; };
    if(q('#s-so')) q('#s-so').onclick=function(){ A.signOut().then(function(){ open(); }); };
    if(q('#s-si')&&!A.offline) q('#s-si').onclick=function(){ ov.style.display='none'; A.loginPage({fromSettings:true}); };
    q('#s-reset').onclick=function(){ ov.style.display='none'; A.confirm(a?'متأكد إنك عايز تمسح كل التقدّم على الجهاز ده؟ مفيش رجوع.':'Clear ALL progress on this device? This cannot be undone.',a?'امسح':'Clear',a?'إلغاء':'Cancel').then(function(y){ if(!y) return; try{ BLS.Sim.save=function(){}; var K=BLS.CFG.SAVE_KEY; localStorage.removeItem(K); localStorage.removeItem(K+'_bak'); }catch(e){} location.reload(); }); };
  }
  function setLang(l){ var G=BLS.Sim.G; if(G.lang!==l){ document.getElementById('b-lang').click(); } open(); }
  window.BLS_SETTINGS={cfg:cfg,open:open,apply:applyAll};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else setTimeout(init,350);
})();
