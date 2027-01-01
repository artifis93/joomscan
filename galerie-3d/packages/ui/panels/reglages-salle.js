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
$('stb').onclick=()=>{const c=CAMERA.lieu();S.start={x:c.x,z:c.z,ry:c.cap};buildStartMarker()};$('str').onclick=()=>{S.start=null;buildStartMarker()};
$('sfxb').onclick=()=>{const k=EXPO.tableaux.filter(x=>x.wall>=0)[Math.max(1,+$('sfx').value||1)-1];if(!k){notify('Aucun tableau ne porte ce numéro.');return}const q=SL().find(z=>slotMatch(z,k));if(!q){notify('Ce tableau n’est pas sur une croix : placez-le sur une croix puis réessayez.');return}S.off=(S.off||SL.ao)+q.n-1;S.ordAuto=true;buildWorks();syncPanel()};$('sfxr').onclick=()=>{S.off=0;S.ordAuto=true;buildWorks();syncPanel()};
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
$('shp').onchange=e=>poserPlan(MODULES.formeSalle(e.target.value));
$('rc').onclick=()=>{poserPlan(null)};
/* dessin à main levée redressé : murs horizontaux ou verticaux */
function ortho(p){const n=p.length,q=[p[0].slice()];for(let i=1;i<n;i++){const a=p[i-1],b=p[i];q.push(Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1])?[b[0],q[i-1][1]]:[q[i-1][0],b[1]])}
  const a=p[n-1],b=p[0];if(Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]))q[n-1][1]=q[0][1];else q[n-1][0]=q[0][0];
  const r=q.filter((c,i)=>{const pr=q[(i+n-1)%n],nx=q[(i+1)%n];return !((pr[0]===c[0]&&c[0]===nx[0])||(pr[1]===c[1]&&c[1]===nx[1]))&&(c[0]!==pr[0]||c[1]!==pr[1])});return r.length>=3?r:p}
