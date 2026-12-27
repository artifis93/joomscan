// Usage : node ecran/vitrine.js ../index.html
// Vitrine (27/12) : forme 3D importée comme sur le socle, verre ajusté à la forme, socle cube ou cylindre.
// 1. Vitrine sans forme importée : identique à l'origine (socle 60 cm, verre 58 × 55 cm, nœud bronze).
// 2. Import d'un OBJ (tétraèdre de 1 m) : forme posée sur le socle, dans le verre, verre à 6 cm des côtés et 8 cm au-dessus.
// 3. Hauteur et matière de la forme, socle cylindrique (verre rond qui contient la forme), retour à la sculpture d'origine,
//    encombrement dans le plan, et réouverture de l'exposition.
const {ok,attendre,ouvrir}=require('../outils');
const V=[[0,0,0],[1,0,0],[0,1,0],[0,0,1]],F=[[0,2,1],[0,1,3],[0,3,2],[1,2,3]];
const obj=V.map(v=>'v '+v.join(' ')).join('\n')+'\n'+F.map(f=>'f '+f.map(i=>i+1).join(' ')).join('\n')+'\n';
const r2=x=>Math.round(x*1000)/1000;
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{echelle:1,console:'avert'});
/* mesures dans la page : socle, verre, forme (boîtes englobantes), nœud bronze */
const etat=()=>p.evaluate(()=>{const c=selC,r=c._n,bb=m=>{m.computeWorldMatrix(true);const q=m.getBoundingInfo().boundingBox;return {x0:q.minimumWorld.x,x1:q.maximumWorld.x,y0:q.minimumWorld.y,y1:q.maximumWorld.y,z0:q.minimumWorld.z,z1:q.maximumWorld.z}};
  const ms=r.getChildMeshes().filter(m=>m.name==='m3');let f=null;ms.forEach(m=>{const q=bb(m);f=f?{x0:Math.min(f.x0,q.x0),x1:Math.max(f.x1,q.x1),y0:Math.min(f.y0,q.y0),y1:Math.max(f.y1,q.y1),z0:Math.min(f.z0,q.z0),z1:Math.max(f.z1,q.z1)}:q});
  const [so,ve]=r._vtc||[],S=so&&bb(so),G=ve&&bb(ve),cx=r.position.x,cz=r.position.z;
  return {v:c.v,vc:c.vc,pf:c.pf||'cube',mm:c.mm,mx:c.mx,S:S&&{w:S.x1-S.x0,d:S.z1-S.z0,h:S.y1-S.y0,cyl:so.name==='rzb'&&so.getTotalVertices()>100},G:G&&{w:G.x1-G.x0,d:G.z1-G.z0,h:G.y1-G.y0,y0:G.y0,cyl:ve.getTotalVertices()>100,alpha:ve.material.alpha},
    F:f&&{w:f.x1-f.x0,d:f.z1-f.z0,h:f.y1-f.y0,y0:f.y0,coins:Math.max(...[[f.x0,f.z0],[f.x1,f.z0],[f.x0,f.z1],[f.x1,f.z1]].map(([x,z])=>Math.hypot(x-cx,z-cz)))},
    dedans:!!(f&&G&&f.x0>=G.x0&&f.x1<=G.x1&&f.z0>=G.z0&&f.z1<=G.z1&&f.y0>=G.y0-.01&&f.y1<=G.y1),noeud:r.getChildMeshes().some(m=>m.name==='rzs'),n3:ms.length,
    D:RZD(c),met:ms[0]&&ms[0].material&&ms[0].material.metallic,
    champs:{imp:!$('m3bl').hidden,contenu:!$('vtcl').hidden,forme:!$('plfl').hidden,haut:!$('rzhl').hidden,reglages:!$('m3ml').hidden&&!$('m3hl').hidden,importDispo:!$('vtc').options[1].disabled,vtc:$('vtc').value}}});
