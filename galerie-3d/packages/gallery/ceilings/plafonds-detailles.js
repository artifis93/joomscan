/* Toits détaillés 5/5 : branchement sur les toits et espaces du catalogue */
TOIT=TOIT||{};
TOIT.detaille=()=>{if(roofN.some(m=>m._ct)){roofN.forEach(m=>{try{m.dispose(false,!!m._propre)}catch(e){signale('libération de mémoire',e)}});roofN=[]}
  const R=S.roof||{};if(!R.t||!/^cat/.test(R.t))return false;
  S.roof=Object.assign({},R,{t:'none'});try{toitDeBase()}catch(e){signale('toit',e)}S.roof=R;try{if($('rft'))$('rft').value=R.t}catch(e){signale('toit',e)}
  roofN.forEach(m=>{try{m.dispose(false,!!m._propre)}catch(e){signale('libération de mémoire',e)}});roofN=[];if(!GE)return true;
  const add=m=>{m.isPickable=false;m.receiveShadows=true;m._ct=1;roofN.push(m);return m};CTL={lt:R.lt==null?'rail':R.lt,lc:teinteToit(R.lc,'#fff0d6'),rc:R.rc};
  try{if(R.t==='cathall')ctHalle(R,add);else if(R.t==='catbeton'||R.t==='cattreillis')ctPoutres(R.t==='cattreillis'?'treillis':'beton',R,add);else ctPlafond(R.t==='catoct'?'oct':R.t==='catpuits'?'puits':'sky',add)}catch(e){signale('toit détaillé',e)}
  try{sunList()}catch(e){signale('ombres',e)}return true};
{const sel=$('rft');if(sel&&![...sel.options].some(o=>o.value==='cat')){[['cat','Plafond de galerie à puits de lumière (détaillé)'],['catoct','Plafond à lanterneau octogonal (détaillé)'],['catpuits','Verrière encaissée dans un puits de lumière (détaillé)'],['catbeton','Poutres béton et bois, gorge chaude (détaillé)'],['cattreillis','Charpente blanche à treillis (détaillé)'],['cathall','Halle à charpente métallique (détaillée)']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;sel.appendChild(o)})}}
ROOFPRE.cat={};ROOFPRE.catoct={};ROOFPRE.catpuits={};ROOFPRE.cathall={};ROOFPRE.catbeton={lt:'gorge',lc:'#ffdfae'};ROOFPRE.cattreillis={lt:'rail'};
/* application d'un espace du catalogue : toit, sol et banc assortis à l'image */
window.rzSpaceApply=function(s,ix){try{const FL=['polished','oak','polished','oak','oak','polished','polished','oak','tiles','oak','polished','oak','tiles','polished'];
  if(s.neutral){S.roof={t:'none'};buildRoof();return}
  const rc=(S.roof||{}).rc;/* la couleur des rails reste celle de l'exposition */S.roof={...(rc?{rc}:{}),t:s.beams?'cathall':s.roof==='lantern'?'catoct':'cat',bs:Math.max(4.5,s.beams||4.5),lt:'rail',lc:'#fff0d6'};buildRoof();
  const f=FL[ix%FL.length],ff=sf('f');if(!ff.img){ff.t=f;ff.c=f==='polished'?'#dadada':'#ffffff';ff.z=RZZ[f]||ff.z;applySurf('f')}
  const A=Math.abs(aireP(GE.pts));if(A>90&&!EXPO.meubles.some(c=>/^(bn|bm|bk)$/.test(c.k))){const C=rzCenter();if(rzFree(C.cx,C.cz,1.2)){EXPO.meubles.push({id:'c'+Date.now(),k:'bm',v:'blanc',L:1.9,x:C.cx,z:C.cz,ry:C.ry});noterPoses(EXPO.meubles.slice(-1));buildChairs()}}}catch(e){signale('espace',e)}};
