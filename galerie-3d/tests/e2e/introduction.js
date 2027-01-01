// Texte d'introduction : absent d'une galerie vide ; écrit dans la fenêtre, gardé à l'enregistrement, montré au visiteur avec la jauge puis « Entrer ».
// node e2e/introduction.js ../index.html
const {ok,ouvrir,pret,servirBabylon,servirVisiteur}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{console:'avert',intro:true,charger:false});
const url='file://'+require('path').resolve(process.argv[2]||'../index.html');
/* copie laissée par une ancienne version : ne doit plus reparaître */
await p.addInitScript(()=>{if(!sessionStorage.vu){sessionStorage.vu=1;localStorage.setItem('g3dintro','<p>Ancien texte</p>')}
  /* tout ce que l'écran de chargement a montré, du début à la fin */window.__vus=[];new MutationObserver(()=>{const l=document.getElementById('ldr');if(l){const t=(l.querySelector('#ldrin')?.textContent||'')+(l.querySelector('button')?.textContent||'');if(t)__vus.push(t.slice(0,60))}}).observe(document,{subtree:true,childList:true})});
await p.goto(url);const titre=await p.evaluate(()=>document.getElementById('ldrh')?.textContent);await pret(p);await p.waitForTimeout(1500);
const o=await p.evaluate(()=>({vus:__vus,texte:INTRO.texte()+INTRO.texteEn(),titre:S.title||'',copie:localStorage.getItem('g3dintro')}));
ok('galerie vide : ni texte d’introduction ni titre d’une exposition, l’écran se ferme seul',titre==='Galerie 3D'&&!o.vus.length&&!o.texte&&!o.titre&&o.copie===null,{titre,...o});
const t0=await p.evaluate(()=>{const de=title=>{loadProject({S:{title},works:[],chairs:[],blocks:[],texts:[]});return [INTRO.texte(),INTRO.texteEn()].map(h=>/<h3[^>]*>([^<]*)/.exec(h)?.[1]||h)};return [de('Une autre exposition'),de('Du portrait à la métamorphose'),de('')]});
ok('projet enregistré sans introduction : aucune, sauf l’exposition d’origine qui garde la sienne',JSON.stringify(t0)===JSON.stringify([['',''],['Du portrait à la Métamorphose','From Portrait to Metamorphosis'],['','']]),t0);
const r=await p.evaluate(async()=>{const z=t=>new Promise(r=>setTimeout(r,t));window.rtOpenIntro();await z(100);const ed=document.querySelector('#rte .ed');
  ed.innerHTML='<h3 style="text-align:center">Mon exposition</h3><p style="text-align:justify">Un <b>long</b> texte <img src=x onerror="window.__x=1"> de présentation.</p>';
  /* le navigateur exécute l'image piégée que ce test vient d'écrire lui-même dans la page : attendre ce déclenchement, puis repartir de zéro. Tout ce qui suit vient de la galerie */
  for(let i=0;i<50&&!window.__x;i++)await z(100);const amorce=window.__x||0;window.__x=0;document.querySelector('#rte [data-c=save]').click();await z(200);
  const j=JSON.parse(projectText());document.getElementById('intro_vu').click();const o=document.getElementById('ldr'),v={justifie:getComputedStyle(o.querySelector('#ldrin p')).textAlign,jauge:!!o.querySelector('.br i'),titre:o.querySelector('h3').textContent};o.querySelector('button').click();
  /* fichier de projet piégé (français et anglais) : ouvert, montré en aperçu, relu dans l'éditeur */
  const bon=projectText(),k=JSON.parse(bon);k.S.intro=k.S.introEn='<p>Piège<img src=y onerror="window.__x=2"></p>';loadProject(k);document.getElementById('intro_vu').click();await z(300);document.querySelector('#ldr button').click();window.rtOpenIntro();await z(1200);
  const piege=window.__x;document.getElementById('rte').hidden=true;loadProject(JSON.parse(bon));await z(300);
  return {amorce,piege,intro:S.intro,fichier:j.S.intro,v,ferme:!document.getElementById('ldr'),x:window.__x||0}});
