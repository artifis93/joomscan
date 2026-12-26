// Usage : node ecran/visiteur-langues.js ../index.html
// Galerie publiée : infobulles, noms lus à voix haute et fiche ouverte suivent la langue choisie
const {ok,ouvrir}=require('../outils');const fs=require('fs'),path=require('path');
(async()=>{const f=path.resolve(process.argv[2]),page=fs.readFileSync(f,'utf8').replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="g3d-visiteur" content="1">');
const {b,p,errs}=await ouvrir(f,{viewport:{width:900,height:600},charger:false});
const im='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="60"><rect width="80" height="60" fill="#a42"/></svg>');
const expo=JSON.stringify({S:{title:'Expo'},works:[{id:'a',title:'Opus',w:80,h:60,wall:0,a:0,y:1.55,img:im}],chairs:[],blocks:[],texts:[]});
await p.route('http://galerie.test/**',q=>{const u=q.request().url();q.fulfill(/index/.test(u)?{body:page,contentType:'text/html; charset=utf-8'}:/expo\.json/.test(u)?{body:expo}:{status:404,body:''})});
await p.goto('http://galerie.test/index.html');await p.waitForFunction(()=>typeof works!=='undefined'&&works.length===1&&works[0].title==='Opus'&&!document.getElementById('ldr'),null,{timeout:60000});
const L=await p.evaluate(()=>{const o={},q=e=>['title','aria-label'].map(a=>e.getAttribute(a)).filter(Boolean);for(const l of ['fr','en','de','es','fr']){document.querySelector('#vm .lg a[data-l='+l+']').click();o[l]=[document.documentElement.lang,...new Set(['#ctr','#rcb','#vmn'].flatMap(s=>{const e=document.querySelector(s);return e?q(e):[]}))]}return o});
ok('infobulles dans la langue choisie, français remis ensuite',L.en.includes('Go to the centre of the room')&&L.es.includes('Ir al centro de la sala')&&L.de[0]==='de'&&L.fr[0]==='fr'&&L.fr.includes('Aller au centre de la pièce'),L);
const manque=await p.evaluate(()=>{document.querySelector('#vm .lg a[data-l=en]').click();return [...document.querySelectorAll('[title],[aria-label]')].filter(e=>e.getClientRects().length).flatMap(e=>['title','aria-label'].map(a=>e.getAttribute(a))).filter(t=>t&&/[éèàœ]|\b(le|la|les|de|du)\b/i.test(t))});ok('aucune infobulle visible restée en français',!manque.length,manque);
const fi=await p.evaluate(()=>{showCard(works[0]);const o={};for(const l of ['fr','en','de','es']){document.querySelector('#vm .lg a[data-l='+l+']').click();o[l]=document.getElementById('cm').textContent}document.getElementById('card').hidden=true;document.querySelector('#vm .lg a[data-l=fr]').click();return {o,ferme:document.getElementById('card').hidden}});
ok('fiche ouverte : dimensions dans la langue choisie',/\(h x l\)/.test(fi.o.fr)&&/\(h x w\)/.test(fi.o.en)&&/\(H x B\)/.test(fi.o.de)&&/\(al\. x an\.\)/.test(fi.o.es),fi.o);
ok('changer de langue ne rouvre pas une fiche fermée',fi.ferme);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();
