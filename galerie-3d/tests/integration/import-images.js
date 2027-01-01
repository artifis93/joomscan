// Usage : node integration/import-images.js ../index.html
// Correction 2 : un fichier que le navigateur n'arrive pas à lire (disque débranché,
// fichier déplacé, photo pas encore téléchargée) ne doit pas bloquer l'import :
// les autres images sont accrochées et un message nomme le fichier en cause.
// Même contrôle pour les autres imports d’images.
const {ok,ouvrir,attendre}=require('../outils');const path=require('path');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},console:'avert',
  init:()=>{/* lecture en échec pour tout fichier dont le nom contient « casse » */const L=FileReader.prototype.readAsDataURL;FileReader.prototype.readAsDataURL=function(f){if(/casse/.test(f.name)){setTimeout(()=>{if(this.onerror)this.onerror(new Event('error'))},20);return}return L.call(this,f)}}});
await p.evaluate(()=>{window.MSG=[];new MutationObserver(()=>{const t=(document.getElementById('g3dnote')||{}).textContent;if(t&&t!==MSG.der)MSG.push(MSG.der=t)}).observe(document.body,{childList:true,subtree:true,characterData:true})});
const jpg=require('fs').readFileSync(path.join(__dirname,'../oeuvre1.jpg')),F=(name,buffer=jpg,mimeType='image/jpeg')=>({name,mimeType,buffer});
const msg=async()=>p.evaluate(()=>{const m=MSG.splice(0);MSG.der='';const n=document.getElementById('g3dnote');if(n)n.remove();return m});
await p.setInputFiles('#f',[F('a.jpg'),F('casse.jpg'),F('b.jpg'),F('texte.jpg',Buffer.from('pas une image'))]);
ok('import de 4 fichiers dont 2 illisibles : les 2 bons arrivent',await attendre(p,()=>works.length===2&&scene.meshes.filter(m=>m.name==='c0'||m.name==='c1').length===2,null,40000),await p.evaluate(()=>works.map(k=>k.title)));
const m=await msg();ok('le message final nomme tous les fichiers en cause',/^2 fichiers sur 4 .*casse\.jpg, texte\.jpg/.test(m.at(-1)||''),m);
await p.setInputFiles('#f',F('casse2.jpg'));await attendre(p,()=>MSG.length>0);const m1=await msg();ok('un seul fichier en cause : la raison est donnée',m1.length===1&&/casse2\.jpg.*pas pu être lu/.test(m1[0]),m1);
for(const [id,nom] of [['sff','texture de mur'],['pbf','texture de plinthe'],['et_if','affiche'],['rtf','texture de toit']]){
  const av=await p.evaluate(()=>projectText());await p.setInputFiles('#'+id,F('casse.jpg'));await attendre(p,()=>MSG.length>0);const g=await msg();
  ok(nom+' : fichier illisible → message, rien ne change',g.length===1&&/casse\.jpg/.test(g[0])&&av===await p.evaluate(()=>projectText()),g)}
await p.setInputFiles('#sff',F('mur.jpg'));ok('texture de mur : une bonne image est appliquée',await attendre(p,()=>/^data:image/.test((sf(EDITION.surface)||{}).img||'')));
await p.setInputFiles('#pbf',F('plinthe.jpg'));ok('texture de plinthe : une bonne image est appliquée',await attendre(p,()=>S.pb&&/^data:image/.test(S.pb.img||'')));
await p.setInputFiles('#et_if',F('affiche.jpg'));ok('affiche : une bonne image est posée',await attendre(p,()=>texts.some(t=>t.kind==='poster'&&t.img)));
const m2=await msg();ok('aucun message pour les bonnes images',!m2.length,m2);
/* image très haute : 180 m avant ; panorama très allongé : 0 cm */const im=await p.evaluate(()=>[[20,6000],[600,3600],[6000,20],[600,800]].map(([w,H])=>{const t=tailleDepart(w,H);return [t.w,t.h,1.5+t.h/200<=h&&1.5-t.h/200>=0]}));
ok('image très haute ou très allongée : le tableau tient sur le mur et reste visible',im.every(x=>x[0]>=1&&x[1]>=1&&x[2])&&im[3][0]===60&&im[3][1]===80&&Math.abs(im[1][1]/im[1][0]-6)<.05,im);
ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();