ok('texte enregistré, nettoyé, et dans le fichier',r.intro&&!/img|onerror/.test(r.intro)&&r.fichier===r.intro&&!r.x,r);
ok('code caché dans une image : jamais exécuté par la galerie, même venant d’un fichier de projet',r.amorce===1&&r.piege===0,{amorce:r.amorce,piege:r.piege});
ok('aperçu : titre, texte justifié, jauge, puis fermé',r.v.titre==='Mon exposition'&&r.v.justifie==='justify'&&r.v.jauge&&r.ferme,r.v);
await p.reload();await pret(p);ok('au démarrage suivant, galerie vide : toujours aucun texte',await p.evaluate(()=>!__vus.length));
/* le visiteur de la galerie publiée ; l'édition est en pause pendant ce temps, pour ne pas dessiner deux galeries à la fois */
await p.evaluate(()=>eng.stopRenderLoop());
let expo={S:{title:'Mon exposition',intro:r.intro},works:[],chairs:[],blocks:[],texts:[]};const w=await b.newPage();await servirVisiteur(w,require('path').resolve(process.argv[2]||'../index.html'),()=>expo);await servirBabylon(w);
await w.goto('http://galerie.test/index.html',{waitUntil:'commit'});await w.waitForSelector('#ldr button',{timeout:90000});
const d=await w.evaluate(()=>({texte:document.querySelector('#ldrin')?.textContent||'',b:document.querySelector('#ldr button').textContent,jauge:document.getElementById('ldrb').style.width}));
ok('visiteur : le texte, la jauge pleine et « Entrer »',/présentation/.test(d.texte)&&d.b==='Entrer dans la galerie'&&d.jauge==='100%',d);
await w.screenshot({path:process.env.CAPTURE||require('os').tmpdir()+'/introduction.png'});
await w.click('#ldr button');await w.waitForTimeout(1300);ok('« Entrer » ouvre la galerie',await w.evaluate(()=>!document.getElementById('ldr')));
expo={...expo,S:{title:'Mon exposition'}};await w.reload();const seul=await pret(w).then(()=>true,()=>false);ok('visiteur, exposition sans texte : l’écran de chargement se ferme seul',seul&&await w.evaluate(()=>S.title==='Mon exposition'));await w.close();
await p.evaluate(()=>eng.runRenderLoop(BOUCLE.dessiner));
/* mise en forme : gras, majuscules, couleur, encadré — par les boutons, puis gardés à l'enregistrement */
const m=await p.evaluate(async()=>{const z=t=>new Promise(r=>setTimeout(r,t));window.rtOpenIntro();await z(100);const ed=document.querySelector('#rte .ed'),btn=s=>document.querySelector('#rte '+s),
  choisir=(n,a,b)=>{ed.focus();const r=document.createRange();if(a===undefined)r.selectNodeContents(n);else{r.setStart(n,a);r.setEnd(n,b)}const s=getSelection();s.removeAllRanges();s.addRange(r)};
  ed.innerHTML='<p>un deux trois</p><p>à encadrer</p>';choisir(ed.firstChild.firstChild,3,7);btn('[data-c=maj]').click();choisir(ed.firstChild.firstChild,0,2);btn('[data-x=bold]').click();
  btn('[data-c=col]').value='#aa2200';choisir(ed.lastChild);btn('[data-c=cadre]').click();btn('[data-c=save]').click();await z(200);return S.intro});
