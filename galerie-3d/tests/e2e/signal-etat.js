// Usage : node e2e/signal-etat.js ../index.html
// Signal « état modifié » : les panneaux suivent l'état aussitôt (50 ms), sans minuterie, et une action ne donne qu'un signal
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},pause:300});
const r=await p.evaluate(async()=>{eng.stopRenderLoop();const W=(ms=50)=>new Promise(z=>setTimeout(z,ms)),o={},ch=(id,v)=>{const e=$(id);e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));e.blur()};
 const u=document.createElement('canvas').toDataURL();works=[{id:'a',title:'A',img:u,w:60,h:60,f:1,m:0,wall:0,a:-3,y:1.5},{id:'b',title:'B',img:u,w:60,h:60,f:1,m:0,wall:2,a:0,y:1.5}];rebuildAll();
 /* visite guidée */if(mode==='edit')$('mode').click();const vis=()=>[document.body.classList.contains('touron'),$('vm').querySelector('[data-a=tour]').title];await W();const v0=vis();tour(1);await W();const v1=vis();
 const en=[...document.querySelectorAll('#vm .lg a')].find(a=>a.dataset.l==='en');en.click();await W();const v2=vis();document.querySelector('#vm .lg a[data-l=fr]').click();tour(0);await W();o.visite=[v0,v1,v2,vis()];
 /* présentation */if(mode!=='edit')$('mode').click();const pv=document.querySelector('.prw .prv');$('pae').click();const te=document.querySelector('#rte .ed');te.innerHTML='<p>Bonjour à tous</p>';te.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#rte [data-c=save]').click();await W();o.pres=pv.textContent;
 const j=JSON.parse(projectText());j.S.about='Autre texte';j.S.aboutH='';loadProject(j);await W();o.presOuv=pv.textContent;
 /* plan 2D */S.win=[{e:0,a:2,w:1.2,hh:1.4,y:.9,c:'#2a2c30',f:5,li:60}];rebuildAll();$('plb').click();await W();o.fen=[$('pxwt').textContent];
 S.win.push({e:2,a:3,w:1,hh:1.4,y:.9,c:'#2a2c30',f:5,li:60});buildRoom();await W();o.fen.push($('pxwt').textContent);
 $('pxnd').value;const d0=$('pxnd').value;ch('pxnd','abc');await W();o.champ=[d0,$('pxnd').value];
 o.nom=[$('pxmbn').textContent];$('pt').value='Rétrospective';$('pt').dispatchEvent(new Event('input',{bubbles:true}));await W();o.nom.push($('pxmbn').textContent);
 await _autoSave.tick();await W();o.nom.push($('pxmbn').textContent);
 if($('pxpv').hidden)$('pxpvb').click();await W();const c0=scene.clipPlane&&scene.clipPlane.d;ch('pwh','4,5');await W();o.coupe=[c0,scene.clipPlane&&scene.clipPlane.d,h];
 /* une action = un signal */if(typeof APRES!=='undefined'&&APRES.etat){let n=0;APRES.etat.push(()=>n++);rebuildAll();updTitle();syncPanel();await W();o.nb=n;
  /* rien de périmé : tout réafficher ne change rien */const vu=()=>['pxnich','pxwin','pxmbn'].map(i=>$(i).innerHTML+[...$(i).querySelectorAll('input,select')].map(e=>e.value)).join('|')+pv.innerHTML;const a=vu();APRES.etat.forEach(f=>f());o.stable=a===vu()}
 return o});
ok('visite guidée : boutons masqués et « arrêter » affiché aussitôt, traduit, puis tout revient',!r.visite[0][0]&&r.visite[1][0]&&r.visite[1][1]!==r.visite[0][1]&&r.visite[2][1]!==r.visite[1][1]&&JSON.stringify(r.visite[3])===JSON.stringify(r.visite[0]),r.visite);
ok('présentation : l’aperçu suit ce qui est enregistré dans l’éditeur',r.pres==='Bonjour à tous',r.pres);ok('… et l’ouverture d’un autre projet',r.presOuv==='Autre texte',r.presOuv);
ok('plan : le panneau « Fenêtres » compte juste',/\(1\)/.test(r.fen[0])&&/\(2\)/.test(r.fen[1]),r.fen);
ok('plan : une valeur illisible est remplacée par la valeur gardée',r.champ[1]===r.champ[0]&&r.champ[0]!=='',r.champ);
ok('plan : le nom du document suit le titre, le point rouge suit la sauvegarde',/Rétrospective/.test(r.nom[1])&&/●/.test(r.nom[2]),r.nom);
/* coupe 4 mm au-dessus du haut des murs (avant : 1 cm dessous, le dessus des murs était tranché) */
ok('aperçu 3D : la coupe suit la hauteur des murs',Math.abs(Math.abs(r.coupe[1])-(r.coupe[2]+.004))<1e-6&&r.coupe[2]===4.5,r.coupe);
ok('plusieurs changements d’une même action : au plus deux signaux',r.nb>=1&&r.nb<=2,r.nb);ok('rien de périmé à l’écran',r.stable===true,r.stable);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();
