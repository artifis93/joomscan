const sk=()=>{const k=$('sfs').value;return k==='f'||k==='d'?k:+k};
const ks=()=>{const k=sk();return typeof k==='number'&&$('sfall').checked?SALLE.geo.E.map((_,i)=>i):[k]};
$('sfs').onchange=()=>{loadSurf();faceSurface($('sfs').value);buildWallLabels()};
/* Clic sur un mur en édition : il devient la surface active (nom affiché, prêt pour une couleur ou une texture) */
function selWall(i){const el=$('sfs');if(![...el.options].some(o=>o.value===String(i)))return;el.value=String(i);$('sfall').checked=false;loadSurf();buildWallLabels()}
APRES.mur.push(selWall);
$('wnm').oninput=e=>{const k=$('sfs').value;if(k==='f'||k==='d')return;S.wn=S.wn||{};S.wn[+k]=e.target.value;$('sfs').selectedOptions[0].textContent=wallName(+k);buildWallLabels()};
$('sfc').oninput=e=>ks().forEach(k=>{sf(k).c=e.target.value;applySurf(k)});
$('sft').onchange=e=>ks().forEach(k=>{const q=sf(k);q.t=e.target.value;q.img=null;q.c=({plaster:'#e2e2e2',murblanc:'#e2e2e2',whitewall:'#e2e2e2',concrete:'#e4e4e4',none:'#e2e2e2'})[q.t]||'#ffffff';$('sfc').value=q.c;applySurf(k)});
$('sfz').onchange=e=>ks().forEach(k=>{sf(k).z=Math.max(0,+e.target.value||0);applySurf(k)});
$('sfi').onclick=()=>$('sff').click();
/* v77 : couleur de la tranche des murs (dessus des murs et chants de l'ouverture) ; sans réglage, la tranche garde l'aspect du mur */
/* v79 : une couleur de tranche par mur (S.weW[n° de mur]) ; une cloison ou un volume posé dans la salle forme un tout ; « Sol » ou « Ouverture » choisis = couleur par défaut de tous les murs */
let weT=0;const weRe=()=>{clearTimeout(weT);weT=setTimeout(()=>{buildRoom();buildWorks()},120)};
const weSet=c=>{const k=$('sfs').value;if(k==='f'||k==='d'){if(c)S.we=c;else delete S.we}else ks().forEach(i=>{const e=SALLE.geo.E[i];if(!e)return;const L=e.ol?[i]:[...Array(e.c).keys()].map(j=>e.o+j);S.weW=S.weW||{};L.forEach(j=>{if(c)S.weW[j]=c;else delete S.weW[j]})});weRe()};
$('wec').oninput=e=>weSet(e.target.value);
$('wer').onclick=()=>{weSet(null);setTimeout(loadSurf,200)};
$('sff').onchange=async e=>{const f=e.target.files[0];e.target.value='';const l=f&&await lireImg(f);if(!l)return;const u=l.u;
  ks().forEach(k=>{const q=sf(k);q.img=u;q.z=0;q.c='#ffffff';$('sfc').value=q.c;$('sfz').value=0;$('sft').value='';applySurf(k)})};
[['dw','w'],['dwe','e'],['dwa','a']].forEach(([id,k])=>$(id).onchange=e=>{let v=+e.target.value||0;if(k==='e')v=Math.max(1,Math.min(PL().length,Math.round(v)))-1;if(k==='w')v=Math.max(1,v);const av=aretes().E;S.door[k]=v;
  /* largeur et décalage tapés : ce qui tient vraiment dans le mur (avant : 99999 accepté et affiché) */
  if(k!=='e'){const p=PL(),i=Math.min(S.door.e,p.length-1),q=p[(i+1)%p.length],L=Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),lar=()=>Math.min(S.door.w||3.5,L-.6);if(k==='w')S.door.w=Math.max(1,rd2(lar()));const lim=Math.max(0,L/2-lar()/2-.2);S.door.a=rd2(Math.max(-lim,Math.min(lim,S.door.a||0)))}
  suivreMurs(av,aretes().E);rebuildAll()});