const regle=(id,v)=>p.evaluate(([i,v])=>{const x=$(i);x.value=v;x.dispatchEvent(new Event('change'))},[id,v]);
const pose=()=>p.waitForFunction(()=>selC&&selC._n&&selC._n.getChildMeshes().some(m=>m.name==='m3')&&selC._vt,null,{timeout:20000}).then(()=>true,()=>false);
// 1. vitrine d'origine
await p.evaluate(()=>{const c={id:'c'+Date.now(),k:'vt',x:0,z:1,ry:0,v:'blanc'};chairs.push(c);buildChairs();selChair(c)});
await attendre(p,()=>!$('m3bl').hidden&&!$('vtcl').hidden);
let e=await etat();
ok('vitrine d’origine : socle 60 cm, verre 58 × 55 cm, nœud bronze',Math.abs(e.S.w-.6)<.005&&Math.abs(e.S.h-1)<.005&&Math.abs(e.G.w-.58)<.005&&Math.abs(e.G.d-.58)<.005&&Math.abs(e.G.h-.55)<.005&&e.noeud&&!e.S.cyl&&!e.G.cyl,e);
ok('vitrine choisie : « Importer une forme 3D… », Contenu, Forme et Hauteur du socle affichés',e.champs.imp&&e.champs.contenu&&e.champs.forme&&e.champs.haut&&!e.champs.reglages,e.champs);
ok('sans fichier, « Forme 3D importée » ne peut pas être choisi',!e.champs.importDispo&&e.champs.vtc==='noeud',e.champs);
ok('encombrement d’origine dans le plan : 0,6 × 0,6 × 1,6 m',JSON.stringify(e.D)==='[0.6,0.6,1.6]',e.D);
// 2. import
await p.setInputFiles('#m3f',{name:'tetra.obj',mimeType:'text/plain',buffer:Buffer.from(obj)});
ok('OBJ importé : forme posée dans la vitrine',await pose());e=await etat();
ok('vitrine : contenu « Forme 3D importée », couleur du socle gardée',e.vc==='import'&&e.v==='blanc'&&e.mx==='obj'&&!e.noeud&&e.champs.vtc==='import'&&e.champs.reglages,e);
ok('hauteur par défaut de la forme : 0,4 m',Math.abs(e.F.h-.4)<.01,e.F);
ok('forme posée sur le socle, dans le verre',e.dedans&&Math.abs(e.F.y0-1)<.01,{F:e.F,G:e.G});
ok('verre ajusté : 6 cm de chaque côté, 8 cm au-dessus',Math.abs(e.G.w-(e.F.w+.12))<.01&&Math.abs(e.G.d-(e.F.d+.12))<.01&&Math.abs(e.G.h-(e.F.h+.08))<.01,{F:e.F,G:e.G});
ok('petite forme : socle de 60 cm gardé',Math.abs(e.S.w-.6)<.005,e.S);
// 3. hauteur, matière
await regle('m3h','1');await p.waitForFunction(()=>selC._vt&&selC._vt[2]>1.9,null,{timeout:20000}).catch(()=>{});await pose();e=await etat();
ok('forme de 1 m : verre de 1,08 m de haut, socle élargi sous le verre',Math.abs(e.F.h-1)<.01&&Math.abs(e.G.h-1.08)<.01&&e.S.w>=e.G.w+.019&&e.dedans,{F:e.F,G:e.G,S:e.S});
ok('encombrement dans le plan : celui du socle élargi',Math.abs(e.D[0]-e.S.w)<.01&&Math.abs(e.D[1]-e.S.d)<.01&&Math.abs(e.D[2]-(1.005+e.G.h))<.01,e.D);
await regle('m3m','bronze');await pose();e=await etat();
ok('matière « Bronze patiné » appliquée à la forme',e.mm==='bronze'&&e.met===1,e);
// socle cylindrique
await regle('plf','cyl');await p.waitForFunction(()=>selC.pf==='cyl'&&selC._vt,null,{timeout:20000}).catch(()=>{});await pose();e=await etat();
ok('socle cylindrique : socle et verre ronds',e.pf==='cyl'&&e.S.cyl&&e.G.cyl&&Math.abs(e.G.w-e.G.d)<.01,{S:e.S,G:e.G});
ok('verre rond : il contient toute l’empreinte de la forme',e.F.coins<=e.G.w/2&&Math.abs(e.G.w-(Math.hypot(e.F.w,e.F.d)+.12))<.01&&e.S.w>=e.G.w+.019,{F:e.F,G:e.G,S:e.S});
// retour à la sculpture d'origine, puis à la forme
await regle('vtc','noeud');await attendre(p,()=>selC._n&&selC._n.getChildMeshes().some(m=>m.name==='rzs'));e=await etat();
ok('« Sculpture bronze » : nœud de retour, verre rond d’origine, fichier gardé',e.noeud&&e.n3===0&&Math.abs(e.G.w-.58)<.005&&Math.abs(e.G.h-.55)<.005&&e.G.cyl&&e.champs.importDispo&&JSON.stringify(e.D)==='[0.6,0.6,1.6]',e);
await regle('vtc','import');ok('« Forme 3D importée » : la forme revient',await pose());
// réouverture
const txt=await p.evaluate(()=>projectText());
ok('encombrement calculé non enregistré dans le fichier',!/"_vt"/.test(txt));
await p.evaluate(()=>{const id=selC.id;loadProject(JSON.parse(projectText()));selChair(chairs.find(c=>c.id===id))});
ok('après réouverture : forme, matière, socle cylindrique et verre ajusté retrouvés',await pose()&&(e=await etat(),e.vc==='import'&&e.mm==='bronze'&&e.pf==='cyl'&&e.G.cyl&&Math.abs(e.F.h-1)<.01&&e.dedans),e);
ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();
