// Inline SVG icons (no emoji fonts needed, so they never render as empty boxes).
BLS.Icons = (function(){
  var P = {
    farm:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    birds:'<path d="M4 15c0-4 3-6.5 7-6.5h3c2 0 3.200 1.200 3.200 3 0 3.500-3 6.500-7.500 6.500H7c-1.700 0-3-1-3-3z"/><circle cx="16.500" cy="6.500" r="2.600"/><path d="M19 6.500l2.500.8-2.500.9M4 15L1.500 17M10 18.500V21M13 18.500V21"/>',
    egg:'<path d="M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11z"/>',
    market:'<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    manage:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/><path d="M4 7l6-3 6 5 5-4"/>',
    coin:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5c0-1.2 1-2 2.5-2s2.5.8 2.5 2-1 1.6-2.5 2-2.5.8-2.5 2 1 2 2.5 2 2.5-.8 2.5-2"/>',
    grain:'<path d="M12 21V8"/><path d="M12 8c-3 0-4-2-4-4 3 0 4 2 4 4zM12 8c3 0 4-2 4-4-3 0-4 2-4 4zM12 14c-3 0-4-2-4-4 3 0 4 2 4 4zM12 14c3 0 4-2 4-4-3 0-4 2-4 4z"/>',
    drop:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
    ff:'<path d="M4 6l8 6-8 6zM12 6l8 6-8 6z"/>',
    sound:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    mute:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
    build:'<path d="M14 6l4 4M4 20l9-9M13 4l3-1 5 5-1 3-3 1-6-6z"/>',
    tasks:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM8.5 12l2 2 4-4M8.5 17h7"/>',
    fly:'<path d="M2 8c4 0 7 2 10 7 3-5 6-7 10-7-1 6-5 10-10 11C7 18 3 14 2 8z"/><path d="M12 15v5"/>',
    gear:'<circle cx="12" cy="12" r="3.4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
    bowl:'<path d="M3 12h18c0 5-3 8-9 8s-9-3-9-8z"/><path d="M6 12c1-4 4-6 6-6s5 2 6 6"/>',
    sparkle:'<path d="M12 3l2.2 6.3 6.3 2.2-6.3 2.2L12 20l-2.2-6.3-6.3-2.2 6.3-2.2z"/>',
    sack:'<path d="M8 4l1.5 2h5L16 4M7 6h10l1.5 4c1.5 3 1.5 8-1.5 10H7c-3-2-3-7-1.5-10z"/><path d="M10 13h4"/>',
    cage:'<path d="M4 20V10a8 8 0 0 1 16 0v10z"/><path d="M9 20V5M15 20V5M4 20h16M12 2v2"/>',
    wrench:'<path d="M15 3.5a5 5 0 0 0-4.4 7L3.5 17.6 6.4 20.5l7.1-7.1A5 5 0 0 0 20.5 9l-3 3-2.5-.5-.5-2.5z"/>',
    tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
    plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>',
    center:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    tools:'<path d="M4 7h16M4 12h16M4 17h16"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    moon:'<path d="M20 14a8 8 0 1 1-10-10 7 7 0 0 0 10 10z"/>',
    dusk:'<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 6v3M5 10l2 2M19 10l-2 2"/>',
    tree:'<path d="M12 21v-6M12 15c-4 0-6-3-5-6-2-3 0-6 3-6 1-2 5-2 6 0 3 0 4 4 2 6 1 3-1 6-6 6z"/>',
    heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
    star:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z"/>',
    lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    warn:'<path d="M12 4l9 16H3z"/><path d="M12 10v5M12 17.5v.5"/>',
    check:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    dot:'<circle cx="12" cy="12" r="5"/>', box:'<rect x="5" y="5" width="14" height="14" rx="3"/>',
    snow:'<path d="M12 3v18M4 7.5l16 9M4 16.5l16-9"/>',
    chev:'<path d="M9 5l7 7-7 7"/>',
    bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    flagc:'<path d="M5 21V4"/><path d="M5 5c4-2 6 2 10 0v8c-4 2-6-2-10 0"/>',
    flag:'<path d="M5 21V4"/><path d="M5 4h13l-3 4.5 3 4.5H5z"/>',
    cross:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
    book:'<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
    trophy:'<path d="M7 4h10v6a5 5 0 0 1-10 0z"/><path d="M7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 15v4M8 20h8"/>',
    x:'<path d="M6 6l12 12M18 6L6 18"/>',
    chart:'<path d="M4 20h16"/><rect x="5" y="12" width="3.5" height="8"/><rect x="10.5" y="7" width="3.5" height="13"/><rect x="16" y="10" width="3.5" height="10"/>',
    pkg:'<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>'
  };
  var FILL={birds:'#cfd8e0',fly:'#8fd0f0',bowl:'#f2c14e',sparkle:'#ffc83d',sack:'#d9a468',bolt:'#ffc83d',flagc:'#e0432e',flag:'#e0432e',cross:'#ff6a5a',book:'#8fd0f0',trophy:'#ffc83d',chart:'#8fd06a',pkg:'#d9a468',farm:'#e9772e',birds:'#cfd8e0',egg:'#fff0c8',market:'#ffc83d',manage:'#8fd0f0',coin:'#ffc83d',grain:'#e6c25a',drop:'#58b4e8',tasks:'#fff0c8',tree:'#6fae4a',heart:'#e0432e',star:'#ffc83d',lock:'#cfd8e0',warn:'#ffc83d',check:'#8fd06a',sun:'#ffd45e',moon:'#f6e2b5',box:'#f6e2b5',dot:'#e9772e',build:'#cfd8e0',snow:'#d8f0fb',dusk:'#ffb25e',sound:'#ffc83d',ff:'#ffc83d'};
  function svg(n,sz){ sz=sz||22; var f=FILL[n]; return '<svg viewBox="0 0 24 24" width="'+sz+'" height="'+sz+'" fill="'+(f||'none')+'" stroke="'+(f?'#3b2a1e':'currentColor')+'" stroke-width="'+(f?2.1:2.4)+'" stroke-linecap="round" stroke-linejoin="round">'+(P[n]||'')+'</svg>'; }
  function fill(root){ (root||document).querySelectorAll('[data-ic]').forEach(function(e){ e.innerHTML=svg(e.getAttribute('data-ic'),+e.getAttribute('data-sz')||22); }); }
  var MAP={'💉':'cross','🩺':'cross','🩹':'cross','🏥':'cross','🏁':'flag','📚':'book','📔':'book','📜':'book','📖':'book','🤝':'heart','🛁':'drop','🧹':'build','🔧':'build','🧰':'pkg','📦':'pkg','🎁':'pkg','🏋':'star','🧬':'star','🏆':'trophy','🥇':'trophy','🌟':'star','✔':'check','✓':'check','✖':'x','✗':'x','❌':'x','💀':'x','✝':'x','📈':'chart','🪶':'birds','🐦':'birds','🐥':'birds','🏠':'farm','🏗':'build','🧱':'box','💰':'coin','🪱':'minus','💩':'dot','🤒':'warn','🖼':'box','🎞':'box','🔄':'ff','♻':'ff','📋':'tasks','🔊':'sound','💡':'sun','🌈':'sun','🧭':'center','👥':'birds','✋':'minus','🎨':'star','😣':'warn','😌':'check','😰':'warn','★':'star','🌾':'grain','💧':'drop','🪙':'coin','🥚':'egg','🪺':'egg','🐣':'egg','🕊':'birds','🌳':'tree','🎥':'center','💊':'plus','💔':'heart','❤':'heart','🔥':'sun','🪨':'minus','❄':'snow','⭐':'star','🔒':'lock','⚠':'warn','🔨':'build','🪵':'build','✅':'check','🟡':'dot','⬜':'box','🎯':'check','🏅':'star','🎉':'star','🆘':'warn','✨':'star','💾':'box','📂':'box','📤':'chev','🎓':'star','♂':null,'♀':null};
  var RX=new RegExp('('+Object.keys(MAP).filter(function(k){return MAP[k];}).join('|')+')\\uFE0F?','g');
  function emo(str){ return String(str).replace(RX,function(m,k){ return '<span class="ei">'+svg(MAP[k],15)+'</span>'; }); }
  var busy=false, TEST=new RegExp(RX.source);
  function walk(root){ if(!root||root.nodeType===8) return; if(root.nodeType===3){ if(TEST.test(root.nodeValue)&&root.parentNode&&!/^(SCRIPT|STYLE|TEXTAREA|INPUT|SVG)$/i.test(root.parentNode.nodeName)){ var sp=document.createElement('span'); sp.innerHTML=emo(root.nodeValue.replace(/&/g,'&amp;').replace(/</g,'&lt;')); root.parentNode.replaceChild(sp,root); } return; } if(root.nodeType!==1||/^(SCRIPT|STYLE|TEXTAREA|INPUT|SVG|CANVAS)$/i.test(root.nodeName)) return; Array.prototype.slice.call(root.childNodes).forEach(walk); }
  function auto(){ if(typeof MutationObserver==='undefined') return; new MutationObserver(function(ms){ if(busy) return; busy=true; try{ ms.forEach(function(m){ for(var k=0;k<m.addedNodes.length;k++) walk(m.addedNodes[k]); if(m.type==='characterData') walk(m.target); }); }catch(e){} busy=false; }).observe(document.body,{childList:true,subtree:true,characterData:true}); }
  if(document.body) auto(); else document.addEventListener('DOMContentLoaded',auto);
  return {svg:svg,fill:fill,emo:emo};
})();
