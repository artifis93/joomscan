// Usage : node e2e-plan2d/percer-glisser.js ../index.html
// Fenêtre « Formes » › Percer : le trou se déplace à la souris dans l'aperçu ; texte des boutons centré en hauteur
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},console:'avert'});
await p.evaluate(async()=>{eng.stopRenderLoop();if(mode!=='edit')$('mode').click();$('plb').click();await new Promise(z=>setTimeout(z,800));const q=S.rects.find(q=>q.base);PX.ms=[q];PX.sel=q;$('pxfm').hidden=false;$('pxfm').style.left='600px';$('pxfm').style.top='100px';$('pxfm').querySelector('[data-ft=hole]').click()});
const centre=await p.evaluate(()=>[...document.querySelectorAll('#pxfm .tb button,#pxfmhgo')].map(x=>{const g=document.createRange();g.selectNodeContents(x);const t=g.getBoundingClientRect(),c=x.getBoundingClientRect();return Math.round((t.top+t.bottom-c.top-c.bottom)*5)/10}));
ok('texte des boutons « Créer », « Percer » et « Percer la forme » centré (moins de 1,5 px)',centre.length===3&&centre.every(d=>Math.abs(d)<=1.5),centre);
const c=await p.evaluate(()=>{const r=$('pxfmh').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}),val=()=>p.evaluate(()=>[$('pxf_ox').value,$('pxf_oz').value].map(v=>+v.replace(',','.')));
await p.mouse.move(...c);await p.mouse.down();await p.mouse.move(c[0]+60,c[1]-30,{steps:5});await p.mouse.up();const v=await val();
ok('glisser vers la droite et le haut : Décalage X et Z augmentent',v[0]>.2&&v[1]>.1,v);
await p.mouse.move(c[0]+90,c[1]);const v2=await val();ok('bouton relâché : le trou ne bouge plus',v2+''===v+'',v2);
const n=await p.evaluate(()=>{const n=S.rects.length;$('pxfmhgo').click();return S.rects.length-n});ok('percer : un pilier ajouté à l’endroit choisi',n===1,n);
ok('aucune erreur',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,300));process.exit(1)});
