const HINT0=$('hint').textContent,cur=()=>works.find(k=>k.id===sel);
function place(k){const [px,py,pz]=pos(k.wall,k.a,k.y),n=nO(k.wall);const r=.01+creuxMur(k.wall,k.a,hx(k).w);k._r.position.set(px+n[0]*r,py,pz+n[1]*r);k._r.rotation.y=Math.atan2(-n[0],-n[1])}
function dragMove(){const p=scene.pick(scene.pointerX,scene.pointerY,m=>m.metadata&&m.metadata.wall!==undefined);if(!p.hit)return;
  const wi=p.pickedMesh.metadata.wall,pt=p.pickedPoint;const E=GE.E[wi];let a=(pt.x-E.m[0])*E.d[0]+(pt.z-E.m[1])*E.d[1],y=pt.y;moved++;
  if(T.snap){a=Math.round(a*10)/10;y=Math.round(y*10)/10;if(Math.abs(y-1.5)<.15)y=1.5}
  /* un tableau d'une pile emmène la pile entière */const w=works.includes(drag)?bloc(drag):null;if(w){a+=w.a-drag.a;y+=w.y-drag.y}
  const A=drag.slotc?{w:drag.w/200,h:0}:w?hx(w):{w:drag.w/200,h:(drag.h||0)/200},lim=Math.max(0,bordMur(wi,A.w));a=Math.max(-lim,Math.min(lim,a));y=bornerY(Math.max(.6,Math.min(h-.4,y)),A.h);
  if(drag.slotc){const c=drag.slotc;c.wall=wi;c.a=a;c.y=y;buildCrosses();return}const o=w||drag;if(w){const fa=freeA(w,wi,a,y,lim);if(fa===null)return;a=fa}if(w&&DX.w!==w)dxBind(w);if(DX.c&&DX.w===w){DX.c.wall=wi;DX.c.a=a;DX.c.y=y}o.wall=wi;o.a=a;o.y=y;(o.m instanceof Array?o.m:[o]).forEach(k=>{place(k);placeLbl(k)});if(drag.id===sel)buildSelGuides();if(T.rulers){$('rul').hidden=false;$('rul').textContent=`Mur ${wi+1} · position ${a.toFixed(2)} m · hauteur du centre ${Math.round(y*100)} cm`}if(drag.id===sel)$('e_y').value=Math.round(drag.y*100)}
function syncPanel(){panneau();etapes('panneau')}
function panneau(){const k=cur();$('ec').hidden=!(mode==='edit'&&selC);$('etb').hidden=!(mode==='edit'&&selC&&selC.k==='t');$('ef').hidden=!(mode==='edit'&&selC&&selC.k==='f');$('et').hidden=!(mode==='edit'&&selT);$('eb').hidden=!(mode==='edit'&&selB);$('ed').hidden=!(mode==='edit'&&k);if(!k||mode!=='edit')return;
  $('e_yr').value=k.year||'';$('e_vr').hidden=!k.video;$('e_md').value=k.medium||'';$('e_a').value=k.artist||'';$('e_s').value=k.desc||'';$('e_l').value=k.url||'';$('e_px').value=k.price??'';$('e_t').value=k.title;$('e_w').value=uv(k.w);$('e_h').value=uv(k.h);$('e_f').value=k.f;$('e_m').value=k.m;$('e_g').value=k.genre||'';$('e_tr').value=k.tr||0;$('e_sc').value=k.sc||1;$('e_np').checked=!!k.np;$('e_ch').value=k.fc||S.fc;$('e_mh').value=k.mc||'#f5f0e1';$('e_y').value=Math.round(k.y*100);$('e_c').value=k.fc||S.fc;$('e_mc').value=k.mc||'#f5f0e1';$('e_k').value=uv(k.t||((k.f>0||k.m>0)?2.5:2));$('e_ord').value=k.wall>=0?ON(k):'';$('e_ord').disabled=k.wall<0;$('e_oa').checked=S.ordAuto!==false}
function select(k){unSeulChoisi('sel');if(sel!==k.id){sel=k.id;buildWorks()}syncPanel()}
function oterOeuvre(k){works=works.filter(x=>x!==k);if(sel===k.id)sel=null;buildWorks();syncPanel()}
function del(){const k=cur();if(k)oterOeuvre(k)}
[['e_t','title'],['e_w','w'],['e_h','h'],['e_f','f'],['e_m','m'],['e_y','y'],['e_c','fc'],['e_mc','mc'],['e_k','t']].forEach(([id,key])=>$(id).oninput=e=>{const k=cur();if(!k)return;
  k[key]=(key==='title'||key==='fc'||key==='mc')?e.target.value:(+e.target.value||0)/(key==='y'?100:(key==='w'||key==='h'||key==='t')?UN():1);k.w=Math.max(5,k.w);k.h=Math.max(5,k.h);if(key==='t')k.t=Math.max(0,Math.min(100,k.t));/* 1 m au plus, quelle que soit l'unité affichée */buildWorks()});
