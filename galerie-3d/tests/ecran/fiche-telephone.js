// Téléphone : la fiche d'un tableau tient dans l'écran (croix et boutons à portée, texte qui défile), sans bouton d'agrandissement sur la page du site.
// node ecran/fiche-telephone.js ../index.html
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:390,height:660},tactile:true});
await p.evaluate(async()=>{const c=document.createElement('canvas');c.width=600;c.height=780;c.getContext('2d').fillRect(0,0,600,780);
  if(!works.some(k=>k.wall>=0)){works.push({id:'a1',img:c.toDataURL(),w:50,h:65,f:1,m:1,wall:0,a:0,y:1.5});buildWorks()}
  Object.assign(works.find(k=>k.wall>=0),{img:c.toDataURL(),title:'Efflorescence',year:'2026',medium:'Technique mixte sur papier, 65 x 50 cm, Paris',desc:'Une forme verticale laisse émerger un visage aux allures de masque totémique. '.repeat(14),url:'https://exemple.fr/oeuvre',price:1200});
  S.contact='contact@exemple.fr';if(mode==='edit')$('mode').click()});
const mesure=async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.evaluate(()=>showCard(works.find(k=>k.wall>=0)));await p.waitForTimeout(700);
  return p.evaluate(()=>{const dans=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,d=document.elementFromPoint(x,y);return r.width>0&&r.top>=0&&r.bottom<=innerHeight+.5&&!!d&&e.contains(d)};
    const t=$('cm'),i=$('ci').getBoundingClientRect();return {croix:dans('#cx'),info:dans('#cq'),site:dans('#cu'),defile:t.scrollHeight>t.clientHeight+10,texte:Math.round(t.clientHeight),image:Math.round(i.height),lien:$('cu').textContent}})};
for(const [n,w,h] of [['debout',390,660],['petit',320,480],['couché',750,340]]){const r=await mesure(w,h);
  if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'-'+n+'.png'});
  ok('fiche, téléphone '+n+' : croix et boutons à l’écran, texte qui défile, image visible',r.croix&&r.info&&r.site&&r.defile&&r.texte>=40&&r.image>=80&&r.lien==='> Site',r);
  await p.click('#cx');ok('fiche, téléphone '+n+' : la croix ferme la fiche',await p.evaluate(()=>$('card').hidden))}
/* galerie intégrée à un site : le lien « Plein écran » de la page est masqué partout : il recouvrait le menu ☰, qui contient « Plein écran » */
{const page=require('fs').readFileSync(require('path').resolve(process.argv[2]||'../index.html'),'utf8'),q=await b.newPage();
 await q.route('http://g3d.test/**',x=>x.fulfill({contentType:'text/html; charset=utf-8',body:x.request().url().includes('galerie')?page:'<meta charset="utf-8"><a href="galerie.html" title="Plein écran"><svg width="20" height="20"></svg></a><iframe src="galerie.html'+(x.request().url().includes('tel')?'?appareil=tel':'?appareil=ordi')+'" width="360" height="500"></iframe>'}));
 for(const [n,u] of [['téléphone','site-tel'],['ordinateur','site-bureau']]){await q.goto('http://g3d.test/'+u);await q.waitForFunction(()=>getComputedStyle(document.querySelector('a')).display==='none',null,{timeout:90000}).catch(()=>{});
  const d=await q.evaluate(()=>getComputedStyle(document.querySelector('a')).display);ok('page du site, '+n+' : lien « Plein écran » masqué, il reste dans le menu',d==='none'&&await q.frames()[1].evaluate(()=>!!document.querySelector('#vm [data-a=fs]')),d)}await q.close()}
ok('aucune erreur',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,500));process.exit(1)});
