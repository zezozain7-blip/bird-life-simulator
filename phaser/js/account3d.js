// 3D-only: Firebase login (Google, email/password, guest) + cloud save to players/{uid}. Guest play is never blocked.
(function(){
  var CFG={apiKey:"AIzaSyAVlAdeBGUJj4HPB9VXbRBLTfv73c16X9A",authDomain:"bird-life-sim.firebaseapp.com",projectId:"bird-life-sim",storageBucket:"bird-life-sim.firebasestorage.app",messagingSenderId:"362379215753",appId:"1:362379215753:web:00ed44b78743e63d421758"};
  var V='13.4.0', U='https://www.gstatic.com/firebasejs/'+V+'/';
  var A={user:null,ready:false,offline:false,fb:null,lastUp:0,lastStr:'',status:'',listeners:[]};
  var KEY=function(){ return (BLS.CFG&&BLS.CFG.SAVE_KEY)||'bls_phaser3d_save_v1'; };
  function lang(){ var G=BLS.Sim&&BLS.Sim.G; return (G&&G.lang)||'ar'; }
  function ar(){ return lang()==='ar'; }
  function notify(){ A.listeners.forEach(function(f){ try{ f(A); }catch(e){} }); }
  A.onChange=function(f){ A.listeners.push(f); };
  var ERR={'auth/invalid-email':['البريد الإلكتروني غير صحيح','Invalid email address'],'auth/user-not-found':['مفيش حساب بالبريد ده','No account with this email'],'auth/wrong-password':['كلمة السر غلط','Wrong password'],'auth/invalid-credential':['البريد أو كلمة السر غلط','Wrong email or password'],'auth/email-already-in-use':['البريد ده مسجّل قبل كده، جرّب تسجيل الدخول','This email is already registered, try signing in'],'auth/weak-password':['كلمة السر ضعيفة، لازم 6 حروف على الأقل','Password is too weak, use at least 6 characters'],'auth/too-many-requests':['محاولات كتير، استنى شوية وجرّب تاني','Too many attempts, wait a bit and try again'],'auth/network-request-failed':['مفيش اتصال بالإنترنت','No internet connection'],'auth/popup-closed-by-user':['قفلت نافذة جوجل قبل ما تكمّل','You closed the Google window'],'auth/cancelled-popup-request':['اتلغت المحاولة، جرّب تاني','Attempt cancelled, try again'],'auth/operation-not-allowed':['طريقة الدخول دي مش مفعّلة','This sign-in method is not enabled'],'auth/unauthorized-domain':['الدومين ده مش مصرّح له بتسجيل الدخول','This domain is not authorized for sign-in'],'auth/missing-password':['اكتب كلمة السر','Enter your password'],'auth/missing-email':['اكتب البريد الإلكتروني','Enter your email'],'auth/user-disabled':['الحساب ده متوقف','This account is disabled']};
  function errMsg(e){ var c=(e&&e.code)||''; var m=ERR[c]; if(m) return m[ar()?0:1]; return (ar()?'حصلت مشكلة: ':'Problem: ')+(c||(e&&e.message)||'unknown'); }
  A.errMsg=errMsg;
  function loadFb(){ if(A.fb) return Promise.resolve(A.fb);
    return Promise.all([import(U+'firebase-app.js'),import(U+'firebase-auth.js'),import(U+'firebase-firestore.js')]).then(function(m){
      var app=m[0].initializeApp(CFG); A.fb={app:app,a:m[1],f:m[2],auth:m[1].getAuth(app),db:m[2].getFirestore(app)}; return A.fb; }); }
  A.init=function(){ return loadFb().then(function(fb){
      fb.a.getRedirectResult(fb.auth).catch(function(e){ A.status=errMsg(e); notify(); });
      return new Promise(function(res){ var first=true; fb.a.onAuthStateChanged(fb.auth,function(u){ var prev=A.user; A.user=u; A.ready=true; notify(); if(first){ first=false; res(u); } if(u&&(!prev||prev.uid!==u.uid)) onSignedIn(u); }); });
    }).catch(function(e){ A.offline=true; A.ready=true; A.status=ar()?'مفيش اتصال بسيرفر الحساب، اللعب كضيف شغال':'Account server unreachable, guest play works'; notify(); return null; }); };
  A.google=function(){ var fb=A.fb; if(!fb) return Promise.reject({code:'auth/network-request-failed'}); var pr=new fb.a.GoogleAuthProvider();
    return fb.a.signInWithPopup(fb.auth,pr).catch(function(e){ if(e&&(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment'||e.code==='auth/web-storage-unsupported')) return fb.a.signInWithRedirect(fb.auth,pr); throw e; }); };
  A.signIn=function(em,pw){ var fb=A.fb; if(!fb) return Promise.reject({code:'auth/network-request-failed'}); return fb.a.signInWithEmailAndPassword(fb.auth,em,pw); };
  A.signUp=function(em,pw){ var fb=A.fb; if(!fb) return Promise.reject({code:'auth/network-request-failed'}); return fb.a.createUserWithEmailAndPassword(fb.auth,em,pw); };
  A.reset=function(em){ var fb=A.fb; if(!fb) return Promise.reject({code:'auth/network-request-failed'}); return fb.a.sendPasswordResetEmail(fb.auth,em); };
  A.signOut=function(){ return A.push(true).catch(function(){}).then(function(){ return A.fb.a.signOut(A.fb.auth); }).then(function(){ try{ localStorage.removeItem('bls3d_guest'); }catch(e){} }); };
  function profile(){ try{ return JSON.parse(localStorage.getItem('bls3d_profile')||'{}'); }catch(e){ return {}; } }
  function localStr(){ try{ if(BLS.Sim&&BLS.Sim.G) BLS.Sim.save(); }catch(e){} try{ return localStorage.getItem(KEY())||''; }catch(e){ return ''; } }
  function testFlag(){ var G=BLS.Sim&&BLS.Sim.G; return !!(G&&G.testRich); }
  A.push=function(force){ var u=A.user, fb=A.fb; if(!u||!fb||testFlag()) return Promise.resolve(false);
    var now=Date.now(); if(!force&&now-A.lastUp<45000) return Promise.resolve(false);
    var str=localStr(); if(!str||(!force&&str===A.lastStr&&JSON.stringify(profile())===A.lastProf)) return Promise.resolve(false);
    var pf=profile(); A.lastUp=now;
    return fb.f.setDoc(fb.f.doc(fb.db,'players',u.uid),{save:str,profile:pf,lastSaved:now,build:(BLS.BUILD||'')}).then(function(){ A.lastStr=str; A.lastProf=JSON.stringify(pf); A.status=''; notify(); return true; }).catch(function(e){ A.lastUp=0; A.status=errMsg(e); notify(); return false; }); };
  function savedAtOf(str){ try{ return JSON.parse(str).savedAt||0; }catch(e){ return 0; } }
  function fmt(t){ if(!t) return '-'; try{ return new Date(t).toLocaleString(ar()?'ar-EG':'en-GB'); }catch(e){ return String(t); } }
  function summary(str){ try{ var g=JSON.parse(str); return (ar()?'مستوى ':'Level ')+(g.level||1)+' · 🪙 '+Math.round(g.coins||0)+' · '+((g.birds||[]).length)+(ar()?' طير':' birds'); }catch(e){ return '?'; } }
  function applyCloud(d){ try{ localStorage.setItem(KEY(),d.save); if(d.profile) localStorage.setItem('bls3d_profile',JSON.stringify(d.profile)); }catch(e){} try{ BLS.Sim.save=function(){}; }catch(e){} A.lastStr=d.save; location.reload(); }
  function onSignedIn(u){ var fb=A.fb; fb.f.getDoc(fb.f.doc(fb.db,'players',u.uid)).then(function(snap){
      var loc=localStr(), hasLoc=loc&&loc.length>20&&!testFlag();
      if(!snap.exists()){ A.lastStr=''; A.push(true); return; }
      var d=snap.data(); if(!d||!d.save) { A.push(true); return; }
      if(d.save===loc){ A.lastStr=loc; return; }
      if(!hasLoc||(BLS.Sim.G&&BLS.Sim.G.stats&&BLS.Sim.G.t<0.2&&!BLS.Sim.G.birds.length)){ applyCloud(d); return; }
      var la=savedAtOf(loc), ca=d.lastSaved||savedAtOf(d.save);
      A.choose(ar()?'لقينا حفظ سحابي على الحساب':'A cloud save exists on this account',
        [{k:'cloud',t:ar()?'استخدم حفظ السحابة':'Use cloud save',s:summary(d.save)+'\n'+fmt(ca)+(ca>=la?(ar()?'  (الأحدث)':'  (newer)'):'')},
         {k:'local',t:ar()?'استبدلها بتقدّم الجهاز ده':'Replace it with this device',s:summary(loc)+'\n'+fmt(la)+(la>ca?(ar()?'  (الأحدث)':'  (newer)'):'')}],
        ca>=la?'cloud':'local').then(function(k){ if(k==='cloud') applyCloud(d); else { A.lastStr=''; A.push(true); } });
    }).catch(function(e){ A.status=errMsg(e); notify(); }); }
  // ---- small UI helpers
  var ov=null;
  function box(inner){ if(!ov){ ov=document.createElement('div'); ov.id='acct-ov'; ov.style.cssText='position:fixed;inset:0;z-index:95;background:linear-gradient(#86cdf2,#d9f0ff 60%,#f4e1b8);display:none;align-items:center;justify-content:center;padding:14px;overflow:auto'; document.body.appendChild(ov); }
    var rtl=ar(); ov.dir=rtl?'rtl':'ltr'; ov.innerHTML='<div style="background:#fff6dc;border:3px solid #7a4e2c;border-radius:18px;max-width:380px;width:100%;padding:16px;color:#3a2410;font-size:15px;line-height:1.5;box-shadow:0 6px 0 #5a3a1c">'+inner+'</div>'; ov.style.display='flex'; return ov; }
  function hide(){ if(ov) ov.style.display='none'; }
  var BS='width:100%;padding:11px;margin-top:8px;border-radius:12px;border:2px solid #5a3a1c;background:#a8764a;color:#fff;font-weight:800;font-size:15px;box-sizing:border-box';
  var IS='width:100%;padding:10px;margin-top:8px;border-radius:10px;border:2px solid #b89868;background:#fff;font-size:15px;box-sizing:border-box;direction:ltr;text-align:'+'start';
  A.choose=function(title,opts,def){ return new Promise(function(res){ var h='<div style="font-size:18px;font-weight:800;margin-bottom:6px">'+title+'</div>'; opts.forEach(function(o,i){ h+='<button data-k="'+o.k+'" style="'+BS+(o.k===def?'':';background:#8a8a8a')+'"><div>'+o.t+'</div><div style="font-weight:400;font-size:12px;white-space:pre-line">'+o.s+'</div></button>'; });
      var el=box(h); el.querySelectorAll('button').forEach(function(b){ b.onclick=function(){ hide(); res(b.getAttribute('data-k')); }; }); }); };
  A.confirm=function(msg,yes,no){ return new Promise(function(res){ var el=box('<div style="font-size:16px;font-weight:700">'+msg+'</div><button id="c-y" style="'+BS+';background:#c0463a">'+yes+'</button><button id="c-n" style="'+BS+';background:#8a8a8a">'+no+'</button>'); el.querySelector('#c-y').onclick=function(){ hide(); res(true); }; el.querySelector('#c-n').onclick=function(){ hide(); res(false); }; }); };
  A.loginPage=function(opts){ opts=opts||{}; var mode='in';
    function draw(msg,busy){ var a=ar();
      var h='<div style="text-align:center;font-size:44px">🕊️</div><div style="text-align:center;font-size:22px;font-weight:800">'+(a?'الغِيَّة':'Bird Life')+'</div><div style="text-align:center;font-size:13px;opacity:.75;margin-bottom:8px">'+(a?'سجّل دخولك عشان تحفظ تقدّمك على السحابة وتلعب من أي جهاز':'Sign in to save your progress in the cloud and play on any device')+'</div>'
       +'<button id="l-g" style="'+BS+';background:#fff;color:#3a2410"'+(busy?' disabled':'')+'>🔑 '+(a?'الدخول بحساب جوجل':'Continue with Google')+'</button>'
       +'<input id="l-e" type="email" autocomplete="email" placeholder="'+(a?'البريد الإلكتروني':'Email')+'" style="'+IS+'"><input id="l-p" type="password" autocomplete="'+(mode==='in'?'current-password':'new-password')+'" placeholder="'+(a?'كلمة السر':'Password')+'" style="'+IS+'">'
       +'<button id="l-go" style="'+BS+'"'+(busy?' disabled':'')+'>'+(mode==='in'?(a?'تسجيل الدخول':'Sign in'):(a?'إنشاء حساب':'Create account'))+'</button>'
       +'<div style="display:flex;justify-content:space-between;font-size:13px;margin-top:6px"><a id="l-sw" href="#" style="color:#2a6fb0">'+(mode==='in'?(a?'عمل حساب جديد':'Create an account'):(a?'عندي حساب':'I have an account'))+'</a><a id="l-fp" href="#" style="color:#2a6fb0">'+(a?'نسيت كلمة السر؟':'Forgot password?')+'</a></div>'
       +'<div id="l-m" style="min-height:20px;margin-top:6px;font-size:13px;color:#b0301f;font-weight:700">'+(msg||'')+'</div>'
       +'<button id="l-guest" style="'+BS+';background:#6b8f4e">'+(opts.fromSettings?(a?'رجوع':'Back'):(a?'العب كضيف':'Play as guest'))+'</button><div style="font-size:11px;opacity:.7;text-align:center;margin-top:4px">'+(a?'تقدر تسجّل في أي وقت من الإعدادات، وتقدّمك الحالي هيترفع للحساب.':'You can sign in any time from Settings; your current progress will be uploaded to the account.')+'</div>';
      var el=box(h);
      function say(t){ var m=el.querySelector('#l-m'); if(m) m.textContent=t; }
      function wrap(p){ draw('',true); return p.then(function(){ hide(); if(opts.done) opts.done(); }).catch(function(e){ draw(errMsg(e),false); }); }
      el.querySelector('#l-g').onclick=function(){ wrap(A.google()); };
      el.querySelector('#l-go').onclick=function(){ var em=el.querySelector('#l-e').value.trim(), pw=el.querySelector('#l-p').value; if(!em||!pw){ say(a?'اكتب البريد وكلمة السر':'Enter email and password'); return; } wrap(mode==='in'?A.signIn(em,pw):A.signUp(em,pw)); };
      el.querySelector('#l-sw').onclick=function(ev){ ev.preventDefault(); mode=mode==='in'?'up':'in'; draw('',false); };
      el.querySelector('#l-fp').onclick=function(ev){ ev.preventDefault(); var em=el.querySelector('#l-e').value.trim(); if(!em){ say(a?'اكتب بريدك الأول وبعدين دوس نسيت كلمة السر':'Enter your email first, then tap Forgot password'); return; } A.reset(em).then(function(){ say(''); el.querySelector('#l-m').style.color='#2a7a2a'; say(a?'بعتنا لك رسالة على بريدك لتغيير كلمة السر':'We sent a password reset email'); }).catch(function(e){ say(errMsg(e)); }); };
      el.querySelector('#l-guest').onclick=function(){ try{ localStorage.setItem('bls3d_guest','1'); }catch(e){} hide(); if(opts.done) opts.done(); };
    }
    draw('',false); };
  window.BLS_ACCT=A;
  function start(){ var p=A.init(); var shown=false;
    var guest=false; try{ guest=localStorage.getItem('bls3d_guest')==='1'; }catch(e){}
    p.then(function(u){ if(!u&&!guest&&!A.offline&&!shown){ shown=true; setTimeout(function(){ A.loginPage({}); },900); } });
    setInterval(function(){ if(A.user) A.push(false); },45000);
    document.addEventListener('visibilitychange',function(){ if(document.hidden&&A.user) A.push(false); });
    window.addEventListener('online',function(){ if(A.user) A.push(false); }); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else setTimeout(start,200);
})();
