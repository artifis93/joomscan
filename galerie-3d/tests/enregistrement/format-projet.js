// Usage : node enregistrement/format-projet.js ../index.html
// Fichier de projet numéroté et migré ; messages d'ouverture et d'enregistrement compréhensibles ; page publiée sans aucun reste d'affichage
const {ok,ouvrir,pret,sansMoteur}=require('../outils');const path=require('path'),fs=require('fs');
(async()=>{const f=path.resolve(process.argv[2]);const {b,p,errs}=await ouvrir(f,{viewport:{width:900,height:600},dialogues:true,charger:false});
/* extension de navigateur : des attributs et des éléments s'ajoutent avant le démarrage */
await p.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{if(!/ext/.test(location.hash))return;document.documentElement.setAttribute('data-ext','1');document.body.setAttribute('data-ext','1');const s=document.createElement('style');s.id='ext';document.head.append(s);const d=document.createElement('div');d.id='ext-boite';document.body.append(d);document.documentElement.append(document.createElement('ext-panneau'))}));
await p.goto('file://'+f);await pret(p);const nue=await p.evaluate(()=>PRISTINE);
await p.goto('about:blank');await p.goto('file://'+f+'#ext');await pret(p);const sale=await p.evaluate(()=>[PRISTINE,!!document.getElementById('ext-boite')]);
ok('page publiée : identique avec une extension de navigateur',nue===sale[0]&&sale[1]&&nue.length>1e6,[nue.length,sale[0].length,sale[1]]);
const N=t=>p.evaluate(t=>new DOMParser().parseFromString(t,'text/html').documentElement.outerHTML.replace(/\s+/g,' ').replace(/ (?=<\/(body|html)>)/g,''),t);const r=await N(nue),/* seule différence voulue : le moteur 3D et le lecteur de formes sont dans des fichiers à côté */src=await N(sansMoteur(fs.readFileSync(f,'utf8')).replace(/<script id="lecteur3d" type="text\/plain">[\s\S]*?<\/script>/,()=>'<script id="lecteur3d" type="text/plain" data-src="moteur/lecteur-formes-6.49.0.js"></script>'));
let i=0;while(i<r.length&&r[i]===src[i])i++;ok('page publiée : la même que le fichier de départ, moteur 3D à côté',r===src,r===src?r.length:[r.slice(Math.max(0,i-60),i+80),src.slice(Math.max(0,i-60),i+80)]);
await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000});
await p.evaluate(()=>{eng.stopRenderLoop();window.__mot=()=>(document.getElementById('g3dnote')||{textContent:''}).textContent;window.__ouvre=async(t,nom='x.json')=>{notify('-');/* question « modifications non enregistrées » : oui */const oui=setInterval(()=>{const x=document.querySelector('.nmd .pri');if(x)x.click()},50),r=await ouvrirFichier(new File([t],nom));clearInterval(oui);return [r,__mot()]}});
const v=await p.evaluate(()=>{loadProject(JSON.parse(projectText()))/* range les champs */;const a=projectText(),j=JSON.parse(a);loadProject(JSON.parse(a));return {v:j.v,premier:Object.keys(j)[0],pareil:projectText()===a}});
ok('fichier enregistré : numéroté, relu à l’identique',v.v===2&&v.premier==='v'&&v.pareil,v);
const m=await p.evaluate(async()=>{const vieux={S:{title:'Vieux',roof:{t:'cathall',ti:true}},works:[],chairs:[],blocks:[],texts:[]},copie=JSON.stringify(vieux);const a=await __ouvre(copie),R={...S.roof};migrer(vieux);return {a,tir:R.tir,ti:R.ti,intact:JSON.stringify(vieux)===copie,liste:Array.isArray(migrer([]))}});
ok('ancien fichier sans numéro : ouvert, transformé, sans être modifié',m.a[0]===true&&m.a[1]==='-'&&m.tir===true&&m.ti===undefined&&m.intact&&m.liste,m);
const n=await p.evaluate(()=>__ouvre(JSON.stringify({v:99,S:{title:'Futur'},works:[]})));ok('fichier d’une version plus récente : ouvert, avec un avertissement',n[0]===true&&/plus récente/.test(n[1]),n);
const x=await p.evaluate(async()=>{S.title='Garde';const o={};for(const [k,t] of [['coupe','{"S":{"title":"A"},"works":[{"id'],['vide',''],['autre','{"nom":"liste de courses"}'],['nombres','[1,2,3]']])o[k]=await __ouvre(t,'mon expo.json');return {o,titre:S.title}});
ok('fichier illisible : la raison est dite, l’exposition ouverte reste',Object.values(x.o).every(q=>!q[0]&&/mon expo\.json/.test(q[1])&&/n’a pas changé/.test(q[1]))&&/incomplet/.test(x.o.coupe[1])&&/vide/.test(x.o.vide[1])&&/n’est pas un projet/.test(x.o.autre[1])&&x.titre==='Garde',x);
const h=await p.evaluate(async()=>{const im=c=>{const q=document.createElement('canvas');q.width=q.height=8;const d=q.getContext('2d');d.fillStyle=c;d.fillRect(0,0,8,8);return q.toDataURL()};
 loadProject({S:{title:'Avant',wh:4.5,fc:'#123456',about:'texte'},works:[{img:im('#ff0000'),wall:0,a:-3},{img:im('#0000ff'),wall:0,a:3}]});const tex=works.map(k=>TX[k.id]),noms=new Set(works.map(k=>k.id)).size;select(works[1]);const choisi=works.find(k=>k.id===sel)===works[1];
 loadProject({S:{fc:'illisible'},works:[]});const s=[S.title,S.fc,S.about,h];loadProject({works:[]});return {noms,images:tex[0]!==tex[1]&&!!tex[0],choisi,s,sansS:[S.title,h]}});
ok('œuvres sans identifiant : chacune son image, chacune peut être choisie',h.noms===2&&h.images&&h.choisi,h);
ok('réglage absent ou illisible : celui d’une exposition neuve, jamais celui du projet précédent',!h.s[0]&&h.s[1]==='#141414'&&!h.s[2]&&h.s[3]===3&&!h.sansS[0]&&h.sansS[1]===3,h);
const g=await p.evaluate(async()=>{works=[{id:'g',title:'Grande toile',img:'data:image/png;base64,'+'A'.repeat(4e6),w:60,h:60,wall:-1,a:0,y:1.5,f:0,m:0}];const J=JSON.stringify,o=[];
 JSON.stringify=function(x){if(x&&x.works)throw new RangeError('Invalid string length');return J.apply(this,arguments)};
 try{for(const id of ['sv','pub']){notify('-');$(id).click();await new Promise(z=>setTimeout(z,100));o.push(__mot())}}finally{JSON.stringify=J}works=[];return {o,bandeau:!!document.getElementById('errb'),fenetre:!!document.querySelector('.pbd')}});
ok('exposition trop lourde : l’image à alléger est nommée, pas d’erreur brute',g.o.every(t=>/Grande toile/.test(t)&&/2\.9 Mo/.test(t)&&/Rien n’est perdu/.test(t))&&!g.bandeau&&!g.fenetre,g);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();