$('e_k').onchange=()=>syncPanel();
[['e_a','artist'],['e_s','desc'],['e_l','url'],['e_yr','year'],['e_md','medium'],['e_px','price']].forEach(([id,k])=>$(id).oninput=e=>{const w=cur();if(w)w[k]=e.target.value});
/* taille ou hauteur saisie : les voisins s'écartent une fois la valeur validée (pas à chaque chiffre tapé) */
const CT={e_w:'w',e_h:'h',e_f:'f',e_m:'m',e_y:'y',e_sc:'sc'};let RT0=null;const finTaille=e=>{const r=RT0,p=e&&CT[e.target.id];RT0=null;if(r&&works.includes(r.k)){if(p&&e.target.value==='')r.k[p]=r.av[p];/* champ laissé vide : l'ancienne valeur revient */ajusterTaille(r.k,r.av);buildWorks();syncPanel()}};
$('ed').addEventListener('input',e=>{const k=cur();if(!k||!CT[e.target.id]||(RT0&&RT0.k===k))return;finTaille();RT0={k,av:taille(k)}},true);
['change','focusout'].forEach(t=>$('ed').addEventListener(t,finTaille));
const retailler=(k,f)=>{const av=taille(k);f(k);return ajusterTaille(k,av)};
/* Copier / coller les paramètres d'une œuvre (sauf titre, description et lien web) ; la largeur est copiée, la hauteur suit les proportions de l'image */
const CPK=['w','f','m','t','fc','mc','y','artist','year','medium','genre','tr','sc','np'];let CPB=null;
const pasteTo=k=>{if(!CPB)return;CPK.forEach(p=>{if(!(p in CPB))return;if(p==='w'){const r=k.h/k.w;k.w=CPB.w;k.h=Math.round(CPB.w*r)}else if(p!=='y'||!k.pile){if(CPB[p]===undefined)delete k[p];else k[p]=CPB[p]}})};
/* réglage d'aspect laissé par défaut : copié aussi (undefined), sinon le tableau d'arrivée gardait sa transparence, son échelle, son épaisseur ou sa couleur */
const CPD=['t','fc','mc','tr','sc','np'];
$('e_cp').onclick=()=>{const k=cur();if(!k)return;CPB={};CPK.forEach(p=>{if(k[p]!==undefined||CPD.includes(p))CPB[p]=k[p]});const mot=$('e_cp').lastChild/* le texte seul : l'icône reste */;mot.textContent='Paramètres copiés ✓';setTimeout(()=>mot.textContent='Copier les paramètres',1500)};
$('e_pp').onclick=()=>{const k=cur();if(!k||!CPB)return;retailler(k,pasteTo);buildWorks();syncPanel()};
$('e_pa').onclick=()=>{if(!CPB)return;const n=works.filter(k=>retailler(k,pasteTo)).length;if(n)notify('Pas assez de place sur les murs : '+(n>1?n+' tableaux gardent leurs dimensions.':'1 tableau garde ses dimensions.'));buildWorks();syncPanel()};
$('e_sb').onclick=()=>{const ta=$('e_s'),a=ta.selectionStart,b=ta.selectionEnd;if(a===b)return;ta.setRangeText('**'+ta.value.slice(a,b)+'**');ta.dispatchEvent(new Event('input'))};
$('e_d').onclick=del;
addEventListener('keydown',e=>{if(mode==='edit'&&sel&&(e.key==='Delete'||e.key==='Backspace')&&!inField(e)){e.preventDefault();del()}});
/* panneau Tableau : onglets, unités, valeurs 3D */
const UN=()=>+$('e_un').value||1,uv=(v)=>Math.round(v*UN()*100)/100;
$('e_un').onchange=()=>syncPanel();
document.querySelectorAll('#ed .chips button[data-f]').forEach(b=>b.onclick=()=>{const k=cur();if(!k)return;retailler(k,k=>{k.f=+b.dataset.f});buildWorks();syncPanel()});
[['e_c','e_ch','fc'],['e_mc','e_mh','mc']].forEach(([c,h,key])=>{$(h).oninput=e=>{const v=e.target.value.trim(),k=cur();if(k&&/^#[0-9a-fA-F]{6}$/.test(v)){k[key]=v;$(c).value=v;buildWorks()}};$(h).onchange=()=>{$(h).value=$(c).value};$(c).addEventListener('input',e=>{$(h).value=e.target.value})});
$('e_g').oninput=e=>{const w=cur();if(w)w.genre=e.target.value};
[['e_tr','tr'],['e_sc','sc']].forEach(([id,key])=>$(id).oninput=e=>{const k=cur();if(!k)return;k[key]=+e.target.value||0;buildWorks()});
$('e_np').onchange=e=>{const k=cur();if(!k)return;k.np=e.target.checked;buildWorks()};
/* v71 : choisir le numéro d'ordre d'un tableau (passe en ordre manuel) ; la case remet l'ordre automatique gauche → droite */
function changerOrdre(k,n){const H=works.filter(x=>x.wall>=0);n=Math.max(1,Math.min(H.length,Math.round(+n||1)));H.splice(H.indexOf(k),1);H.splice(n-1,0,k);works=H.concat(works.filter(x=>x.wall<0));S.ordAuto=false;buildWorks();syncPanel();try{ordAfter()}catch(_){signale('œuvres',_)}}
$('e_ord').onchange=e=>{const k=cur();if(k&&k.wall>=0)changerOrdre(k,e.target.value)};
$('e_oa').onchange=e=>{S.ordAuto=e.target.checked;buildWorks();syncPanel();try{ordAfter()}catch(_){signale('œuvres',_)}};
