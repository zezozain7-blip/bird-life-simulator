// tap a compact notice to expand it; a second tap on a toast dismisses it (the old behaviour)
(function(){
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('#toasts .tcard,#goal,#sev,#tut-card,#hint'); if(!t) return;
    if(t.closest('button')&&t.id==='tut-card'&&e.target.closest('button')) return;
    if(!t.classList.contains('open')){ t.classList.add('open'); e.stopImmediatePropagation(); e.preventDefault(); setTimeout(function(){ t.classList.remove('open'); },6000); }
  },true);
})();
