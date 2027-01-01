const HINT0=$('hint').textContent;

APRES.panneau.push(panneau);
function panneau(){const k=cur();$('ec').hidden=!(EDITION.mode==='edit'&&CHOIX.meuble);$('etb').hidden=!(EDITION.mode==='edit'&&CHOIX.meuble&&CHOIX.meuble.k==='t');$('ef').hidden=!(EDITION.mode==='edit'&&CHOIX.meuble&&CHOIX.meuble.k==='f');$('et').hidden=!(EDITION.mode==='edit'&&CHOIX.texte);$('eb').hidden=!(EDITION.mode==='edit'&&CHOIX.cube);$('ed').hidden=!(EDITION.mode==='edit'&&k);}
/* remplir(k) : appelé quand la fiche du tableau k est à montrer */
const surFiche=remplir=>APRES.panneau.push(()=>{const k=cur();if(k&&EDITION.mode==='edit')remplir(k)});

function del(){const k=cur();if(k)oterOeuvre(k)}
/* taille ou hauteur saisie : les voisins s'écartent une fois la valeur validée (pas à chaque chiffre tapé) */
const CT={e_w:'w',e_h:'h',e_f:'f',e_m:'m',e_y:'y',e_sc:'sc'};const finTaille=e=>{const r=EDITION.saisie,p=e&&CT[e.target.id];EDITION.changer({saisie:null});if(r&&EXPO.tableaux.includes(r.k)){if(p&&e.target.value==='')r.k[p]=r.av[p];/* champ laissé vide : l'ancienne valeur revient */ajusterTaille(r.k,r.av);buildWorks();syncPanel()}};
$('ed').addEventListener('input',e=>{const k=cur();if(!k||!CT[e.target.id]||EDITION.saisie?.k===k)return;finTaille();EDITION.changer({saisie:{k,av:taille(k)}})},true);
['change','focusout'].forEach(t=>$('ed').addEventListener(t,finTaille));
const retailler=(k,f)=>{const av=taille(k);f(k);return ajusterTaille(k,av)};
addEventListener('keydown',e=>{if(EDITION.mode==='edit'&&CHOIX.tableau&&(e.key==='Delete'||e.key==='Backspace')&&!inField(e)){e.preventDefault();del()}});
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
/* menu « Affichage » : couleur générale des cadres */
$('fcg').oninput=e=>{S.fc=e.target.value;EXPO.tableaux.forEach(w=>delete w.fc);buildWorks();syncPanel()};
APRES.reglages.push(()=>{$('fcg').value=S.fc});$('fcg').value=S.fc;
