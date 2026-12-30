// Vérifie chaque nom Babylon employé par la galerie contre deux versions du moteur.
// Usage : node verifier-api.js <dossier du paquet babylonjs actuel> <dossier du paquet babylonjs cible>
// Ne modifie rien. Limites : lecture du texte des sources (un accès construit par calcul n'est pas vu),
// et les propriétés posées sur un objet créé (mat.alpha=…) ne sont contrôlées que par les tests.
const fs=require('fs'),path=require('path');
const [A,B]=process.argv.slice(2);if(!B){console.error('usage : node verifier-api.js <actuel> <cible>');process.exit(2)}
const SRC=path.join(__dirname,'..','..','src');
const fichiers=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='moteur'?[]:fichiers(path.join(d,e.name))):/\.(js|html)$/.test(e.name)?[path.join(d,e.name)]:[]);
const noms=new Map(),internes=new Map();
for(const f of fichiers(SRC)){const s=fs.readFileSync(f,'utf8'),r=path.relative(SRC,f);
  for(const m of s.matchAll(/BABYLON\.([A-Za-z_]\w*)(?:\.([A-Za-z_]\w*))?/g)){const k=m[1]+(m[2]?'.'+m[2]:'');(noms.get(k)||noms.set(k,new Set()).get(k)).add(r)}
  // accès internes du moteur (préfixe « _ ») sur les objets du moteur, de la scène et des textures
  for(const m of s.matchAll(/\b(?:eng|engine|scene|it|tex|t|BABYLON\.EngineStore)\??\.(_[A-Za-z]\w*)/g)){(internes.get(m[1])||internes.set(m[1],new Set()).get(m[1])).add(r)}}
const charger=d=>({B:require(path.resolve(d,'babylon.js')),js:fs.readFileSync(path.join(d,'babylon.js'),'utf8'),dts:fs.readFileSync(path.join(d,'babylon.d.ts'),'utf8'),v:JSON.parse(fs.readFileSync(path.join(d,'package.json'))).version});
const a=charger(A),b=charger(B);
const existe=(X,k)=>{const [c,m]=k.split('.');const o=X.B[c];return o!==undefined&&(!m||m in o||(o.prototype&&m in o.prototype))};
// « @deprecated » placé juste avant la déclaration du membre, dans la classe voulue
const obsolete=(X,k)=>{const [c,m]=k.split('.');const i=X.dts.search(new RegExp('\\n\\s*(export )?(abstract )?(class|enum|namespace) '+c+'\\b'));if(i<0)return'';const fin=X.dts.indexOf('\n    export ',i+20),bloc=X.dts.slice(i,fin<0?undefined:fin);
  const avant=m?bloc.match(new RegExp('/\\*\\*((?:(?!\\*/)[\\s\\S])*)\\*/\\s*(?:static |public |readonly )*'+m+'\\b')):X.dts.slice(Math.max(0,i-800),i).match(/\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*(declare )?$/);
  const t=avant&&avant[1].match(/@deprecated([^@]*)/);return t?t[1].replace(/\s*\*\s*/g,' ').trim()||'oui':''};
console.log(`Versions comparées : ${a.v} → ${b.v}\n`);
const L=[...noms.keys()].sort();
const absents=L.filter(k=>existe(a,k)&&!existe(b,k)),inconnus=L.filter(k=>!existe(a,k)),vieux=L.map(k=>[k,obsolete(b,k)]).filter(x=>x[1]);
console.log(`Noms BABYLON employés : ${L.length}`);
console.log(`Présents en ${a.v}, absents en ${b.v} : ${absents.length}`);absents.forEach(k=>console.log('  '+k+'  ('+[...noms.get(k)].join(', ')+')'));
console.log(`Introuvables aussi en ${a.v} (créés plus tard ou fournis par un autre fichier) : ${inconnus.length}`);inconnus.forEach(k=>console.log('  '+k));
console.log(`Marqués obsolètes en ${b.v} : ${vieux.length}`);vieux.forEach(([k,t])=>console.log('  '+k+' : '+t.slice(0,160)));
console.log('\nAccès internes du moteur (non garantis d’une version à l’autre) :');
for(const [k,f] of [...internes].sort()){const n=X=>(X.js.match(new RegExp('\\.'+k+'\\b','g'))||[]).length;if(!n(a)&&!n(b))continue;/* propriété de la galerie, pas du moteur */console.log(`  ${k.padEnd(36)} ${a.v}:${String(n(a)).padStart(4)}  ${b.v}:${String(n(b)).padStart(4)}   ${[...f].join(', ')}`)}
