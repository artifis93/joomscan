const HINT0=$('hint').textContent,cur=()=>EXPO.tableaux.find(k=>k.id===CHOIX.tableau);
function place(k){const [px,py,pz]=pos(k.wall,k.a,k.y),n=nO(k.wall);const r=.01+creuxMur(k.wall,k.a,hx(k).w);k._r.position.set(px+n[0]*r,py,pz+n[1]*r);k._r.rotation.y=Math.atan2(-n[0],-n[1])}
function dragMove(){const p=scene.pick(scene.pointerX,scene.pointerY,m=>m.metadata&&m.metadata.wall!==undefined);if(!p.hit)return;
  const wi=p.pickedMesh.metadata.wall,pt=p.pickedPoint;const E=SALLE.geo.E[wi];let a=(pt.x-E.m[0])*E.d[0]+(pt.z-E.m[1])*E.d[1],y=pt.y;EDITION.compterMouvement();
  if(T.snap){a=Math.round(a*10)/10;y=Math.round(y*10)/10;if(Math.abs(y-1.5)<.15)y=1.5}
  /* un tableau d'une pile emmène la pile entière */const w=EXPO.tableaux.includes(EDITION.auMur)?bloc(EDITION.auMur):null;if(w){a+=w.a-EDITION.auMur.a;y+=w.y-EDITION.auMur.y}
  const A=EDITION.auMur.slotc?{w:EDITION.auMur.w/200,h:0}:w?hx(w):{w:EDITION.auMur.w/200,h:(EDITION.auMur.h||0)/200},lim=Math.max(0,bordMur(wi,A.w));a=Math.max(-lim,Math.min(lim,a));y=bornerY(Math.max(.6,Math.min(SALLE.hauteur-.4,y)),A.h);
  if(EDITION.auMur.slotc){const c=EDITION.auMur.slotc;c.wall=wi;c.a=a;c.y=y;buildCrosses();return}const o=w||EDITION.auMur;if(w){const fa=freeA(w,wi,a,y,lim);if(fa===null)return;a=fa}if(w&&DX.w!==w)dxBind(w);if(DX.c&&DX.w===w){DX.c.wall=wi;DX.c.a=a;DX.c.y=y}o.wall=wi;o.a=a;o.y=y;(o.m instanceof Array?o.m:[o]).forEach(k=>{place(k);placeLbl(k)});if(EDITION.auMur.id===CHOIX.tableau)buildSelGuides();if(T.rulers){$('rul').hidden=false;$('rul').textContent=`Mur ${wi+1} · position ${a.toFixed(2)} m · hauteur du centre ${Math.round(y*100)} cm`}if(EDITION.auMur.id===CHOIX.tableau)$('e_y').value=Math.round(EDITION.auMur.y*100)}
function syncPanel(){panneau();etapes('panneau')}
function panneau(){const k=cur();$('ec').hidden=!(EDITION.mode==='edit'&&CHOIX.meuble);$('etb').hidden=!(EDITION.mode==='edit'&&CHOIX.meuble&&CHOIX.meuble.k==='t');$('ef').hidden=!(EDITION.mode==='edit'&&CHOIX.meuble&&CHOIX.meuble.k==='f');$('et').hidden=!(EDITION.mode==='edit'&&CHOIX.texte);$('eb').hidden=!(EDITION.mode==='edit'&&CHOIX.cube);$('ed').hidden=!(EDITION.mode==='edit'&&k);if(!k||EDITION.mode!=='edit')return;
  ficheSon(k);
  $('e_yr').value=k.year||'';$('e_vr').hidden=!k.video;$('e_md').value=k.medium||'';$('e_a').value=k.artist||'';$('e_s').value=k.desc||'';$('e_l').value=k.url||'';$('e_px').value=k.price??'';$('e_ten').value=k.titleEn||'';$('e_men').value=k.mediumEn||'';$('e_sen').value=k.descEn||'';$('e_t').value=k.title;$('e_w').value=uv(k.w);$('e_h').value=uv(k.h);$('e_f').value=k.f;$('e_m').value=k.m;$('e_g').value=k.genre||'';$('e_tr').value=k.tr||0;$('e_sc').value=k.sc||1;$('e_np').checked=!!k.np;$('e_ch').value=k.fc||S.fc;$('e_mh').value=k.mc||'#f5f0e1';$('e_y').value=Math.round(k.y*100);$('e_c').value=k.fc||S.fc;$('e_mc').value=k.mc||'#f5f0e1';$('e_k').value=uv(k.t||((k.f>0||k.m>0)?2.5:2));$('e_ord').value=k.wall>=0?ON(k):'';$('e_ord').disabled=k.wall<0;$('e_oa').checked=S.ordAuto!==false}
