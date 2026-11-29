// Simple Mendelian model. Two loci + 3 quantitative traits.
// v0.61 REAL RULE: the base colour is SEX-LINKED (Z chromosome): ash-red (R) is dominant over blue (G, wild type); a cock carries two copies, a hen only ONE (from her father).
// W (white) is a game simplification: recessive to both (real white is a separate recessive locus). Hens are stored as [x,x] (single allele copied).
// Old rule (before v0.61) was G > R > W for both sexes; old saves are converted keeping every bird's colour (see sim.js migrateGen). Pattern locus: B (bar) > C (checker).
BLS.Gen = (function(){
  var COL_RANK = {R:3,G:2,W:1};
  function rnd(a){ return a[Math.floor(Math.random()*a.length)]; }
  function phenoColor(g){ var a=g.c[0], b=g.c[1]; return COL_RANK[a]>=COL_RANK[b]?a:b; }
  function phenoPattern(g){ return (g.p[0]==='B'||g.p[1]==='B')?'B':'C'; }
  function colorName(g){ return {G:'grey',R:'red',W:'white'}[phenoColor(g)]; }
  function patternName(g){ return phenoPattern(g)==='B'?'bar':'check'; }
  function randomGenes(){
    return { c:[rnd(['G','G','G','R','W']), rnd(['G','G','R','R','W'])], p:[rnd(['B','B','C']), rnd(['B','C'])],
             br:'baladi', size:40+Math.random()*40|0, vit:40+Math.random()*40|0, fert:40+Math.random()*40|0 };
  }
  function mutateAllele(a, pool){ return Math.random()<0.03 ? rnd(pool) : a; }
  function breedOf(g){ return (g.br&&BLS.BREEDS[g.br])?g.br:'baladi'; }
  // pure parents breed true; a mixed pair gives one parent's type, sometimes a plain baladi
  function crossBreed(a,b){ a=a||'baladi'; b=b||'baladi'; if(a===b) return a; var r=Math.random(); return r<0.45?a:(r<0.9?b:'baladi'); }
  function cross(m, f, sex){
    var t = function(v1,v2){ var v=(v1+v2)/2 + (Math.random()*16-8); return Math.max(20,Math.min(100,Math.round(v))); };
    return {
      c:(function(){ var fa=mutateAllele(rnd(m.c),['G','R','W']); if(sex==='F') return [fa,fa]; return [fa, mutateAllele(f.c[0],['G','R','W'])]; })(),
      p:[ mutateAllele(rnd(m.p),['B','C']), mutateAllele(rnd(f.p),['B','C']) ],
      br:crossBreed(m.br,f.br),
      size:t(m.size,f.size), vit:t(m.vit,f.vit), fert:t(m.fert,f.fert)
    };
  }
  function geneString(g){ return g.c.join('/')+'  '+g.p.join('/'); }
  return {breedOf:breedOf,phenoColor:phenoColor,phenoPattern:phenoPattern,colorName:colorName,patternName:patternName,randomGenes:randomGenes,cross:cross,geneString:geneString,rnd:rnd};
})();
