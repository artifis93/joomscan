// Usage : node enregistrement/projets-anciens.js ../index.html
// Fichiers de projet réellement enregistrés par d'anciennes versions (tests/projets-anciens/) : ils s'ouvrent, rien n'est perdu,
// et le fichier réenregistré se relit à l'identique. Un fichier de cette collection ne se modifie pas ; on en ajoute à chaque nouveau format.
const {ok,ouvrir}=require('../outils');const fs=require('fs'),path=require('path');
const DOS=path.join(__dirname,'../projets-anciens');
/* chaque valeur du fichier d'origine doit se retrouver après l'ouverture ; rend les chemins des valeurs perdues ou changées */
const perdu=(a,b,ou='')=>{if(a===null||typeof a!=='object')return Object.is(a,b)||typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<1e-9?[]:[ou+' : '+JSON.stringify(a).slice(0,50)+' → '+(JSON.stringify(b)||'absent').slice(0,50)];
  if(b===null||typeof b!=='object'||Array.isArray(a)&&a.length!==b.length)return[ou+' : liste ou groupe perdu'];return Object.keys(a).flatMap(k=>perdu(a[k],b[k],ou+'/'+k))};
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:900,height:600},console:'avert',dialogues:true});
const L=fs.readdirSync(DOS).filter(f=>f.endsWith('.json')).sort();ok('collection d’anciens projets présente',L.length>=5,L);
for(const f of L){const texte=fs.readFileSync(path.join(DOS,f),'utf8'),j=JSON.parse(texte),n0=errs.length;
  const r=await p.evaluate(async([t,f])=>{const oui=setInterval(()=>{const x=document.querySelector('.nmd .pri');if(x)x.click()},50),lu=await ouvrirFichier(new File([t],f));clearInterval(oui);await new Promise(z=>setTimeout(z,1500));
    const un=projectText();loadProject(JSON.parse(un));await new Promise(z=>setTimeout(z,800));return {lu,un,pareil:projectText()===un,meubles:scene.meshes.length,oeuvres:works.filter(k=>k._r).length}},[texte,f]);
  const a=structuredClone(j);delete a.v;/* seul changement voulu, du format 1 au format 2 : les tirants de la halle portent le nom tir */if(!(j.v>1)&&a.S.roof&&typeof a.S.roof.ti==='boolean'){a.S.roof.tir=a.S.roof.ti;delete a.S.roof.ti}
  const d=r.lu===true?perdu(a,JSON.parse(r.un)):['fichier refusé'];
  ok(f+' : ouvert sans rien perdre',!d.length,d.length?d.slice(0,8):undefined);
  ok(f+' : œuvres accrochées, réenregistré puis relu à l’identique',r.pareil&&r.oeuvres===j.works.length&&JSON.parse(r.un).v===2,[r.pareil,r.oeuvres,j.works.length]);
  ok(f+' : aucune erreur',errs.length===n0,errs.slice(n0))}
await b.close()})();