$('fcg').oninput=e=>{S.fc=e.target.value;EXPO.tableaux.forEach(w=>delete w.fc);buildWorks();syncPanel()};
$('ccw').oninput=e=>{S.chW=e.target.value;chW.albedoColor=col(S.chW);faTint()};
$('ccm').oninput=e=>{S.chM=e.target.value;chM.albedoColor=col(S.chM)};
$('svb').onclick=()=>$('svf').click();
$('svf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let pts=null;try{pts=svgPlan(await f.text())}catch(_){signale('salle',_)}
  if(!pts){notify('Aucune forme fermée trouvée dans ce SVG.');return}
  const oc=p=>$('ortho').checked?ortho(p):p,q2=oc(pts.outer);S.plan=q2;if($('solid').checked){const sl=pts.solids.map(oc),{x0,x1,z0,z1}=bboxOf(sl.flat()),mg=.06*Math.max(x1-x0,z1-z0),sp=x1-x0||1;
    S.plan=[[x0-mg,z0-mg],[x1+mg,z0-mg],[x1+mg,z1+mg],[x0-mg,z1+mg]];S.holes=sl;S.solid=true;S.rm=false;S.planW=(+$('pw').value||12)*(sp+2*mg)/sp}
  else{S.plan=q2;S.holes=pts.holes.map(oc);S.solid=false;S.rm=false;S.planW=+$('pw').value||12}EXPO.tableaux.forEach(w=>w.wall=-1);CHOIX.oublier('texte');planChanged()};
$('pbc').oninput=e=>{S.pb=S.pb||{c:'#d2d2d2',t:'none'};S.pb.c=e.target.value;applyPlinth()};
$('pbt').onchange=e=>{if(e.target.value===''){/* « Image perso » : comme pour les murs, on choisit l'image ; si l'on renonce, rien ne change */e.target.value=S.pb&&!S.pb.img?S.pb.t||'none':S.pb?'':'none';$('pbf').click();return}
  S.pb=S.pb||{c:'#d2d2d2',t:'none'};S.pb.t=e.target.value;S.pb.img=null;if(S.pb.t!=='none'){S.pb.c='#ffffff';$('pbc').value='#ffffff'}applyPlinth()};
$('pbi').onclick=()=>$('pbf').click();
$('pbf').onchange=async e=>{const f=e.target.files[0];e.target.value='';const l=f&&await lireImg(f);if(!l)return;S.pb=S.pb||{c:'#ffffff',t:''};S.pb.img=l.u;S.pb.t='';S.pb.c='#ffffff';$('pbc').value='#ffffff';$('pbt').value='';applyPlinth()};
$('stb').onclick=()=>{S.start={x:cam.position.x,z:cam.position.z,ry:cam.rotation.y};buildStartMarker()};$('str').onclick=()=>{S.start=null;buildStartMarker()};
$('sfxb').onclick=()=>{const k=EXPO.tableaux.filter(x=>x.wall>=0)[Math.max(1,+$('sfx').value||1)-1];if(!k){notify('Aucun tableau ne porte ce numéro.');return}const q=SL().find(z=>slotMatch(z,k));if(!q){notify('Ce tableau n’est pas sur une croix : placez-le sur une croix puis réessayez.');return}S.off=(S.off||SL.ao)+q.n-1;S.ordAuto=true;buildWorks();syncPanel()};$('sfxr').onclick=()=>{S.off=0;S.ordAuto=true;buildWorks();syncPanel()};
$('pbr').onclick=()=>{S.pb=null;$('pbc').value='#d2d2d2';$('pbt').value='none';applyPlinth();if(SKH()!==.1){delete S.pbh;$('pbh').value=10;rebuildAll()}};
$('pbh').addEventListener('change',e=>{const v=parseFloat(String(e.target.value).replace(',','.'));if(!(v>=0&&v<=30)){e.target.value=Math.round(SKH()*100);if(typeof notify==='function')notify('Hauteur des plinthes : entre 0 (sans plinthe) et 30 cm.');return}S.pbh=Math.round(v)/100;try{rebuildAll()}catch(err){signale('salle',err)}});
/* Champs chiffrés sans contrôle propre : la limite annoncée (min, max) est appliquée avant les réglages (avant : « 1200 » tapé en cm dans la largeur du plan donnait une salle de 1,2 km).
   Les autres champs ont déjà leur règle (valeur refusée, arrondie, angle qui reboucle…) : ne pas les ajouter ici.
   En cours de frappe seul le maximum compte : « 0 » doit pouvoir précéder « ,5 ».
   Un champ quitté vide reprend la valeur qu'il avait (avant : 1 cm, 5 cm ou 0 selon le champ). */
