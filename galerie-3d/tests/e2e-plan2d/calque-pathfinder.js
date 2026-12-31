// Usage : node e2e-plan2d/calque-pathfinder.js ../index.html
// Étape 0.5 : deux zones du plan 2D qu'aucun test ne couvrait.
// A. Calque image (un plan scanné posé sous le dessin) : chargement, opacité,
//    largeur, calibrage de l'échelle en 2 clics, œil (masquer), présence dans
//    le fichier enregistré, suppression.
// B. Pathfinder sur deux carrés de 2 m qui se chevauchent sur 1 m :
//    union (6 m²), intersection (2 m²), soustraction (2 m²), exclusion
//    (2 formes, 4 m²), refus d'un résultat troué, refus avec une seule forme,
//    et Annuler qui remet les deux carrés.
const {ok,ouvrir}=require('../outils');const path=require('path');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{echelle:1,console:'avert'});
let reponse='';p.on('dialog',d=>d.accept(reponse));// calibrage : « Distance réelle … ? »
await p.evaluate(()=>$('plb').click());await p.waitForFunction(()=>!$('plx').hidden,null,{timeout:15000});await p.waitForTimeout(1000);
// A. calque image
ok('sans calque : réglages du calque désactivés',await p.evaluate(()=>['lyo','lyw','lyc','lyd'].every(i=>$(i).disabled)));
await p.setInputFiles('#lyf',path.join(__dirname,'../damier.png'));
await p.waitForFunction(()=>S.layer&&S.layer.src&&PX.lyI,null,{timeout:15000}).catch(()=>{});
const L=()=>p.evaluate(()=>{const L=S.layer;return L&&{op:L.op,w:L.w,x:Math.round(L.x*100)/100,z:Math.round(L.z*100)/100,vis:L.vis,img:/^data:image/.test(L.src||''),actif:!$('lyo').disabled&&!$('lyd').disabled,dessine:!!PX.lyI}});
let l=await L();ok('calque chargé : image, opacité 45 %, visible, réglages actifs',l&&l.img&&l.op===.45&&l.vis===true&&l.actif&&l.dessine,l);
await p.evaluate(()=>{const x=$('lyo');x.value=80;x.dispatchEvent(new Event('input'))});l=await L();
ok('opacité réglée à 80 %',l.op===.8,l.op);
const regle=(id,v)=>p.evaluate(([i,v])=>{const x=$(i);x.value=v;x.dispatchEvent(new Event('change'))},[id,v]);
await regle('lyw','6');l=await L();ok('largeur réglée à 6 m',l.w===6,l.w);
await regle('lyw','0.1');l=await L();ok('largeur trop petite ramenée à 0,5 m',l.w===.5,l.w);
await regle('lyw','6');await regle('lyx','0');await regle('lyz','0');
// calibrage : 2 clics à 2 m l'un de l'autre, on répond 4 m → tout est agrandi 2 fois autour du 1er point
const ecran=(x,z)=>p.evaluate(([x,z])=>{const r=$('plxc').getBoundingClientRect();return [r.left+sx(x),r.top+sz(z)]},[x,z]);
await p.evaluate(()=>$('lyc').click());reponse='4';
const [x1,y1]=await ecran(-1,0),[x2,y2]=await ecran(1,0);
await p.mouse.click(x1,y1);await p.waitForTimeout(200);await p.mouse.click(x2,y2);await p.waitForTimeout(500);
l=await L();ok('calibrage 2 clics (2 m mesurés, 4 m réels) : calque agrandi 2 fois',Math.abs(l.w-12)<.05&&Math.abs(l.x-1)<.05&&Math.abs(l.z)<.05,l);
await p.evaluate(()=>document.querySelector('#pxlist [data-ey="im"]').click());l=await L();
ok('œil du calque : image masquée',l.vis===false,l.vis);
await p.evaluate(()=>document.querySelector('#pxlist [data-ey="im"]').click());
ok('calque gardé dans le fichier enregistré',await p.evaluate(()=>{const j=JSON.parse(projectText());return !!(j.S.layer&&/^data:image/.test(j.S.layer.src)&&j.S.layer.w===S.layer.w)}));
await p.evaluate(()=>$('lyd').click());
ok('« Supprimer le calque » : plus de calque, réglages désactivés',await p.evaluate(()=>!S.layer&&$('lyo').disabled&&$('lyd').disabled));
// B. Pathfinder
// pxCreate(type, x, z, largeur, profondeur) : x, z = coin de la forme. Un relâchement de souris simulé
// fait enregistrer l'état dans l'historique, comme après un tracé à la main.
const deux=async()=>{await p.evaluate(()=>{S.rects=S.rects.filter(q=>q.base);const a=pxCreate('rect',0,0,2,2),b=pxCreate('rect',1,0,2,2);pxApply();PX.ms=[a,b];PX.sel=b;pxFill();pxDraw();dispatchEvent(new PointerEvent('pointerup'))});await p.waitForTimeout(300);
  // l'étape doit être dans l'historique avant l'action suivante, même si la machine est chargée
  await p.waitForFunction(()=>JSON.parse(_PXH.L[_PXH.cur].s).p===pxState(),null,{timeout:20000})};
// les boutons du panneau Pathfinder, comme un clic de l'utilisateur
const pf=op=>p.evaluate(o=>document.querySelector('#plx [data-pf="'+o+'"]').click(),op);
const formes=()=>p.evaluate(()=>{const L=S.rects.filter(q=>!q.base);return {n:L.length,aire:Math.round(L.reduce((s,q)=>s+polyArea(shapePoly(q)),0)*1000)/1000,msg:$('pxht').textContent}});
await deux();let f=await formes();ok('deux carrés de 2 m (8 m² au total)',f.n===2&&f.aire===8,f);
const essai=async(op,nom,n,aire)=>{await deux();await pf(op);await p.waitForTimeout(300);const r=await formes();ok('Pathfinder '+nom+' : '+n+' forme(s), '+String(aire).replace('.',',')+' m²',r.n===n&&r.aire===aire,r);return r};
await essai('u','union',1,6);
await p.evaluate(()=>$('pxun').click());await p.waitForTimeout(300);f=await formes();
ok('Annuler après l’union : les deux carrés reviennent',f.n===2&&f.aire===8,f);
await essai('i','intersection',1,2);
await essai('d','soustraction',1,2);
await essai('x','exclusion',2,4);
await p.evaluate(()=>{S.rects=S.rects.filter(q=>q.base);const a=pxCreate('rect',0,0,4,4),b=pxCreate('rect',1.5,1.5,1,1);pxApply();PX.ms=[a,b];PX.sel=b});await pf('d');f=await formes();
ok('résultat troué (carré au milieu d’un autre) refusé, formes inchangées',f.n===2&&f.aire===17&&/trou fermé/.test(f.msg),f);
await p.evaluate(()=>{const a=S.rects.filter(q=>!q.base)[0];PX.ms=[a];PX.sel=a});await pf('u');f=await formes();
ok('une seule forme sélectionnée : message, rien ne change',f.n===2&&/au moins 2 formes/.test(f.msg),f);
ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();
