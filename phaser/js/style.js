// v0.65: ONE art style for the whole game ("hand-painted cartoon"): thick rounded shapes, soft dark outline,
// warm saturated flat fills, simple soft shading, light from the top-left, 3/4 top-down view.
// Every code-drawn thing (pigeons, props, rooftop) takes its colours and outline width from here.
BLS.Style = (function(){
  var S = {
    OUT: '#3b2a1e',      // outline colour (warm dark brown, never pure black)
    LW: 1.7,             // outline width in local units (feet-to-head about 46 units for a pigeon)
    LW_BIG: 2.6,         // outline for large props
    LIGHT: [-0.6,-0.8],  // light direction (top-left)
    PAL: {
      wood:'#b9824a', woodDk:'#8a5a30', woodLt:'#d9a468', metal:'#9aa6b2', metalDk:'#66727e', metalLt:'#cfd8e0',
      brick:'#c9814f', brickDk:'#9d5e37', concrete:'#b9a58a', concreteDk:'#97846b', grass:'#6fae4a', grassDk:'#4a8534',
      clay:'#c8683c', straw:'#e6c25a', sky:'#8fd0f0', skyLt:'#d8f0fb', sun:'#ffd45e', water:'#58b4e8', leg:'#d8707c', beak:'#5a4636'
    }
  };
  function rgb(h){ var n=parseInt(h.slice(1),16); return [(n>>16)&255,(n>>8)&255,n&255]; }
  function hex(a){ return '#'+a.map(function(v){ v=Math.max(0,Math.min(255,Math.round(v))); return (v<16?'0':'')+v.toString(16); }).join(''); }
  S.mix = function(a,b,t){ var x=rgb(a), y=rgb(b); return hex([x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t,x[2]+(y[2]-x[2])*t]); };
  S.shade = function(h,t){ return S.mix(h,'#2a1608',t); };   // darker, warm
  S.light = function(h,t){ return S.mix(h,'#fff4d6',t); };   // lighter, warm
  // fill the current path with a flat colour, add soft top-left light and bottom-right shade, then the outline
  S.paint = function(c,fill,lw,noShade){
    c.save(); c.fillStyle=fill; c.fill();
    if(!noShade){ c.clip();
      var b=c._bb; // optional bbox {x,y,w,h}; otherwise a generous fixed one
      var g=c.createLinearGradient(-30,-50,30,10); g.addColorStop(0,'rgba(255,244,214,0.30)'); g.addColorStop(0.45,'rgba(255,244,214,0)'); g.addColorStop(0.62,'rgba(42,22,8,0)'); g.addColorStop(1,'rgba(42,22,8,0.30)');
      c.fillStyle=g; c.fillRect(-60,-80,120,100); }
    c.restore();
    c.save(); c.strokeStyle=S.OUT; c.lineWidth=lw||S.LW; c.lineJoin='round'; c.lineCap='round'; c.stroke(); c.restore(); };
  S.ell = function(c,x,y,rx,ry,rot){ c.beginPath(); c.ellipse(x,y,rx,ry,rot||0,0,6.2832); };
  S.rr = function(c,x,y,w,h,r){ r=Math.min(r,w/2,h/2); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
  S.line = function(c,x0,y0,x1,y1,w,col){ c.save(); c.lineCap='round'; c.strokeStyle=S.OUT; c.lineWidth=w+S.LW*1.6; c.beginPath(); c.moveTo(x0,y0); c.lineTo(x1,y1); c.stroke(); c.strokeStyle=col; c.lineWidth=w; c.stroke(); c.restore(); };
  return S;
})();