function select(k){unSeulChoisi('tableau');if(CHOIX.tableau!==k.id){CHOIX.choisir('tableau',k.id);buildWorks()}syncPanel()}
function oterOeuvre(k){EXPO.retirer(k);CHOIX.oublierSi('tableau',k.id);buildWorks();syncPanel()}
function del(){const k=cur();if(k)oterOeuvre(k)}
[['e_t','title'],['e_w','w'],['e_h','h'],['e_f','f'],['e_m','m'],['e_y','y'],['e_c','fc'],['e_mc','mc'],['e_k','t']].forEach(([id,key])=>$(id).oninput=e=>{const k=cur();if(!k)return;
  k[key]=(key==='title'||key==='fc'||key==='mc')?e.target.value:(+e.target.value||0)/(key==='y'?100:(key==='w'||key==='h'||key==='t')?UN():1);k.w=Math.max(5,k.w);k.h=Math.max(5,k.h);if(key==='t')k.t=Math.max(0,Math.min(100,k.t));/* 1 m au plus, quelle que soit l'unité affichée */buildWorks()});
$('e_k').onchange=()=>syncPanel();
[['e_a','artist'],['e_s','desc'],['e_l','url'],['e_yr','year'],['e_md','medium'],['e_px','price'],['e_ten','titleEn'],['e_men','mediumEn'],['e_sen','descEn']].forEach(([id,k])=>$(id).oninput=e=>{const w=cur();if(w)w[k]=e.target.value});
/* taille ou hauteur saisie : les voisins s'écartent une fois la valeur validée (pas à chaque chiffre tapé) */
const CT={e_w:'w',e_h:'h',e_f:'f',e_m:'m',e_y:'y',e_sc:'sc'};let RT0=null;const finTaille=e=>{const r=RT0,p=e&&CT[e.target.id];RT0=null;if(r&&EXPO.tableaux.includes(r.k)){if(p&&e.target.value==='')r.k[p]=r.av[p];/* champ laissé vide : l'ancienne valeur revient */ajusterTaille(r.k,r.av);buildWorks();syncPanel()}};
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
$('e_pa').onclick=()=>{if(!CPB)return;const n=EXPO.tableaux.filter(k=>retailler(k,pasteTo)).length;if(n)notify('Pas assez de place sur les murs : '+(n>1?n+' tableaux gardent leurs dimensions.':'1 tableau garde ses dimensions.'));buildWorks();syncPanel()};
$('e_sb').onclick=()=>{const ta=$('e_s'),a=ta.selectionStart,b=ta.selectionEnd;if(a===b)return;ta.setRangeText('**'+ta.value.slice(a,b)+'**');ta.dispatchEvent(new Event('input'))};
$('e_d').onclick=del;
addEventListener('keydown',e=>{if(EDITION.mode==='edit'&&CHOIX.tableau&&(e.key==='Delete'||e.key==='Backspace')&&!inField(e)){e.preventDefault();del()}});
/* panneau Tableau : onglets, unités, valeurs 3D */
const UN=()=>+$('e_un').value||1,uv=(v)=>Math.round(v*UN()*100)/100;
$('e_un').onchange=()=>syncPanel();
document.querySelectorAll('#ed .chips button[data-f]').forEach(b=>b.onclick=()=>{const k=cur();if(!k)return;retailler(k,k=>{k.f=+b.dataset.f});buildWorks();syncPanel()});
[['e_c','e_ch','fc'],['e_mc','e_mh','mc']].forEach(([c,h,key])=>{$(h).oninput=e=>{const v=e.target.value.trim(),k=cur();if(k&&/^#[0-9a-fA-F]{6}$/.test(v)){k[key]=v;$(c).value=v;buildWorks()}};$(h).onchange=()=>{$(h).value=$(c).value};$(c).addEventListener('input',e=>{$(h).value=e.target.value})});
$('e_g').oninput=e=>{const w=cur();if(w)w.genre=e.target.value};
[['e_tr','tr'],['e_sc','sc']].forEach(([id,key])=>$(id).oninput=e=>{const k=cur();if(!k)return;k[key]=+e.target.value||0;buildWorks()});
$('e_np').onchange=e=>{const k=cur();if(!k)return;k.np=e.target.checked;buildWorks()};
/* v71 : choisir le numéro d'ordre d'un tableau (passe en ordre manuel) ; la case remet l'ordre automatique gauche → droite */
function changerOrdre(k,n){const H=EXPO.tableaux.filter(x=>x.wall>=0);n=Math.max(1,Math.min(H.length,Math.round(+n||1)));H.splice(H.indexOf(k),1);H.splice(n-1,0,k);EXPO.remplacer({tableaux:H.concat(EXPO.tableaux.filter(x=>x.wall<0))});S.ordAuto=false;buildWorks();syncPanel();try{ordAfter()}catch(_){signale('œuvres',_)}}
/* Ordre changé dans la liste : les tableaux changent aussi de place, le n° 3 occupe la 3e place de la visite. Les places ne bougent pas ; si un tableau plus large n'y tient pas,
   ceux de son mur sont espacés également entre les mêmes bords, puis sur tout le mur, puis juste écartés. Rend un message si les tableaux n'ont pas pu bouger (seul le numéro change alors) */
function deplacerOeuvre(k,n){const auto=S.ordAuto!==false,U=()=>[...new Set(EXPO.tableaux.filter(x=>x.wall>=0).map(bloc))],avant=U(),P=avant.map(u=>({u,wall:u.wall,a:u.a,y:u.y||1.5}));changerOrdre(k,n);
  if(k.pile)return 'Ce tableau fait partie d’une pile : son numéro change, il reste dans la pile.';
  const voulu=EXPO.tableaux.map(x=>x.id).join('|'),bouges=U().map((u,i)=>[u,P[i]]).filter(([u,p])=>u!==p.u);if(!bouges.length)return '';
  const lim=u=>SALLE.geo.E[u.wall].circ?SALLE.geo.E[u.wall].len/2:bordMur(u.wall,hx(u).w,0),tient=u=>Math.abs(u.a)<=lim(u)+1e-6&&!hits(u,u.wall,u.a,u.y||1.5),croix=JSON.stringify(S.crosses||null);
  bouges.forEach(([u,p])=>{u.wall=p.wall;u.a=p.a;u.y=bornerY(p.y,hx(u).h)});
  for(const [u] of bouges){if(tient(u))continue;const w=u.wall,L=surMemeMur(null,w).sort((p,q)=>p[1]-q[1]),B=bordMur(w,0),som=L.reduce((t,[o])=>t+2*hx(o).w,0),
     /* bords de la rangée d'avant, puis le mur entier */bords=P.flatMap(p=>{const x=surSuite(w,p.wall,p.a),l=hx(p.u).w;return x===null?[]:[x-l,x+l]}),essais=[[Math.min(...bords),Math.max(...bords),0],[-B,B,1]],
     uneRangee=L.every(([o])=>Math.abs((o.y||1.5)-(u.y||1.5))<hx(o).h+hx(u).h);
    if(!uneRangee||!essais.some(([g,d,bout])=>{const v=(d-g-som)/(L.length-1+2*bout);if(!(v>=2*GAP)||!isFinite(v))return false;let x=g+(bout?v:0);const av=L.map(([o])=>[o,o.wall,o.a]);
        if(L.every(([o])=>{const l=hx(o).w,c=calerSuite(w,x+l);x+=2*l+v;if(!c)return false;o.wall=c.wall;o.a=Math.round(c.a*1000)/1000;return true})&&L.every(([o])=>tient(o))){
          /* le repère de chaque emplacement suit son tableau */L.forEach(([o],i)=>{const f=[o.wall,o.a];[,o.wall,o.a]=av[i];dxBind(o);[o.wall,o.a]=f;dxDrop()});return true}
        av.forEach(([o,wl,a])=>{o.wall=wl;o.a=a});return false})){
      const b=lim(u);if(b>=0)u.a=Math.max(-b,Math.min(b,u.a));const R=b<0?null:voisinsEcartes(u,u);if(R)R.forEach(([o,a,wl])=>{dxBind(o);o.wall=wl;o.a=a;dxDrop()})}}
  let msg='';if(!U().every(u=>tient(u)||!bouges.some(([b])=>b.wall===u.wall))){P.forEach(p=>{p.u.wall=p.wall;p.u.a=p.a;p.u.y=p.y});S.crosses=JSON.parse(croix);msg='Pas assez de place sur les murs pour échanger ces tableaux : seul le numéro change.'}
  if(auto&&!msg){S.ordAuto=true;autoOrder();if(EXPO.tableaux.map(x=>x.id).join('|')!==voulu){const V=voulu.split('|');EXPO.tableaux.sort((p,q)=>V.indexOf(p.id)-V.indexOf(q.id));S.ordAuto=false}}
  buildWorks();syncPanel();if(!$('plx').hidden){try{slotAdopt()}catch(e){signale('emplacements',e)}pxFill();pxDraw()}ordAfter();return msg}
$('e_ord').onchange=e=>{const k=cur();if(k&&k.wall>=0)changerOrdre(k,e.target.value)};
$('e_oa').onchange=e=>{S.ordAuto=e.target.checked;buildWorks();syncPanel();try{ordAfter()}catch(_){signale('œuvres',_)}};
