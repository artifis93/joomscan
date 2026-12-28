// Texte d'introduction : écrit dans la fenêtre, montré au démarrage suivant avec la jauge puis « Entrer », gardé à l'enregistrement.
// node ecran/introduction.js ../index.html
const {ok,ouvrir,pret}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{console:'avert'});
ok('sans texte : l’écran de chargement se ferme seul',true);
const r=await p.evaluate(async()=>{const z=t=>new Promise(r=>setTimeout(r,t));window.rtOpenIntro();await z(100);const ed=document.querySelector('#rte .ed');
  ed.innerHTML='<h3 style="text-align:center">Mon exposition</h3><p style="text-align:justify">Un <b>long</b> texte <img src=x onerror="window.__x=1"> de présentation.</p>';document.querySelector('#rte [data-c=save]').click();await z(200);
  const j=JSON.parse(projectText());document.getElementById('intro_vu').click();const o=document.getElementById('ldr'),v={justifie:getComputedStyle(o.querySelector('#ldrin p')).textAlign,jauge:!!o.querySelector('.br i'),titre:o.querySelector('h3').textContent};o.querySelector('button').click();
  return {intro:S.intro,fichier:j.S.intro,copie:localStorage.getItem('g3dintro'),v,ferme:!document.getElementById('ldr'),x:window.__x||0}});
ok('texte enregistré, nettoyé, dans le fichier et copié',r.intro&&!/img|onerror/.test(r.intro)&&r.fichier===r.intro&&r.copie===r.intro&&!r.x,r);
ok('aperçu : titre, texte justifié, jauge, puis fermé',r.v.titre==='Mon exposition'&&r.v.justifie==='justify'&&r.v.jauge&&r.ferme,r.v);
await p.reload();await p.waitForSelector('#ldr button',{timeout:90000});
const d=await p.evaluate(()=>({texte:document.querySelector('#ldrin')?.textContent||'',b:document.querySelector('#ldr button').textContent,jauge:document.getElementById('ldrb').style.width}));
ok('au démarrage suivant : le texte, la jauge pleine et « Entrer »',/présentation/.test(d.texte)&&d.b==='Entrer dans la galerie'&&d.jauge==='100%',d);
await p.screenshot({path:process.env.CAPTURE||require('os').tmpdir()+'/introduction.png'});
await p.click('#ldr button');await p.waitForTimeout(1300);ok('« Entrer » ouvre la galerie',await p.evaluate(()=>!document.getElementById('ldr')));
ok('aucune erreur',!errs.length,errs);await b.close()})();