ok('majuscules sur un mot, gras et encadré rouge enregistrés',/text-transform: uppercase;?">deux</.test(m)&&/<(b|strong)>un</.test(m)&&/border: 1px solid (rgb\(170, 34, 0\)|#aa2200)/.test(m),m);
/* un seul cadre autour de deux paragraphes, puis retiré */
const c=await p.evaluate(async()=>{const z=t=>new Promise(r=>setTimeout(r,t));window.rtOpenIntro();await z(100);const ed=document.querySelector('#rte .ed'),btn=s=>document.querySelector('#rte '+s),
  tout=()=>{ed.focus();const r=document.createRange();r.selectNodeContents(ed);getSelection().removeAllRanges();getSelection().addRange(r)};
  ed.innerHTML='<p>premier</p><p>second</p>';tout();btn('[data-c=cadre]').click();btn('[data-c=save]').click();await z(200);const pose=S.intro;
  window.rtOpenIntro();await z(100);tout();btn('[data-c=cadre]').click();btn('[data-c=save]').click();await z(200);
  return {pose,retire:S.intro,fond:getComputedStyle(btn('[data-c=sz]')).backgroundColor}});
ok('un seul cadre autour de la sélection, puis retiré',(c.pose.match(/border:/g)||[]).length===1&&/^<div[^>]*border[^>]*><p>premier<\/p><p>second<\/p><\/div>$/.test(c.pose)&&!/border/.test(c.retire),c);
ok('champ de taille sur fond blanc',c.fond==='rgb(255, 255, 255)',c.fond);
/* cadre général : style, épaisseur et couleur choisis, repris à l'écran d'accueil, le tout centré */
const g=await p.evaluate(async()=>{const z=t=>new Promise(r=>setTimeout(r,t));window.rtOpenIntro();await z(100);const k=n=>document.querySelector('#rte .pi [data-k='+n+']');
  const depart=[k('t').value,k('e').value,k('c').value];k('t').value='double';k('e').value='6';k('c').value='#aa2200';k('t').oninput();
  const ed=getComputedStyle(document.querySelector('#rte .ed')).borderTopWidth;document.querySelector('#rte .ed').innerHTML='<h3>Titre</h3><p>Texte court.</p>';document.querySelector('#rte [data-c=save]').click();await z(200);
  document.getElementById('intro_vu').click();const o=document.getElementById('ldr'),c=o.querySelector('#ldrin'),s=getComputedStyle(c),b=c.getBoundingClientRect(),fin=o.querySelector('button').getBoundingClientRect().bottom;
  const v={depart,ed,cadre:[s.borderTopStyle,s.borderTopWidth,s.borderTopColor],h:Math.round(b.left-(innerWidth-b.right)),/* l'ensemble commence aux boutons FR · EN quand il y a deux langues */v:Math.round((o.querySelector('#ldrlg')?.getBoundingClientRect().top??b.top)-(innerHeight-fin)),fichier:JSON.parse(projectText()).S.introCadre};o.querySelector('button').click();return v});
ok('cadre général : trait fin gris au départ, puis style, épaisseur et couleur choisis',g.depart.join()==='solid,1,#8f8c86'&&g.ed==='6px'&&g.cadre.join()==='double,6px,rgb(170, 34, 0)'&&g.fichier==='double|6|#aa2200',g);
ok('l’ensemble est centré horizontalement et verticalement',Math.abs(g.h)<=2&&Math.abs(g.v)<=40,g);
/* texte vidé par l'auteur */
await p.evaluate(()=>{window.rtOpenIntro();document.querySelector('#rte .ed').innerHTML='<p><br></p>';document.querySelector('#rte [data-c=save]').click()});
ok('texte vidé par l’auteur : plus d’introduction',await p.evaluate(()=>S.intro===''&&!INTRO.texte()));
/* avant que le moteur 3D soit là (code principal retenu) : jamais l'ancien dessin animé */
{const s=require('fs').readFileSync(require('path').resolve(process.argv[2]||'../index.html'),'utf8'),debut=s.slice(0,s.indexOf('<script id="reflets3d"'))+'</body></html>';
const q=await b.newPage(),vu=async h=>{await q.unroute('http://g3d.test/**');await q.route('http://g3d.test/**',x=>x.fulfill({contentType:'text/html; charset=utf-8',body:h}));await q.goto('http://g3d.test/p');
  return q.evaluate(()=>{const voit=s=>{const e=document.querySelector(s);return !!e&&e.getClientRects().length>0};return {dessin:!!document.querySelector('#ldr svg'),titre:voit('#ldrh'),texte:voit('#ldrin'),jauge:voit('#ldr .br')}})};
const n=await vu(debut);ok('avant la galerie, édition : titre et jauge, ni dessin ni texte',!n.dessin&&n.titre&&!n.texte&&n.jauge,n);
const v=await vu(debut.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="g3d-visiteur" content="1">'));ok('avant la galerie, visiteur : la jauge seule',!v.dessin&&!v.titre&&!v.texte&&v.jauge,v);await q.close()}
ok('aucune erreur',!errs.length,errs);await b.close()})();
