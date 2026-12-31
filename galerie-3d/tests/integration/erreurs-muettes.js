// Usage : node integration/erreurs-muettes.js ../index.html
// Une erreur rattrapée ne doit plus disparaître sans trace.
//  1. dans packages/ et apps/ : aucun « catch » vide sans la raison écrite à côté ;
//  2. une panne provoquée dans une fiche laisse une trace, une seule fois, et la galerie continue ;
//  3. vidéo : un refus du navigateur est normal, un fichier illisible est signalé.
const {ok,ouvrir}=require('../outils');const fs=require('fs'),path=require('path');
(async()=>{const src=path.join(__dirname,'..','..'),vides=[];
let lus=0;for(const f of ['packages','apps'].flatMap(d=>fs.readdirSync(path.join(src,d),{recursive:true}).map(f=>path.join(d,f))).filter(f=>/\.([jt]s|html|css)$/.test(f)&&!/\.test\.ts$/.test(f))){const s=fs.readFileSync(path.join(src,f),'utf8');lus+=s.length;for(const m of s.matchAll(/catch ?(\([\w$]*\))? ?\{\s*\}|\.catch\(\(?\w*\)?=>\{\s*\}\)/g))vides.push(f+':'+s.slice(0,m.index).split('\n').length)}
/* images de packages/assets/textures : écrites dans la page par scripts/assembler.sh (base64), elles comptent dans sa taille sans être du code */
for(const f of fs.readdirSync(path.join(src,'packages/assets/textures')).filter(f=>/\.(jpg|png)$/.test(f)))lus+=Math.ceil(fs.statSync(path.join(src,'packages/assets/textures',f)).size/3)*4+23
/* polices de la vidéo (packages/assets/fonts) : écrites dans la page en base64, comme les images */
for(const f of fs.readdirSync(path.join(src,'packages/assets/fonts')).filter(f=>/\.woff2$/.test(f)))lus+=Math.ceil(fs.statSync(path.join(src,'packages/assets/fonts',f)).size/3)*4
/* vendor : fichiers officiels (Babylon.js, lecteurs, earcut), jamais modifiés ; ils comptent dans la taille de la page, leur code n'est pas le nôtre */
for(const f of fs.readdirSync(path.join(src,'vendor')).filter(f=>!/\.md$/.test(f))){const n=fs.statSync(path.join(src,'vendor',f)).size;lus+=/\.js$/.test(f)?fs.readFileSync(path.join(src,'vendor',f),'utf8').length:Math.ceil(n/3)*4}
/* lus : tout le code doit avoir été parcouru, sous-dossiers compris (la page assemblée sert de mesure) */
const tout=fs.readFileSync(path.join(src,'index.html'),'utf8').length;ok('aucune erreur ignorée sans explication dans le code',vides.length===0&&lus>tout*.99,vides.length||lus<=tout*.99?{vides,lus,tout}:undefined);
const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:700,height:460}});const av=[];p.on('console',m=>{if(m.type()==='warning'&&/Galerie3D/.test(m.text()))av.push(m.text())});
await p.waitForTimeout(500);av.length=0;
const r=await p.evaluate(async()=>{S.roof=Object.assign({},S.roof,{t:'cathall'});buildRoof();const m=sunSG.getShadowMap(),L=m.renderList;let suite=false,n=0;Object.defineProperty(m,'renderList',{configurable:true,get(){if(/^ +at sunList/.test(new Error().stack.split("\n")[2])){n++;throw new Error('panne d’essai')}return L}});try{for(let i=0;i<5;i++)TOIT.detaille();suite=roofN.length>0}finally{Object.defineProperty(m,"renderList",{configurable:true,writable:true,enumerable:true,value:L})}buildRoof();return {suite,n}});await p.waitForTimeout(300);
ok('panne provoquée : une seule trace, et la galerie continue',r.suite&&r.n===5&&av.filter(t=>/ombres/.test(t)&&/panne d’essai/.test(t)).length===1,{...r,av});av.length=0;
await p.evaluate(()=>{refusLecture(new DOMException('x','NotAllowedError'));refusLecture(new DOMException('x','AbortError'));refusLecture(new DOMException('illisible','NotSupportedError'))});await p.waitForTimeout(200);
ok('vidéo : refus du navigateur normal, fichier illisible signalé',av.length===1&&/lecture de la vidéo/.test(av[0]),av);
ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();
