// m12: start splash for the 3D build. Shows once per page load; the tap also counts as the first user gesture for sound. No game state is touched.
(function(){
  if(!window.BLS_3D||/nosplash/.test(location.search)) return;
  var d=document.createElement('div'); d.id='splash3d';
  d.innerHTML='<div class="lg"><svg viewBox="0 0 64 64"><ellipse cx="30" cy="38" rx="20" ry="14" fill="#8d9aab"/><ellipse cx="40" cy="42" rx="10" ry="9" fill="#bcc7d4"/><circle cx="46" cy="24" r="9" fill="#6b7889"/><path d="M54 24l8 3-8 3z" fill="#e88b43"/><circle cx="49" cy="22" r="3" fill="#fff"/><circle cx="50" cy="22" r="1.5" fill="#252b35"/><path d="M12 36l-10 6 12 2z" fill="#4c5767"/></svg></div><h1>الغِيَّة</h1><div class="sub">Bird Life Simulator</div><button id="sp3go">ابدأ</button><div class="ver"></div>';
  document.body.appendChild(d);
  var v=d.querySelector('.ver'); try{ v.textContent=(window.BLS&&BLS.BUILD)||''; }catch(e){}
  d.querySelector('#sp3go').addEventListener('click',function(){ d.classList.add('out'); try{ var AC=window.AudioContext||window.webkitAudioContext; if(window.BLS&&BLS.Audio&&BLS.Audio.resume) BLS.Audio.resume(); }catch(e){} setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); },400); });
})();