const BORNES=['pw','rfr','rfb','rby','rbw','rrg','rep','e_tr','e_sc','e_f','e_m','e_k','pxx','pxz','pxw','pxd','et_s','et_w','et_hh','et_y','eb_w','eb_h','eb_d','eb_x','eb_z','eb_r',
  'tb_w','tb_d','tb_h','rzl','rzh','bkd','bkh','bke','m3h','dw','dwa','sfz','hlbs','hlnp','hlcl','hlhr','sup_g'],AVANT={};
const borner=e=>{const i=e.target;if(!i||!BORNES.includes(i.id))return;if(e.type==='beforeinput'){/* juste avant la première frappe */AVANT[i.id]=AVANT[i.id]||i.value;return}
  const av=AVANT[i.id];if(e.type==='change')delete AVANT[i.id];
  const refaire=v=>{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))};
  if(i.value===''){if(e.type==='change'&&av)refaire(av);return}
  if(i.max!==''&&+i.value>+i.max)i.value=i.max;else if(e.type==='change'&&i.min!==''&&+i.value<+i.min)refaire(i.min)};
['beforeinput','input','change'].forEach(t=>addEventListener(t,borner,true));
/* salle de départ (aucun plan enregistré) : son rectangle devient le plan, sinon la largeur tapée resterait sans effet */
/* les formes du plan 2D suivent aussitôt (avant : avec des murs pleins, rouvrir le plan 2D rendait l'ancienne largeur) */
$('pw').onchange=e=>{if(!S.plan)S.plan=PL();const v=+e.target.value||12,k=v/(S.planW||12);S.planW=v;if(S.rects&&S.rects.length)echelleFormes(k);planChanged()};
$('shp').onchange=e=>{const v=e.target.value,arc=(n,a0,a1)=>[...Array(n+1).keys()].map(i=>{const a=a0+(a1-a0)*i/n;return [Math.cos(a)*6,Math.sin(a)*6]});
  const P={rect:null,sq:[[-4,-4],[4,-4],[4,4],[-4,4]],round:arc(36,0,2*Math.PI).slice(0,36),half:arc(18,0,Math.PI),
   pil:[[-6,-4],[-3.4,-4],[-3.4,-3.4],[-2.6,-3.4],[-2.6,-4],[2.6,-4],[2.6,-3.4],[3.4,-3.4],[3.4,-4],[6,-4],[6,4],[3.4,4],[3.4,3.4],[2.6,3.4],[2.6,4],[-2.6,4],[-2.6,3.4],[-3.4,3.4],[-3.4,4],[-6,4]]};
  poserPlan(P[v])};
$('rc').onclick=()=>{poserPlan(null)};
/* dessin à main levée redressé : murs horizontaux ou verticaux */
function ortho(p){const n=p.length,q=[p[0].slice()];for(let i=1;i<n;i++){const a=p[i-1],b=p[i];q.push(Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1])?[b[0],q[i-1][1]]:[q[i-1][0],b[1]])}
  const a=p[n-1],b=p[0];if(Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]))q[n-1][1]=q[0][1];else q[n-1][0]=q[0][0];
  const r=q.filter((c,i)=>{const pr=q[(i+n-1)%n],nx=q[(i+1)%n];return !((pr[0]===c[0]&&c[0]===nx[0])||(pr[1]===c[1]&&c[1]===nx[1]))&&(c[0]!==pr[0]||c[1]!==pr[1])});return r.length>=3?r:p}
